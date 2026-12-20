"use client";

import { useEffect, useRef } from "react";
import { Dices } from "lucide-react";
import { technologies } from "./data";
import { useMotionStopped } from "./motion-controls";

export default function SkillPlayground() {
  const root = useRef<HTMLDivElement>(null);
  const stopped = useMotionStopped();
  useEffect(() => {
    if (stopped) return;
    const panel = root.current!;
    let alive = true;
    let destroy = () => {};
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        // The printed list remains usable if the physics chunk is unavailable.
        import("./skill-physics")
          .then(({ mount }) => {
            if (alive) destroy = mount(panel);
          })
          .catch(() => {});
      },
      { rootMargin: "280px 0px" },
    );
    observer.observe(panel);
    return () => {
      alive = false;
      observer.disconnect();
      destroy();
    };
  }, [stopped]);
  return (
    <div className="playground" ref={root}>
      <div className="play-tools">
        <span className="play-hint">Drag or tap a skill</span>
        <button disabled className="toss">
          <Dices size={19} aria-hidden />
          Toss all
        </button>
      </div>
      <div className="arena">
        {technologies.map((name) => (
          <button type="button" disabled className="chip" key={name}>
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
