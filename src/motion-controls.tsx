"use client";

import { useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";

const changeEvent = "portfolio-motion-change";
const reduced = "(prefers-reduced-motion: reduce)";

function subscribe(callback: () => void) {
  const media = matchMedia(reduced);
  media.addEventListener("change", callback);
  window.addEventListener(changeEvent, callback);
  return () => {
    media.removeEventListener("change", callback);
    window.removeEventListener(changeEvent, callback);
  };
}

function stopped() {
  return (
    document.documentElement.hasAttribute("data-paused") ||
    matchMedia(reduced).matches
  );
}

export function useMotionStopped() {
  return useSyncExternalStore(subscribe, stopped, () => false);
}

export function MotionSwitch() {
  const paused = useMotionStopped();
  const label = paused ? "Resume site motion" : "Pause site motion";
  return (
    <button
      className="motion-switch"
      aria-label={label}
      title={label}
      onClick={() => {
        document.documentElement.toggleAttribute("data-paused");
        window.dispatchEvent(new Event(changeEvent));
      }}
    >
      {paused ? <Play size={17} /> : <Pause size={17} />}
    </button>
  );
}

// React ref cleanup covers project tiles removed by category filtering.
export function watchArtwork(node: Element | null) {
  if (!node) return;
  const observer = new IntersectionObserver(([entry]) => {
    node.classList.toggle("in-frame", entry.isIntersecting);
  });
  observer.observe(node);
  return () => {
    observer.disconnect();
    node.classList.remove("in-frame");
  };
}
