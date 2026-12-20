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
          {p.slug === "retinascout" ? (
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
