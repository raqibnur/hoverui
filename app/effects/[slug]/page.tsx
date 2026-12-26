import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { InstallCommand } from "@/components/effect/install-command";
import { EffectStage } from "@/components/effect/stage";
import { ChargeField } from "@/components/gallery/charge-field";
import { CopyButton } from "@/components/gallery/copy-button";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader, SkipLink } from "@/components/site/site-header";
import { readExample, readItem } from "@/lib/item";
import {
  type Effect,
  type EffectMotion,
  type EffectTouch,
  effects,
  getEffect,
  groups,
  installTarget,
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
const heading = "font-display text-2xl font-semibold tracking-[-0.03em] sm:text-[1.75rem]";
const link = [
  "rounded-sm [transition:color_200ms_cubic-bezier(0.23,1,0.32,1)] hover:text-[var(--charge)]",
  "focus-visible:text-[var(--charge)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--charge)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--paper)]",
].join(" ");

/**
 * One effect, in full: the live stage, the install command, the file as it installs, and the
 * numbers it moves by (docs/DESIGN.md § The effect page). Only the stage, the package-manager
 * picker and the copy buttons run in the browser; the rest is static HTML.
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
  const lines = code.replace(/\n$/, "").split("\n");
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

  return (
    <div className="relative flex flex-1 flex-col">
      <ChargeField />

      <SkipLink href={`#${slug}`}>Skip to the effect</SkipLink>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-20 pt-8 sm:pt-12">
        <nav aria-label="Breadcrumb" className="text-sm text-[var(--mid)]">
          <ol className="flex flex-wrap items-center gap-x-2">
            <li>
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- see above */}
              <a href="/#gallery" className={link}>
                All effects
              </a>
            </li>
            <li aria-hidden>/</li>
            <li>
              <a href={`/#group-${group.id}`} className={link}>
                {group.label}
              </a>
            </li>
          </ol>
        </nav>

        <div className="mt-4 grid gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:items-end">
          <div>
            <h1 className="text-balance font-display text-[clamp(2.5rem,11vw,3.5rem)] font-semibold leading-[0.96] tracking-[-0.045em] sm:text-[clamp(3.5rem,6.5vw,5rem)]">
              {effect.title}
            </h1>
            <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-[var(--mid)]">
              {effect.description}
            </p>
          </div>
          <InstallCommand slug={slug} />
        </div>

        <div className="mt-10 sm:mt-12">
          <EffectStage slug={slug} name={name} controls={effect.controls} example={example} />
        </div>

        <section aria-labelledby="use" className="mt-16 sm:mt-20">
          <h2 id="use" className={heading}>
            Use it
          </h2>
          <div className="mt-6 grid gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)]">
            <div className="min-w-0">
              <p className="leading-relaxed text-[var(--mid)]">
                The command above adds one file to your project. Import it, then change
                anything you like: the code is yours.
              </p>
              <div className={`${card} mt-4 flex items-start gap-2 py-2 pl-4 pr-2`}>
                <code className="min-w-0 flex-1 py-1.5 font-mono text-[13px] leading-relaxed [overflow-wrap:anywhere]">
                  {usage}
                </code>
                <CopyButton text={usage} label="import line" className="size-9 rounded-xl" />
              </div>
              <h3 className="mt-8 font-medium">Good to know</h3>
              <p className="mt-2 max-w-[68ch] text-pretty leading-relaxed text-[var(--mid)]">
                {/* The registry text marks code with backticks, so every odd piece is code. */}
                {notes.split("`").map((piece, i) =>
                  i % 2 ? (
                    <code key={i} className="font-mono text-[0.88em] text-[var(--ink)] [overflow-wrap:anywhere]">
                      {piece}
                    </code>
                  ) : (
                    piece
                  ),
                )}
              </p>
            </div>
            <dl className={`${card} divide-y divide-[var(--rule)] self-start text-sm`}>
              <Fact term="On touch">{onTouch[effect.touch]}</Fact>
              <Fact term="Dependencies">None</Fact>
              <Fact term="Keyframes">{css ? "Added to your CSS" : "None"}</Fact>
              <Fact term="File">
                <span className="font-mono text-xs [overflow-wrap:anywhere]">
                  {installTarget(slug)}
                </span>
              </Fact>
              <Fact term="Registry">
                <a
                  href={`/r/${slug}.json`}
                  className={`${link} font-mono text-xs underline decoration-[var(--rule)] underline-offset-4 [overflow-wrap:anywhere]`}
                >
                  /r/{slug}.json
                </a>
              </Fact>
            </dl>
          </div>
        </section>

        <Motion motion={effect.motion} />

        <section aria-labelledby="code" className="mt-16 sm:mt-20">
          <h2 id="code" className={heading}>
            Code
          </h2>
          <Code name={`${slug}.tsx`} label="component code" code={code} lines={lines} />
          {css ? (
            <>
              <p className="mt-8 leading-relaxed text-[var(--mid)]">
                The CLI adds these keyframes for you. If you paste the file by hand, add them to
                your global CSS.
              </p>
              <Code name="globals.css" label="keyframes" code={css} lines={css.split("\n")} />
            </>
          ) : null}
        </section>

        <nav aria-label="More effects" className="mt-16 grid gap-4 sm:mt-20 sm:grid-cols-2 sm:gap-5">
          <Neighbour effect={previous} label="Previous" />
          <Neighbour effect={next} label="Next" end />
        </nav>
      </main>

      <SiteFooter opening={`That was one of ${effects.length}.`} />
    </div>
  );
}

function Fact({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-6 px-4 py-3">
      <dt className="shrink-0 text-[var(--mid)]">{term}</dt>
      <dd className="min-w-0 text-right">{children}</dd>
    </div>
  );
}

/** The published motion values, read from lib/registry.ts like the tile's readout. */
function Motion({ motion }: { motion: EffectMotion }) {
  return (
    <section aria-labelledby="motion" className="mt-16 sm:mt-20">
      <h2 id="motion" className={heading}>
        Motion
      </h2>
      <dl className={`${card} mt-6 divide-y divide-[var(--rule)]`}>
        {motionNotes.map(({ key, note }) =>
          motion[key] ? (
            <div key={key} className="flex items-center justify-between gap-6 px-4 py-4 sm:px-5">
              <dt>
                <span className="font-medium capitalize">{key}</span>
                <span className="mt-0.5 block text-sm text-[var(--mid)]">{note}</span>
              </dt>
              <dd className="shrink-0 font-display text-3xl font-semibold tabular-nums tracking-[-0.03em]">
                {motion[key]}
              </dd>
            </div>
          ) : null,
        )}
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-4 py-4 sm:px-5">
          <dt className="font-medium">Curve</dt>
          <dd className="font-mono text-sm">{motion.curve}</dd>
        </div>
      </dl>
      <p className="mt-4 max-w-[68ch] text-pretty text-sm leading-relaxed text-[var(--mid)]">
        Tuned for landing pages, portfolios and pricing pages, which a visitor sees once or twice.
        In a dashboard someone uses all day, halve these times.
      </p>
    </section>
  );
}

/**
 * The file as it installs, never pasted and never coloured by a dependency. The gutter is its
 * own column, so selecting the code does not select the line numbers.
 */
function Code({
  name,
  label,
  code,
  lines,
}: {
  name: string;
  label: string;
  code: string;
  lines: string[];
}) {
  return (
    <div className={`${card} mt-6 overflow-hidden`}>
      <div className="flex items-center justify-between gap-3 border-b border-[var(--rule)] py-2 pl-4 pr-2">
        <p className="min-w-0 truncate font-mono text-xs">
          {name}
          <span className="ml-3 text-[var(--mid)]">{lines.length} lines</span>
        </p>
        <CopyButton text={code} label={label} className="rounded-full px-3 py-2 text-xs">
          Copy
        </CopyButton>
      </div>
      <div
        role="region"
        aria-label={`${name} source`}
        tabIndex={0}
        className="max-h-[70vh] overflow-auto bg-[var(--paper)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--charge)]"
      >
        <pre className="flex min-w-max py-4 font-mono text-[12.5px] leading-[1.7]">
          <span
            aria-hidden
            className="sticky left-0 select-none whitespace-pre bg-[var(--paper)] px-4 text-right tabular-nums text-[var(--mid)]"
          >
            {lines.map((_, i) => i + 1).join("\n")}
          </span>
          <code className="pr-6">{code}</code>
        </pre>
      </div>
    </div>
  );
}

function Neighbour({ effect, label, end }: { effect: Effect; label: string; end?: boolean }) {
  return (
    <a
      href={`/effects/${effect.slug}`}
      className={[
        "gallery-tile rounded-[22px] px-5 py-5",
        "[transition:color_200ms_cubic-bezier(0.23,1,0.32,1),transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.985)] motion-reduce:active:transform-none",
        "hover:text-[var(--charge)] focus-visible:text-[var(--charge)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--charge)]",
        end ? "sm:text-right" : "",
      ].join(" ")}
    >
      <span className="block text-sm text-[var(--mid)]">{label}</span>
      <span className="mt-1 block font-display text-xl font-semibold tracking-[-0.03em]">
        {effect.title}
      </span>
    </a>
  );
}
