import { Standing, SundialCard } from "./sundial-card";

/**
 * A square seen from a high window. The colours are literal, standing in for a photograph of
 * stone in sunlight, so it looks the same on the light and the dark stage. Drawn far to near.
 */
export default function Preview() {
  return (
    <figure className="w-full max-w-[400px]">
      <SundialCard
        as="a"
        href="#sundial-card"
        aria-label="A square with a column, two trees, an arch and two people, lit by the cursor"
        className="aspect-[8/5] rounded-xl bg-[#e6c9a0] focus-visible:ring-[var(--charge)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--paper)]"
      >
        <svg viewBox="0 0 400 250" className="absolute inset-0 -z-20 size-full" aria-hidden>
          <path d="M0 92H400M0 132H400M0 184H400M40 250 118 60M200 250V60M360 250 282 60" stroke="#d3b184" fill="none" />
          <rect width="400" height="60" fill="#dcb98a" />
        </svg>
        <Standing className="absolute left-[14%] top-[13%] h-[31%] w-[17%]">
          <svg viewBox="0 0 68 78" className="block size-full" aria-hidden>
            <path d="M0 78V0H68V78H50V38a16 16 0 0 0-32 0V78Z" fill="#c4603c" />
          </svg>
        </Standing>
        <Standing className="absolute left-[72%] top-[10%] h-[38%] w-[7%]">
          <svg viewBox="0 0 28 95" className="block size-full" aria-hidden>
            <path d="M11 95V80h6v15Z" fill="#5a3d28" />
            <path d="M14 0C24 28 28 50 26 70 25 80 20 84 14 84S3 80 2 70C0 50 4 28 14 0Z" fill="#2f5d4a" />
          </svg>
        </Standing>
        <Standing className="absolute left-[84%] top-[24%] h-[34%] w-[6.5%]">
          <svg viewBox="0 0 26 85" className="block size-full" aria-hidden>
            <path d="M10 85V72h6v13Z" fill="#5a3d28" />
            <path d="M13 0C22 25 26 45 24 62 23 71 19 75 13 75S3 71 2 62C0 45 4 25 13 0Z" fill="#37705a" />
          </svg>
        </Standing>
        <Standing className="absolute left-[46%] top-[17%] h-[48%] w-[8%]">
          <svg viewBox="0 0 32 120" className="block size-full" aria-hidden>
            <path d="M4 120v-9h24v9Z" fill="#cfc6b4" />
            <path d="M9 111 12 22h8l3 89Z" fill="#f4ede0" />
            <circle cx="16" cy="12" r="11" fill="#e0a13a" />
          </svg>
        </Standing>
        <Standing className="absolute left-[29%] top-[57%] h-[19%] w-[4.5%]">
          <svg viewBox="0 0 18 48" className="block size-full" aria-hidden>
            <circle cx="9" cy="6" r="6" fill="#4a2f22" />
            <path d="M3 14h12l2 22h-3v12H4V36H1Z" fill="#2c4a7c" />
          </svg>
        </Standing>
        <Standing className="absolute left-[64%] top-[67%] h-[20%] w-[4.5%]">
          <svg viewBox="0 0 18 50" className="block size-full" aria-hidden>
            <circle cx="9" cy="6" r="6" fill="#33231b" />
            <path d="M4 14h10l4 25h-4v11H4V39H0Z" fill="#b23a48" />
          </svg>
        </Standing>
      </SundialCard>
      <figcaption className="mt-3 flex justify-between font-mono text-[10px] uppercase tracking-widest text-[var(--mid)]">
        <span>Upper square</span>
        <span>You are the sun</span>
      </figcaption>
    </figure>
  );
}
