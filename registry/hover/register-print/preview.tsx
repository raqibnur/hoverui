import { RegisterPrint } from "./register-print";

/**
 * Flat shapes in mixed colours, because each is made of more than one ink and comes apart when
 * the plates do. Keep the type in the print large, and anything people have to read out of it.
 */
function Poster() {
  return (
    <svg viewBox="0 0 400 210" preserveAspectRatio="xMidYMid slice" aria-hidden className="font-sans">
      <path d="M0 0h400v210H0Z" fill="#ffdc4a" />
      <path d="M0 172h400v38H0Z" fill="#ff8a5c" />
      <path d="M297 120c-5 34-3 62 3 92h16c-8-32-10-58-7-92Z" fill="#1d8a57" />
      <path d="M306 190c14-34 42-42 74-36-10 32-40 48-74 36Z" fill="#35ab6c" />
      <path d="M301 204c-14-28-38-34-62-26 10 26 36 36 62 26Z" fill="#1d8a57" />
      {Array.from({ length: 9 }, (_, i) => (
        <ellipse key={i} cx="302" cy="42" rx="22" ry="40" fill={i % 2 ? "#f4437e" : "#ff6f9c"} transform={`rotate(${i * 40} 302 86)`} />
      ))}
      <circle cx="302" cy="86" r="26" fill="#2b2a9c" />
      <g fill="#2b2a9c" className="text-[92px] font-black tracking-[-0.07em]">
        <text x="16" y="86">
          Print
        </text>
        <text x="16" y="162">
          Fair
        </text>
      </g>
    </svg>
  );
}

/** The top of an event's page: the poster, when and where, and the ticket. */
export default function Preview() {
  return (
    <div className="@container w-full max-w-[420px]">
      <div className="w-full bg-white p-2.5 font-sans text-[#2b2a9c]">
        <RegisterPrint
          as="a"
          href="#register-print"
          aria-label="Print Fair"
          className="aspect-[400/210] select-none focus-visible:ring-[#2b2a9c] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
        >
          <Poster />
        </RegisterPrint>
        <div className="flex items-center justify-between gap-2 pl-1 pt-2.5 @[370px]:pl-1.5 leading-tight">
          <p className="whitespace-nowrap text-[14px] @[290px]:text-[15px] @[370px]:text-[17px]">
            <span className="block font-semibold">14 to 16 May</span>
            Dock 9, Ghent
          </p>
          <a
            href="#register-print"
            className="select-none whitespace-nowrap bg-[#2b2a9c] px-2.5 py-[15px] text-[14px] @[290px]:px-4 @[290px]:text-[15px] @[370px]:text-[16px] font-semibold leading-none text-white [transition:transform_140ms_cubic-bezier(0.23,1,0.32,1)] active:[transform:scale(0.97)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2b2a9c] focus-visible:ring-offset-2 focus-visible:ring-offset-white @[370px]:px-5"
          >
            Free ticket
          </a>
        </div>
      </div>
    </div>
  );
}
