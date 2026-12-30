"use client";
import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import knot from "../public/knot.webp";
import { useMotionStopped } from "./motion-controls";
import { profile, technologies } from "./data";
import { Burst, Callouts, Underline } from "./marks";
import {
  ArrowDownRight,
  Box,
  UserRound,
  CodeXml,
  BrainCircuit,
  Pause,
  Play,
} from "lucide-react";
const getScene = () => import("./scene");

function supportsScene() {
  return navigator.hardwareConcurrency >= 4 && !!window.WebGL2RenderingContext;
}

function warmSculpture() {
  const connection = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  if (
    connection?.saveData ||
    (connection?.effectiveType && connection.effectiveType !== "4g")
  )
    return;
  const image = new window.Image();
  image.fetchPriority = "low";
  image.src = knot.src;
  if (
    supportsScene() &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !document.documentElement.hasAttribute("data-paused")
  ) {
    void getScene().catch(() => {}); // A failed warmup leaves the preview available.
  }
}

function useIdleSculpture() {
  useEffect(() => {
    if (!window.requestIdleCallback) return;
    let id: number;
    function schedule() {
      id = window.requestIdleCallback(() => {
        const button = document.querySelector(".swap");
        if (
          !document.hidden &&
          button &&
          button.getBoundingClientRect().bottom > 0
        )
          warmSculpture();
      });
    }
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      window.removeEventListener("load", schedule);
      if (id !== undefined) window.cancelIdleCallback(id);
    };
  }, []);
}
function useIllustratedScroll() {
  const stopped = useMotionStopped();
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries)
        entry.target.classList.toggle("in-frame", entry.isIntersecting);
    });
    document
      .querySelectorAll(
        ".hero,.ribbon,.job-print,.tiles>div,.polaroid,.contact,section>small",
      )
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (stopped) return;
    const query = matchMedia("(min-width: 721px)");
    let clean = () => {};
    let alive = true;
    async function prepare() {
      if (!query.matches) return;
      query.removeEventListener("change", prepare);
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (!alive) return;
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();
      mm.add(query.media, () => {
        gsap.from(".timeline i", {
          scaleY: 0,
          ease: "none",
          scrollTrigger: {
            trigger: ".timeline",
            start: "top 70%",
            end: "bottom 60%",
            scrub: true,
          },
        });
        gsap.utils.toArray<HTMLElement>(".job-print").forEach((el, i) => {
          gsap.fromTo(
            el,
            { rotation: i % 2 ? 5 : -5, y: 26 },
            {
              rotation: 0,
              y: 0,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top 90%",
                end: "center 50%",
                scrub: 0.45,
              },
            },
          );
        });
        gsap.utils.toArray<HTMLElement>("section h2").forEach((el) =>
          gsap.from(el, {
            y: 18,
            duration: 0.55,
            scrollTrigger: { trigger: el, start: "top 95%", once: true },
          }),
        );
      });
      clean = () => mm.revert();
    }
    query.addEventListener("change", prepare);
    prepare();
    return () => {
      alive = false;
      clean();
      query.removeEventListener("change", prepare);
    };
  }, [stopped]);
}

const titles = [profile.role, "Full-Stack Developer", "AI Developer"];

function useTitles() {
  const stopped = useMotionStopped();
  const heading = useRef<HTMLHeadingElement>(null);
  const [title, setTitle] = useState({ index: 0, pinned: false });
  const [previous, setPrevious] = useState<number | null>(null);
  const [opening, setOpening] = useState(true);

  function change(index: number, pinned: boolean) {
    setOpening(false);
    setPrevious(stopped || index === title.index ? null : title.index);
    setTitle({ index, pinned });
  }
  useEffect(() => {
    if (previous === null) return;
    const cleanup = window.setTimeout(() => setPrevious(null), 370);
    return () => clearTimeout(cleanup);
  }, [previous]);

  useEffect(() => {
    if (stopped || title.pinned) return;
    let timer: number;
    let showing = false;
    function schedule() {
      clearTimeout(timer);
      if (!showing || document.hidden) return;
      timer = window.setTimeout(() => {
        setOpening(false);
        setPrevious(title.index);
        setTitle({ index: (title.index + 1) % titles.length, pinned: false });
      }, 4600);
    }
    const observer = new IntersectionObserver(([entry]) => {
      showing = entry.isIntersecting;
      schedule();
    });
    observer.observe(heading.current!);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", schedule);
      clearTimeout(timer);
    };
  }, [stopped, title]);

  function sticker(index: number) {
    const selected = title.pinned && title.index === index;
    return {
      "aria-pressed": selected,
      "aria-controls": "role-title",
      title: selected ? "Back to Software Engineer" : "Show " + titles[index],
      onClick: () => change(selected ? 0 : index, !selected),
    };
  }
  return { heading, title, sticker, previous, opening };
}

function TitleLine({
  index,
  phase,
}: {
  index: number;
  phase: "opening" | "leaving" | "arriving";
}) {
  const words = titles[index].split(" ");
  return (
    <span aria-hidden="true" className={"role-line " + phase} data-role={index}>
      {index === 2 &&
        ["left", "right"].map((side) => (
          <svg
            key={side}
            className={"role-spark " + side}
            viewBox="0 0 110 76"
            fill="var(--sun)"
            stroke="var(--ink)"
            strokeWidth="3"
            strokeLinejoin="round"
          >
            <path d="M67 4 Q69 32 97 35 Q69 39 68 69 Q64 40 38 38 Q66 33 67 4Z" />
            <path
              d="M25 13 Q27 27 38 28 Q26 30 25 44 Q23 30 11 29 Q24 25 25 13Z"
              fill="var(--card)"
            />
          </svg>
        ))}
      {words.map((word, i) => (
        <span className="word" key={word}>
          {Array.from(word).map((char, j) => (
            <span
              className="letter"
              key={j}
              style={{
                animationDelay:
                  (phase === "arriving" ? 140 : 0) +
                  (j + (i ? words[0].length : 0)) *
                    (phase === "opening" ? 24 : 17) +
                  "ms",
              }}
            >
              <span>{char}</span>
            </span>
          ))}
          {i === words.length - 1 && <span className="full-stop">.</span>}
        </span>
      ))}
    </span>
  );
}

// The mask reveals just the last part of the dotted route behind the plane.
const route =
  "M-330 146 C-42 140 -26 373 112 267 C224 181 41 155 79 247 C122 351 374 138 593 200 S938 344 1085 246 C1208 164 1002 154 1043 247 C1112 405 1312 75 1650 143";
function PaperPlane() {
  const id = useId();
  return (
    <svg
      className="flight"
      aria-hidden="true"
      viewBox="0 0 1200 440"
      preserveAspectRatio="none"
      fill="none"
    >
      <mask
        id={id}
        maskUnits="userSpaceOnUse"
        x="-400"
        y="0"
        width="2200"
        height="440"
      >
        <path
          d={route}
          className="flight-mask"
          pathLength="1"
          stroke="white"
          strokeWidth="10"
          strokeDasharray=".11 1"
        />
      </mask>
      <path
        d={route}
        mask={`url(#${id})`}
        stroke="var(--ink)"
        strokeDasharray="6 9"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <g className="plane" style={{ offsetPath: `path("${route}")` }}>
        <g stroke="var(--ink)" strokeLinejoin="round" strokeWidth="2.8">
          <path fill="var(--sun)" d="M-32 -24 40 0 -32 24 -22 1Z" />
          <path fill="var(--accent)" d="M-22 1 40 0 -16 7 -22 16Z" />
          <path fill="var(--card)" d="M-16 7 40 0 -24 26Z" />
        </g>
      </g>
    </svg>
  );
}

function Sculpture() {
  const stopped = useMotionStopped();
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [paused, pause] = useState(false);
  const [ready, loaded] = useState(false);
  const [visible, show] = useState(false);
  const controller = useRef<ReturnType<
    typeof import("./scene").mountScene
  > | null>(null);
  const active = visible && !paused && !stopped;
  const started = (active || ready) && supportsScene();
  useEffect(() => {
    let onscreen = false;
    function update() {
      show(onscreen && !document.hidden);
    }
    const observer = new IntersectionObserver(([entry]) => {
      onscreen = entry.isIntersecting;
      update();
    });
    observer.observe(root.current!);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let cancelled = false;
    getScene()
      .then(({ mountScene }) => {
        if (cancelled) return;
        controller.current = mountScene(el, loaded);
        controller.current.play(true);
      })
      .catch(() => {
        if (!cancelled) loaded(false);
      });
    return () => {
      cancelled = true;
      controller.current?.dispose();
      controller.current = null;
    };
  }, [started]);
  useEffect(() => {
    controller.current?.play(active);
  }, [active]);
  return (
    <>
      <div className="model" ref={root} aria-hidden="true">
        {started && <canvas ref={canvas} />}
        {!ready && (
          <Image src={knot.src} alt="" fill loading="eager" unoptimized />
        )}
      </div>
      {ready && !stopped && (
        <button
          className="pause"
          aria-label={paused ? "Play animation" : "Pause animation"}
          onClick={() => pause(!paused)}
        >
          {paused ? <Play size={16} /> : <Pause size={16} />}
        </button>
      )}
    </>
  );
}

export default function Hero() {
  const [sculpture, toggle] = useState(false);
  useIllustratedScroll();
  useIdleSculpture();
  const { heading, title, sticker, previous, opening } = useTitles();
  return (
    <div className="cover">
      <div className="hero">
        <p className="greeting">
          Hi, I’m{" "}
          <strong>
            {profile.name}
            <Underline />
          </strong>
        </p>
        <h1 aria-label={profile.role} id="role-title" ref={heading}>
          {previous !== null && (
            <TitleLine
              key={"old" + previous}
              index={previous}
              phase="leaving"
            />
          )}
          <TitleLine
            key={title.index}
            index={title.index}
            phase={opening ? "opening" : "arriving"}
          />
        </h1>
        <div className="stage">
          <PaperPlane />
          <div className="handside leftside">
            <div className="tag-float">
              <button className="sticker" {...sticker(1)}>
                <CodeXml aria-hidden="true" />
                Full-stack
              </button>
            </div>
            <a className="work-link" href="#projects">
              <span>
                <ArrowDownRight />
              </span>
              Explore my work
            </a>
          </div>
          <div className="art" key={sculpture ? "3d" : "portrait"}>
            {sculpture ? (
              <Sculpture />
            ) : (
              <>
                <Callouts />
                <div className="code-trail" aria-hidden="true">
                  <span>{"{ }"}</span>
                  <span>&lt;/&gt;</span>
                  <span>=&gt;</span>
                </div>
                <div className="model">
                  <Image
                    className="character"
                    src="/adeel-illustration.webp"
                    alt="Illustration of Adeel working on his laptop"
                    width={900}
                    height={900}
                    loading="eager"
                    fetchPriority="high"
                    sizes="(max-width: 720px) 69vw, (max-width: 1000px) 40vw, (max-width: 1500px) 36vw, 552px"
                  />
                </div>
              </>
            )}
          </div>
          <div className="handside rightside">
            <div className="tag-float">
              <button className="sticker" {...sticker(2)}>
                <BrainCircuit aria-hidden="true" />
                AI Developer
              </button>
            </div>
            <button
              className="swap"
              onPointerEnter={sculpture ? undefined : warmSculpture}
              onFocus={sculpture ? undefined : warmSculpture}
              aria-pressed={sculpture}
              onClick={() => {
                toggle(!sculpture);
              }}
            >
              {sculpture ? <UserRound /> : <Box />}
              {sculpture ? "Show portrait" : "3D sculpture"}
            </button>
          </div>
        </div>
      </div>
      <div className="ribbon" aria-hidden="true">
        <div className="print">
          {[0, 1].map((n) => (
            <div key={n}>
              {technologies.map((t) => (
                <span key={t}>
                  {t}
                  <Burst />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
