import { jobs } from "./data";
import { Burst } from "./marks";

function Sketch({ type }: { type: "payroll" | "search" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 430 340"
      className="sketch"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="var(--paper)"
    >
      {type === "payroll" ? (
        <>
          <g transform="rotate(-10 170 170)">
            <rect
              x="99"
              y="34"
              width="200"
              height="270"
              rx="9"
              fill="var(--ink)"
            />
            <rect
              x="93"
              y="26"
              width="200"
              height="270"
              rx="9"
              fill="var(--sun)"
            />
            <path d="M112 46H273V276H112Z" />
            <rect
              x="147"
              y="16"
              width="90"
              height="41"
              rx="10"
              fill="var(--accent)"
            />
            <path
              className="ink-lines"
              pathLength={1}
              d="M130 93h61m-61 15h40m-40 42h124m-124 30h124m-124 30h124m-124 30h46"
              fill="none"
            />
            <text
              stroke="none"
              x="220"
              y="115"
              fill="var(--ink)"
              fontSize="47"
              fontFamily="var(--font-display)"
            >
              $
            </text>
          </g>
          <g className="stamp">
            <g transform="rotate(9 303 222)">
              <circle cx="303" cy="225" r="77" fill="var(--ink)" />
              <circle cx="299" cy="218" r="77" fill="var(--accent)" />
              <circle
                cx="299"
                cy="218"
                r="63"
                strokeDasharray="3 10"
                fill="none"
                stroke="var(--paper)"
              />
              <path d="m256 215 16-14 20 18 38-43 14 16-51 60Z" />
            </g>
          </g>
          <path
            className="impact"
            d="M327 115 342 67m6 56 37-28m-26 43 45-2M69 188l-34-12m38 31-38 9"
            strokeWidth="6"
          />
        </>
      ) : (
        <>
          <g transform="rotate(7 210 165)">
            <rect
              x="58"
              y="55"
              width="294"
              height="220"
              rx="15"
              fill="var(--ink)"
            />
            <rect
              x="49"
              y="45"
              width="294"
              height="220"
              rx="15"
              fill="var(--accent)"
            />
            <rect
              x="49"
              y="45"
              width="294"
              height="220"
              rx="15"
              fill="var(--paper)"
            />
            <path
              d="M49 95V60Q49 45 64 45H328Q343 45 343 60V95Z"
              fill="var(--accent)"
            />
            {[74, 98, 122].map((cx) => (
              <circle key={cx} cx={cx} cy="70" r="7" />
            ))}
            <path d="M78 130h140m-140 32h79m-79 32h123m-123 32h39m28 0h33" />
            <g className="magnifier">
              <circle cx="270" cy="172" r="67" fill="var(--sun)" />
              <circle cx="270" cy="172" r="51" />
              <path
                d="m245 156 49 0-18 20v16l-12 6v-22Z"
                fill="var(--accent)"
              />
              <path
                d="M311 226 330 207 393 266Q406 280 389 295L384 297Q373 299 366 290Z"
                fill="var(--ink)"
              />
              <path d="M343 221 324 240" stroke="var(--paper)" />
            </g>
          </g>
          <path
            d="M352 66 383 39m-17 43 39-12M92 274l-16 32m-6-41-28 18"
            strokeWidth="6"
          />
        </>
      )}
    </svg>
  );
}

export default function Story() {
  return (
    <section id="experience">
      <small>Experience</small>
      <h2>
        On the job
        <Burst />
      </h2>
      <div className="timeline">
        <i aria-hidden="true" />
        {jobs.map((j) => (
          <article key={j.company} className="pair">
            <div className="job">
              <small>{j.dates}</small>
              <h3>{j.url ? <a href={j.url}>{j.company} ↗</a> : j.company}</h3>
              <strong>
                {[j.title, j.employmentType, j.location]
                  .filter(Boolean)
                  .join(" · ")}
              </strong>
              {j.work.map((w) => (
                <p key={w}>{w}</p>
              ))}
              {j.technologies && <small>{j.technologies.join(" · ")}</small>}
            </div>
            {j.art && (
              <div className="job-print">
                <Sketch type={j.art} />
                <span>{j.caption}</span>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
