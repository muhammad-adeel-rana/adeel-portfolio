import { useMotionStopped } from "./motion-controls";
import { motion } from "motion/react";
import { useState, useRef, useEffect } from "react";
import { asksForResume, command, commands, answers } from "./answers";
import { ResumeButton, useResume } from "./resume";
export default function Panel({
  terminal,
  close,
}: {
  terminal: boolean;
  close: () => void;
}) {
  const stopped = useMotionStopped();
  const openResume = useResume();
  const [lines, set] = useState<string[]>([]),
    [text, write] = useState(""),
    [busy, wait] = useState(false);
  const history = useRef<string[]>([]),
    index = useRef(0),
    input = useRef<HTMLInputElement>(null),
    output = useRef<HTMLDivElement>(null);
  useEffect(() => {
    input.current?.focus();
    output.current?.scrollTo(0, output.current.scrollHeight);
  }, [lines]);
  async function submit(raw: string) {
    const q = raw.trim();
    if (!q || busy) return;
    write("");
    if (asksForResume(q)) {
      set([...lines, q, answers.resume]);
      openResume();
      return;
    }
    if (terminal) {
      history.current.push(q);
      index.current = history.current.length;
      if (q.toLowerCase() === "exit") return close();
      return set(q.toLowerCase() === "clear" ? [] : [...lines, q, command(q)]);
    }
    set([...lines, q]);
    wait(true);
    try {
      const r = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          history: lines.slice(-4).map((s) => s.slice(0, 500)),
        }),
      });
      if (!r.ok) throw Error();
      set([...lines, q, (await r.json()).answer]);
    } catch {
      set([...lines, q, "Unable to answer right now. Please try again later."]);
    } finally {
      wait(false);
    }
  }
  return (
    <motion.div
      initial={stopped ? false : { y: 8 }}
      animate={{ y: 0 }}
      className={terminal ? "console" : "chat"}
    >
      <div className="output" ref={output} role="log">
        {terminal ? (
          "Type help to see commands."
        ) : (
          <>
            Ask about my work. Messages may go to an AI provider. Avoid personal
            details.
            <div>
              {["Skills", "Projects", "Résumé", "Contact"].map((s) => (
                <button key={s} disabled={busy} onClick={() => submit(s)}>
                  {s}
                </button>
              ))}
            </div>
          </>
        )}
        {lines.map((line, i) => (
          <div key={i} className={i % 2 ? "reply" : "query"}>
            {i % 2 === 0 ? "› " : ""}
            {i % 2 && line === answers.resume ? (
              <ResumeButton>Request résumé ↗</ResumeButton>
            ) : i % 2 && [answers.github, answers.linkedin].includes(line) ? (
              <a href={line} target="_blank" rel="noopener">
                {line} ↗
              </a>
            ) : (
              line
            )}
          </div>
        ))}
        {busy && "Thinking…"}
      </div>
      <form
        className="flex"
        onSubmit={(e) => {
          e.preventDefault();
          submit(text);
        }}
      >
        <input
          aria-label={terminal ? "Command" : "Question"}
          placeholder={terminal ? "$ enter command" : "Ask a question"}
          ref={input}
          maxLength={500}
          value={text}
          onChange={(e) => write(e.target.value)}
          onKeyDown={(e) => {
            if (!terminal) return;
            if (e.key === "Tab" && text) {
              const matches = commands.filter((x) =>
                x.startsWith(text.toLowerCase()),
              );
              if (matches.length === 1 && matches[0] !== text) {
                e.preventDefault();
                write(matches[0]);
              }
            }
            if (["ArrowUp", "ArrowDown"].includes(e.key)) {
              e.preventDefault();
              index.current = Math.min(
                history.current.length,
                Math.max(0, index.current + (e.key === "ArrowUp" ? -1 : 1)),
              );
              write(history.current[index.current] || "");
            }
          }}
        />
        <button disabled={busy}>{terminal ? "Run" : "Send"}</button>
      </form>
    </motion.div>
  );
}
