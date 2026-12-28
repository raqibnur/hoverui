import type { Metadata } from "next";
import { notFound } from "next/navigation";
import * as React from "react";

import { type CodeFile, CodeFiles } from "@/components/effect/code-files";
import { InstallCommand } from "@/components/effect/install-command";
import { Workbench } from "@/components/effect/workbench";
import { ChargeField } from "@/components/gallery/charge-field";
import { CopyButton } from "@/components/gallery/copy-button";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader, SkipLink } from "@/components/site/site-header";
import { guidance } from "@/lib/guidance";
import { readExample, readItem } from "@/lib/item";
import { type EffectProp, elementsOf, propsOf } from "@/lib/props";
import {
  type EffectMotion,
  type EffectTouch,
  effects,
  getEffect,
  groups,
} from "@/lib/registry";

/** Every page is built ahead of time, and a slug that is not in the registry is a 404. */
export const dynamicParams = false;
export const generateStaticParams = () => effects.map(({ slug }) => ({ slug }));

export async function generateMetadata({
  params,
}: PageProps<"/effects/[slug]">): Promise<Metadata> {
  const effect = getEffect((await params).slug);
  if (!effect) notFound();
  const title = `${effect.title}: a hover effect for React and Tailwind`;
  const { description } = effect;
  const url = `/effects/${effect.slug}`;
  // Next replaces the layout's openGraph and twitter objects whole, so they are restated here.
  return {
    title: `${title} | HoverUI`,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", url, siteName: "HoverUI", title, description, locale: "en_GB" },
    twitter: { card: "summary_large_image", title, description },
  };
}

const onTouch: Record<EffectTouch, string> = {
  press: "Plays under a press",
  slide: "Follows a finger",
  scroll: "Plays once, as you scroll to it",
  rest: "Rests, it needs a cursor",
};

const motionNotes: { key: Exclude<keyof EffectMotion, "curve">; note: string }[] = [
  { key: "track", note: "How long it takes to follow the cursor while you move" },
  { key: "stagger", note: "The gap between one element and the next" },
  { key: "lead", note: "How far one channel runs ahead of the other" },
  { key: "arrival", note: "Time to the fully arrived state" },
  { key: "release", note: "The motion that plays when you leave" },
];

const exportName = (slug: string) =>
  slug.replace(/(^|-)([a-z])/g, (_, __, letter: string) => letter.toUpperCase());

const card = "rounded-2xl border border-[var(--rule)] bg-[var(--surface)]";
const heading = "font-display text-2xl font-semibold tracking-[-0.03em]";
const link = [
  "rounded-sm [transition:color_200ms_cubic-bezier(0.23,1,0.32,1)] hover:text-[var(--charge)]",
  "focus-visible:text-[var(--charge)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--charge)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--paper)]",
].join(" ");

/**
 * One effect, in full (docs/DESIGN.md § The effect page): the workbench, then when to use it, how
 * to use it, what it can be set to, and the numbers it moves by. The workbench, the package manager
 * and the copy buttons run in the browser; the rest is static HTML.
 *
 * Links between pages are plain anchors on purpose. The gallery keeps its previews still by
 * hydrating server HTML in place (components/gallery/previews.tsx), which a client-side
 * navigation does not have, and a full page load lets the browser restore the gallery's scroll
 * position and filters on Back.
 */
export default async function EffectPage({ params }: PageProps<"/effects/[slug]">) {
  const { slug } = await params;
  const effect = getEffect(slug);
  if (!effect) notFound();
  const group = groups.find(({ id }) => id === effect.group)!;
  const { code, css, notes } = await readItem(slug);
  const example = await readExample(slug);
  // The sliders start at the component's defaults, which are restated in lib/registry.ts.
  for (const { prop, value } of effect.controls ?? []) {
    if (!code.includes(`${prop} = ${value},`)) {
      throw new Error(`${slug}: the ${prop} slider starts at ${value}, but the component does not.`);
    }
  }
  const name = exportName(slug);
  const usage = `import { ${name} } from "@/components/hover/${slug}";`;
  const index = effects.indexOf(effect);
  const previous = effects[(index - 1 + effects.length) % effects.length];
  const next = effects[(index + 1) % effects.length];

  const advice = guidance[slug];
  if (!advice) throw new Error(`${slug}: nothing in lib/guidance.ts about when to use it.`);
  const props = propsOf(slug, name, code);
  const files: CodeFile[] = [
    { name: `${slug}.tsx`, label: "component code", code },
    ...(example ? [{ name: "example.tsx", label: "this example", code: example }] : []),
    ...(css
      ? [
          {
            name: "globals.css",
            label: "keyframes",
            code: css,
            note: "The CLI adds these keyframes for you. If you paste the file by hand, add them to your global CSS.",
          },
        ]
      : []),
  ];

  return (
    <div className="relative flex flex-1 flex-col">
      <ChargeField />

      <SkipLink href={`#${slug}`}>Skip to the effect</SkipLink>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-20 pt-2 sm:px-6 sm:pt-4">
        <div className="flex items-center justify-between gap-4 text-sm text-[var(--mid)]">
          <nav aria-label="Breadcrumb" className="min-w-0">
            <ol className="flex flex-wrap items-center gap-x-2">
              <li>
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- see above */}
                <a href="/#gallery" className={`${link} inline-block py-2`}>
                  All effects
                </a>
              </li>
              <li aria-hidden>/</li>
              <li>
                <a href={`/#group-${group.id}`} className={`${link} inline-block py-2`}>
                  {group.label}
                </a>
              </li>
            </ol>
          </nav>
          <nav aria-label="Other effects" className="flex shrink-0 items-center gap-1">
            <Step to={previous.slug} label={`Previous: ${previous.title}`} />
            <span className="px-1 font-mono text-xs tabular-nums">
              {index + 1} / {effects.length}
            </span>
            <Step to={next.slug} label={`Next: ${next.title}`} forward />
          </nav>
        </div>

        <div className="mt-3">
          <Workbench
            slug={slug}
            name={name}
            controls={effect.controls}
            example={example}
            intro={
              <>
                <h1 className="text-balance font-display text-[2.25rem] font-semibold leading-none tracking-[-0.045em]">
                  {effect.title}
                </h1>
                <p className="mt-3 text-pretty leading-relaxed text-[var(--mid)]">
                  {effect.description}
                </p>
              </>
            }
            code={<CodeFiles files={files} />}
            facts={
              <dl className="self-start divide-y divide-[var(--rule)] border-y border-[var(--rule)] text-sm lg:self-stretch">
                <Fact term="On touch">{onTouch[effect.touch]}</Fact>
                <Fact term="Dependencies">None</Fact>
                <Fact term="Adds">{css ? "One file and its keyframes" : "One file"}</Fact>
                <Fact term="Registry">
                  <a
                    href={`/r/${slug}.json`}
                    className={`${link} -my-3 inline-block py-3 font-mono text-xs underline decoration-[var(--rule)] underline-offset-4 [overflow-wrap:anywhere]`}
                  >
                    JSON
                  </a>
                </Fact>
              </dl>
            }
            install={<InstallCommand slug={slug} />}
          />
        </div>

        <div className="mt-14 grid gap-x-12 gap-y-10 sm:mt-20 md:grid-cols-2">
          <Advice title="When to use it" lines={advice.use} good />
          <Advice title="When not to" lines={advice.avoid} />
        </div>

        <Part id="use" title="Use it">
          <p className="max-w-[68ch] text-pretty leading-relaxed text-[var(--mid)]">
            Run the command, then import it. The file is in your project, so change anything you like.
          </p>
          <div className={`${card} mt-4 flex items-start gap-2 py-2 pl-4 pr-2`}>
            <code className="min-w-0 flex-1 py-1.5 font-mono text-[13px] leading-relaxed [overflow-wrap:anywhere]">
              {usage}
            </code>
            <CopyButton text={usage} label="import line" className="size-9 rounded-xl" />
          </div>
          <h3 className="mt-8 font-medium">Good to know</h3>
          <p className="mt-2 max-w-[68ch] text-pretty leading-relaxed text-[var(--mid)]">
            <Marked text={notes} />
          </p>
        </Part>

        <Part id="settings" title="Settings">
          <Settings props={props} />
          <p className="mt-4 max-w-[68ch] text-pretty text-sm leading-relaxed text-[var(--mid)]">
            It also takes everything{" "}
            {elementsOf(code).map((tag, i) => (
              <React.Fragment key={tag}>
                {i ? " or " : ""}
                <code className="font-mono text-[0.92em] text-[var(--ink)]">{`<${tag}>`}</code>
              </React.Fragment>
            ))}{" "}
            takes, such as <code className="font-mono text-[0.92em] text-[var(--ink)]">className</code>.
          </p>
        </Part>

        <Part id="motion" title="Motion">
          <Motion motion={effect.motion} />
        </Part>
      </main>

      <SiteFooter opening={`That was one of ${effects.length}.`} />
    </div>
  );
}

/** A section below the workbench: its name on the left, and what it says beside it. */
function Part({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section
      aria-labelledby={id}
      className="mt-12 grid gap-x-12 gap-y-5 border-t border-[var(--rule)] pt-8 sm:mt-16 sm:pt-10 lg:grid-cols-[11rem_minmax(0,1fr)]"
    >
      <h2 id={id} className={heading}>
        {title}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function Advice({ title, lines, good }: { title: string; lines: string[]; good?: boolean }) {
  return (
    <section>
      <h2 className={heading}>{title}</h2>
      <ul className="mt-5 grid gap-3.5">
        {lines.map((line) => (
          <li key={line} className="flex gap-3 text-pretty leading-relaxed">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              className={`mt-[5px] size-4 shrink-0 ${good ? "" : "text-[var(--mid)]"}`}
            >
              <path d={good ? "m5 12.5 4.5 4.5L19 7.5" : "M7 7l10 10M17 7 7 17"} />
            </svg>
            <span className="text-[var(--mid)]">{line}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** To the effect before or after this one, in the gallery's order. */
function Step({ to, label, forward }: { to: string; label: string; forward?: boolean }) {
  return (
    <a
      href={`/effects/${to}`}
      aria-label={label}
      title={label}
      className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--rule)] bg-[var(--surface)] text-[var(--ink)] [transition:color_200ms_cubic-bezier(0.23,1,0.32,1),transform_140ms_cubic-bezier(0.23,1,0.32,1)] hover:text-[var(--charge)] focus-visible:text-[var(--charge)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--charge)] active:[transform:scale(0.94)]"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-4">
        <path d={forward ? "M5 12h14M13 6l6 6-6 6" : "M19 12H5M11 6l-6 6 6 6"} />
      </svg>
    </a>
  );
}

function Fact({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-6 py-2.5">
      <dt className="shrink-0 text-[var(--mid)]">{term}</dt>
      <dd className="min-w-0 text-right">{children}</dd>
    </div>
  );
}

/** Text from the code or the registry marks code with backticks, so every odd piece is code. */
function Marked({ text }: { text: string }) {
  return text.split("`").map((piece, i) =>
    i % 2 ? (
      <code key={i} className="font-mono text-[0.88em] text-[var(--ink)] [overflow-wrap:anywhere]">
        {piece}
      </code>
    ) : (
      piece
    ),
  );
}

/**
 * What the effect takes, read from its own code (lib/props.ts). A table from tablets up. On a phone
 * each row becomes a block, and the roles are spelled out because `display` takes them away.
 */
function Settings({ props }: { props: EffectProp[] }) {
  const cell = "px-4 align-top sm:py-3.5 sm:px-5";
  return (
    <table role="table" className={`${card} w-full border-separate border-spacing-0 text-left text-sm max-sm:block`}>
      <thead role="rowgroup" className="max-sm:sr-only">
        <tr role="row" className="text-[var(--mid)]">
          {["Name", "Type", "Default", "What it does"].map((name) => (
            <th key={name} role="columnheader" scope="col" className={`${cell} text-xs font-medium`}>
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup" className="max-sm:block">
        {props.map(({ name, type, required, fallback, description }) => (
          <tr
            key={name}
            role="row"
            className="max-sm:block max-sm:border-t max-sm:border-[var(--rule)] max-sm:py-4 max-sm:first:border-t-0 sm:[&>*]:border-t sm:[&>*]:border-[var(--rule)]"
          >
            <th role="rowheader" scope="row" className={`${cell} font-normal max-sm:block`}>
              <code className="font-mono text-[13px] font-medium">{name}</code>
            </th>
            <td role="cell" className={`${cell} max-sm:mt-1 max-sm:block sm:max-w-[13rem]`}>
              <code className="font-mono text-xs leading-relaxed text-[var(--mid)] [overflow-wrap:break-word]">
                {type}
              </code>
            </td>
            <td role="cell" className={`${cell} max-sm:mt-1 max-sm:block sm:max-w-[11rem]`}>
              {required ? (
                <span className="text-xs font-medium">Required</span>
              ) : fallback ? (
                <code className="font-mono text-xs leading-relaxed [overflow-wrap:anywhere]">
                  <span className="font-sans text-[var(--mid)] sm:hidden">Default </span>
                  {fallback}
                </code>
              ) : (
                <span className="text-[var(--mid)] max-sm:hidden">
                  <span aria-hidden>–</span>
                  <span className="sr-only">None</span>
                </span>
              )}
            </td>
            <td role="cell" className={`${cell} text-pretty leading-relaxed text-[var(--mid)] max-sm:mt-2 max-sm:block`}>
              <Marked text={description} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** The published motion values, read from lib/registry.ts like the tile's readout. */
function Motion({ motion }: { motion: EffectMotion }) {
  return (
    <>
      <dl className="flex flex-wrap gap-x-12 gap-y-7">
        {motionNotes.map(({ key, note }) =>
          motion[key] ? (
            <div key={key} className="flex max-w-[15rem] flex-col">
              <dt className="order-2 mt-2">
                <span className="font-medium capitalize">{key}</span>
                <span className="mt-0.5 block text-sm leading-relaxed text-[var(--mid)]">{note}</span>
              </dt>
              <dd className="font-display text-4xl font-semibold leading-none tabular-nums tracking-[-0.04em]">
                {motion[key]}
              </dd>
            </div>
          ) : null,
        )}
        <div className="flex max-w-[19rem] flex-col">
          <dt className="order-2 mt-2">
            <span className="font-medium">Curve</span>
            <span className="mt-0.5 block text-sm leading-relaxed text-[var(--mid)]">
              How it speeds up and slows down
            </span>
          </dt>
          <dd className="flex min-h-9 items-end font-mono text-sm">{motion.curve}</dd>
        </div>
      </dl>
      <p className="mt-8 max-w-[68ch] text-pretty text-sm leading-relaxed text-[var(--mid)]">
        Tuned for landing pages, portfolios and pricing pages, which a visitor sees once or twice. In a
        dashboard someone uses all day, halve these times.
      </p>
    </>
  );
}
