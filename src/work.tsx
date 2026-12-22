"use client";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import {
  useId,
  useState,
  useRef,
  useEffect,
  type PointerEvent,
  type ReactNode,
} from "react";
import { useMotionStopped, watchArtwork } from "./motion-controls";
import { projects, type Project } from "./data";
const lid = "M36 130Q200 -32 364 130Q200 292 36 130Z";
export function Plate({ project: p }: { project: Project }) {
  const eyeId = useId();
  const iris = useRef<SVGGElement>(null);
  const stopped = useMotionStopped();
  function look(event: PointerEvent<HTMLDivElement>) {
    if (!iris.current || stopped || event.pointerType === "touch") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    iris.current.style.translate = x * 110 + "px " + y * 21 + "px";
  }
  return (
    <div
      ref={watchArtwork}
      className={"plate " + p.slug}
      aria-hidden
      onPointerMove={p.slug === "retinascout" ? look : undefined}
      onPointerLeave={() => {
        if (iris.current) iris.current.style.removeProperty("translate");
      }}
    >
      {p.image ? (
        <Image src={p.image} fill alt="" sizes="600px" />
      ) : (
        <svg viewBox="0 0 400 260">
          {p.slug === "itapin" ? (
            <g
              stroke="var(--ink)"
              strokeWidth="4"
              strokeLinejoin="round"
              strokeLinecap="round"
            >
              <g transform="rotate(-9 176 130)">
                <rect
                  x="91"
                  y="47"
                  width="185"
                  height="183"
                  rx="15"
                  fill="var(--ink)"
                />
                <rect
                  x="84"
                  y="39"
                  width="185"
                  height="183"
                  rx="15"
                  fill="var(--card)"
                />
                <path
                  d="M84 88V54q0-15 15-15h155q15 0 15 15v34Z"
                  fill="var(--sun)"
                />
                {[119, 176, 233].map((x) => (
                  <path key={x} d={`M${x} 26v32`} strokeWidth="9" />
                ))}
                {[0, 1, 2].map((i) => (
                  <g key={i} transform={`translate(0 ${i * 34})`}>
                    <path
                      d="M107 115l7 7 13-15"
                      stroke="var(--accent)"
                      strokeWidth="6"
                      fill="none"
                    />
                    <path d="M143 116h92" />
                  </g>
                ))}
              </g>
              <circle cx="269" cy="155" r="64" fill="var(--ink)" />
              <circle cx="264" cy="149" r="64" fill="var(--accent)" />
              <circle cx="264" cy="149" r="52" fill="var(--card)" />
              <path d="M264 149l-24-14" strokeWidth="7" />
              <path className="minute-hand" d="M264 149v-39" strokeWidth="6" />
              <circle cx="264" cy="149" r="6" fill="var(--sun)" />
              <path d="m312 75 16-22m-2 33 27-10" />
            </g>
          ) : p.slug === "qubitlab" ? (
            <g
              stroke="var(--ink)"
              strokeWidth="4"
              strokeLinejoin="round"
              strokeLinecap="round"
            >
              <g transform="rotate(-5 183 130)">
                <rect
                  x="65"
                  y="46"
                  width="256"
                  height="164"
                  rx="14"
                  fill="var(--ink)"
                />
                <rect
                  x="58"
                  y="38"
                  width="256"
                  height="164"
                  rx="14"
                  fill="var(--card)"
                />
                <path d="M58 74h256M77 56h1m13 0h1m13 0h1" />
                <path d="M86 101h79m-79 16h53" strokeWidth="7" />
                <path
                  d="M86 173l28-28 26 13 53-51m-20 1 20-1-2 20"
                  strokeWidth="8"
                  stroke="var(--accent)"
                  fill="none"
                />
              </g>
              <path
                d="M223 113h95q22 0 22 22v44q0 22-22 22h-51l-37 29v-29h-7q-22 0-22-22v-44q0-22 22-22Z"
                fill="var(--sun)"
              />
              {[0, 1, 2].map((i) => (
                <circle
                  className="typing-dot"
                  style={{ animationDelay: i * 160 + "ms" }}
                  key={i}
                  cx={243 + 27 * i}
                  cy="157"
                  r="6"
                  fill="var(--ink)"
                />
              ))}
              <path
                d="M337 35q0 26 23 27-23 2-23 27-2-25-24-27 22-1 24-27Z"
                fill="var(--card)"
              />
            </g>
          ) : p.slug === "retinascout" ? (
            <g className="eye" fill="none" stroke="currentColor">
              <clipPath id={eyeId}>
                <path d={lid} />
              </clipPath>
              <path d={lid} strokeWidth="2" />
              <g clipPath={`url(#${eyeId})`}>
                <g ref={iris} className="iris">
                  {Array.from({ length: 90 }, (_, i) => (
                    <path
                      key={i}
                      transform={"rotate(" + i * 4 + " 200 130)"}
                      d="M200 100q15 -12 0 -45"
                      opacity={i % 3 ? 0.45 : 1}
                    />
                  ))}
                  <circle cx="200" cy="130" r="28" fill="currentColor" />
                  <circle cx="209" cy="118" r="8" fill="white" />
                </g>
              </g>
            </g>
          ) : p.slug === "aethertalk" ? (
            <g className="signal" stroke="currentColor" fill="none">
              {Array.from({ length: 30 }, (_, i) => (
                <path
                  key={i}
                  d={
                    "M36 130 C100 " +
                    (i * 6 - 65) +
                    " 130 " +
                    (i * 6 - 65) +
                    " 200 130 S300 " +
                    (325 - i * 6) +
                    " 364 130"
                  }
                />
              ))}
              <circle
                className="packet"
                r="6"
                fill="var(--sun)"
                stroke="var(--ink)"
                strokeWidth="1.5"
              />
              <circle
                className="packet reverse"
                r="6"
                fill="var(--sun)"
                stroke="var(--ink)"
                strokeWidth="1.5"
              />
            </g>
          ) : p.slug === "deblurring" ? (
            <g fill="currentColor">
              {Array.from({ length: 32 }, (_, i) => (
                <rect
                  key={i}
                  style={{ animationDelay: i * -55 + "ms" }}
                  x={57 + i * 9}
                  y={55 + Math.cos(i * 0.35) * 20}
                  width={i / 5 + 1}
                  height={140}
                  opacity={(i + 1) / 32}
                />
              ))}
            </g>
          ) : (
            <g className="petals" fill="none" stroke="currentColor">
              {Array.from({ length: 20 }, (_, i) => (
                <ellipse
                  key={i}
                  cx={200}
                  cy={130}
                  rx={32 + i * 4}
                  ry={88 - i}
                  transform={"rotate(" + i * 9 + ",200,130)"}
                />
              ))}
            </g>
          )}
        </svg>
      )}
    </div>
  );
}
function ProjectDeck({ children }: { children: ReactNode }) {
  const deck = useRef<HTMLDivElement>(null);
  const stopped = useMotionStopped();
  useEffect(() => {
    const root = deck.current!;
    if (stopped) return;
    const sheets = Array.from(root.querySelectorAll<HTMLElement>(".sheet"));
    let frame = 0;
    // Measure the sticky wrappers, keeping the animated faces out of the calculation.
    function render() {
      frame = 0;
      const boxes = sheets.map((sheet) => sheet.getBoundingClientRect());
      sheets.slice(0, -1).forEach((sheet, i) => {
        const distance = boxes[i + 1].top - boxes[i].top;
        const depth = Math.max(
          0,
          Math.min(1, 1 - (distance - 18) / boxes[i].height),
        );
        sheet.style.setProperty("--depth", depth.toFixed(3));
      });
    }
    function scroll() {
      if (!frame && root.hasAttribute("data-stack"))
        frame = requestAnimationFrame(render);
    }
    function measure() {
      const inset = parseFloat(
        getComputedStyle(root).getPropertyValue("--inset"),
      );
      const fits = sheets.every(
        (sheet) =>
          sheet.offsetHeight + inset + 18 * sheets.length + 36 < innerHeight,
      );
      root.toggleAttribute("data-stack", fits);
      scroll();
    }
    const resize = new ResizeObserver(measure);
    sheets.forEach((sheet) => resize.observe(sheet));
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        window.addEventListener("scroll", scroll, { passive: true });
        scroll();
      } else window.removeEventListener("scroll", scroll);
    });
    observer.observe(root);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", scroll);
      cancelAnimationFrame(frame);
      root.removeAttribute("data-stack");
    };
  }, [stopped]);
  return (
    <div ref={deck} className="project-deck">
      {children}
    </div>
  );
}

export function Work({ all = false }) {
  const [filter, set] = useState("All");
  const Heading = all ? "h2" : "h3";
  const cards = projects
    .filter((p) =>
      all ? filter === "All" || p.category === filter : p.featured,
    )
    .map((p, i) => {
      const card = (
        <Link
          className="project pair"
          key={p.slug}
          href={"/projects/" + p.slug}
        >
          <Plate project={p} />
          <div>
            <small>
              {!all && (
                <b className="project-number" aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </b>
              )}{" "}
              {p.category} / {p.year}
            </small>
            <Heading>
              {p.name} <ArrowUpRight />
            </Heading>
            <p>{p.solution}</p>
            <small>{p.stack}</small>
          </div>
        </Link>
      );
      return all ? (
        card
      ) : (
        <div className="sheet" key={p.slug}>
          {card}
        </div>
      );
    });
  return (
    <>
      {all && (
        <div className="flex gap-3 flex-wrap">
          {["All", ...new Set(projects.map((x) => x.category))].map((c) => (
            <button
              className="btn"
              aria-pressed={filter === c}
              key={c}
              onClick={() => set(c)}
            >
              {c}
            </button>
          ))}
        </div>
      )}
      {all ? cards : <ProjectDeck>{cards}</ProjectDeck>}
    </>
  );
}
