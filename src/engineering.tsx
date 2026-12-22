import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { services } from "./data";

function Sketch({ art }: { art: (typeof services)[number]["art"] }) {
  return (
    <svg
      className="build-sketch"
      aria-hidden="true"
      viewBox="0 0 148 116"
      fill="none"
      stroke="var(--ink)"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g transform="rotate(-7 74 58)">
        {art === "browser" && (
          <>
            <rect
              x="19"
              y="22"
              width="106"
              height="74"
              rx="9"
              fill="var(--ink)"
            />
            <rect
              x="14"
              y="16"
              width="106"
              height="74"
              rx="9"
              fill="var(--card)"
            />
            <path
              d="M14 36h106M25 26h1m9 0h1m9 0h1M28 51h36v25H28z"
              fill="var(--sun)"
            />
            <path d="M76 52h29M76 62h18" />
            <path
              className="sketch-move"
              d="m89 67 12 41 8-14 12 12 8-8-12-12 15-5z"
              fill="var(--accent)"
            />
          </>
        )}
        {art === "approval" && (
          <>
            <rect
              x="34"
              y="15"
              width="76"
              height="92"
              rx="7"
              fill="var(--ink)"
            />
            <rect
              x="29"
              y="10"
              width="76"
              height="92"
              rx="7"
              fill="var(--card)"
            />
            <path d="M44 30h46M44 44h33M44 58h18M44 83h12" />
            <g className="sketch-move">
              <circle cx="97" cy="77" r="30" fill="var(--accent)" />
              <path d="m82 76 11 11 20-21" stroke="white" strokeWidth="7" />
            </g>
          </>
        )}
        {art === "scan" && (
          <>
            <path
              d="M20 40V16h24m60 0h24v24m0 36v24h-24m-60 0H20V76"
              strokeWidth="5"
            />
            <path d="M17 58Q74-6 131 58Q74 122 17 58Z" fill="var(--card)" />
            <g className="sketch-move">
              <circle cx="74" cy="58" r="28" fill="var(--accent)" />
              <circle cx="74" cy="58" r="14" fill="var(--ink)" />
              <circle cx="80" cy="51" r="6" fill="white" stroke="none" />
            </g>
          </>
        )}
        {art === "speed" && (
          <>
            <path d="M28 95a55 55 0 1 1 92 0Z" fill="var(--ink)" />
            <path d="M24 89a55 55 0 1 1 92 0Z" fill="var(--card)" />
            <path
              d="M29 65a41 41 0 0 1 82 0"
              stroke="var(--accent)"
              strokeWidth="11"
            />
            <path
              d="m70 69 32-32-23 41Z"
              className="needle"
              fill="var(--sun)"
            />
            <circle cx="70" cy="72" r="9" fill="var(--ink)" />
          </>
        )}
      </g>
    </svg>
  );
}
export default function Engineering() {
  return (
    <div className="build-grid">
      {services.map(({ name, text, href, example, art }, i) => (
        <Link href={href} className={"build-item " + art} key={name}>
          <div className="build-top">
            <span aria-hidden="true">0{i + 1}</span>
            <Sketch art={art} />
          </div>
          <h3>{name}</h3>
          <p>{text}</p>
          <span className="build-example">
            {example}
            <ArrowUpRight aria-hidden size={19} />
          </span>
        </Link>
      ))}
    </div>
  );
}
