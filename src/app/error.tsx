"use client";
export default function Failure({ reset }: { reset: () => void }) {
  return (
    <section className="wrap">
      <h1>Couldn’t load this page.</h1>
      <button onClick={reset}>Try again</button>
    </section>
  );
}
