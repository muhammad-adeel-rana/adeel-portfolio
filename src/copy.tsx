"use client";
import { useRef, useState } from "react";
export default function Copy({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLPreElement>(null);
  const [label, set] = useState("Copy");
  return (
    <div>
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(ref.current!.innerText);
            set("Copied");
          } catch {
            set("Select code to copy");
          }
        }}
      >
        {label}
      </button>
      <pre ref={ref}>{children}</pre>
    </div>
  );
}
