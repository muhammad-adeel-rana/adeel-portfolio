"use client";
import { MotionSwitch } from "./motion-controls";
import { Burst } from "./marks";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, useEffect } from "react";
import {
  Menu,
  X,
  ArrowUpRight,
  Mail,
  Terminal,
  MessageCircle,
} from "lucide-react";
import dynamic from "next/dynamic";
import { resumeRequest } from "./data";
const Panel = dynamic(() => import("./panel"), {
  loading: () => <p>Opening…</p>,
});
const links = ["About", "Experience", "Projects", "Skills", "Blog", "Contact"];
export function Header() {
  const pathname = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const [active, set] = useState("");
  useEffect(() => {
    function scroll() {
      const current = Array.from(
        document.querySelectorAll("main section"),
      ).find((section) => {
        const { top, bottom } = section.getBoundingClientRect();
        return top < innerHeight * 0.4 && bottom > innerHeight * 0.4;
      });
      set(current?.id || pathname.split("/")[1] || "");
      document.documentElement.style.setProperty(
        "--progress",
        String(
          scrollY /
            Math.max(1, document.documentElement.scrollHeight - innerHeight),
        ),
      );
    }
    scroll();
    addEventListener("scroll", scroll);
    return () => removeEventListener("scroll", scroll);
  }, [pathname]);
  const navigation = (
    <nav>
      {links.map((x) => (
        <Link
          key={x}
          aria-current={
            active.toLowerCase() === x.toLowerCase() ? "location" : undefined
          }
          onClick={() => menu.current?.close()}
          href={"/#" + x.toLowerCase()}
        >
          {x}
        </Link>
      ))}
    </nav>
  );
  return (
    <header>
      <div className="wrap bar">
        <Link className="brand" href="/">
          <Burst /> Adeel.
        </Link>
        {navigation}
        <div className="quick">
          <a
            className="resume"
            href={resumeRequest}
            aria-label="Request résumé by email"
            title="Request résumé by email"
          >
            Résumé <Mail size={16} />
          </a>
          <Link
            className="btn dark"
            href="/#contact"
            aria-current={active === "contact" ? "location" : undefined}
          >
            Get in touch <ArrowUpRight size={18} />
          </Link>
        </div>
        <button
          className="menu"
          aria-label="Open menu"
          onClick={() => menu.current?.showModal()}
        >
          <Menu />
        </button>
      </div>
      <dialog ref={menu} className="mobile" aria-label="Navigation">
        <button aria-label="Close menu" onClick={() => menu.current?.close()}>
          <X />
        </button>
        {navigation}
        <a
          href={resumeRequest}
          className="resume"
          onClick={() => menu.current?.close()}
        >
          Request résumé <Mail size={16} />
        </a>
      </dialog>
    </header>
  );
}
export function Tools() {
  const ref = useRef<HTMLDialogElement>(null);
  const [tool, set] = useState("");
  function open(name: string) {
    set(name);
    ref.current?.showModal();
  }
  return (
    <>
      <div className="dock">
        <MotionSwitch />
        <button
          aria-label="Developer terminal"
          onClick={() => open("Terminal")}
        >
          <Terminal size={19} />
        </button>
        <button onClick={() => open("Ask about Adeel")}>
          <MessageCircle size={18} /> Ask AI
        </button>
      </div>
      <dialog aria-label={tool || "Tools"} ref={ref} onClose={() => set("")}>
        {tool && (
          <div>
            <div className="flex items-center justify-between p-4">
              <strong>{tool}</strong>
              <button aria-label="Close" onClick={() => ref.current?.close()}>
                <X />
              </button>
            </div>
            <Panel
              terminal={tool === "Terminal"}
              close={() => ref.current?.close()}
            />
          </div>
        )}
      </dialog>
    </>
  );
}
