import { Bodies, Body, Composite, Engine, Sleeping } from "matter-js";

const step = 1000 / 60;
const clamp = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value));

export function mount(panel: HTMLElement) {
  const arena = panel.querySelector<HTMLElement>(".arena")!;
  const toss = panel.querySelector<HTMLButtonElement>(".toss")!;
  const buttons = Array.from(
    arena.querySelectorAll<HTMLButtonElement>(".chip"),
  );
  const engine = Engine.create({ enableSleeping: true });
  const events = new AbortController();
  const options = { signal: events.signal };
  const bodies: Body[] = [];
  let drag:
    | {
        pointer: number;
        body: Body;
        x: number;
        y: number;
        dx: number;
        dy: number;
        startX: number;
        startY: number;
        moved: boolean;
      }
    | undefined;
  let frame = 0,
    last = 0,
    elapsed = 0;
  let visible = false;
  let width = 0,
    height = 0;
  let ignoreClick = false;

  function wake() {
    if (!visible || document.hidden || frame) return;
    last = performance.now();
    frame = requestAnimationFrame(animate);
  }

  function paint() {
    bodies.forEach(({ position, angle }, index) => {
      // A half-turn is the same physical capsule. Keep its label readable.
      const rotation = angle - Math.round(angle / Math.PI) * Math.PI;
      buttons[index].style.transform =
        `translate3d(${position.x}px,${position.y}px,0) translate(-50%,-50%) rotate(${rotation}rad)`;
    });
  }

  function animate(now: number) {
    frame = 0;
    if (!visible || document.hidden) return;
    elapsed += clamp(now - last, 0, 3 * step);
    last = now;
    while (elapsed >= step) {
      if (drag) {
        const { body, x, y } = drag;
        Sleeping.set(body, false);
        Body.setVelocity(body, {
          x: clamp((x - body.position.x) * 0.38, -20, 20),
          y: clamp((y - body.position.y) * 0.38, -20, 20),
        });
        Body.setAngularVelocity(body, -Math.sin(body.angle * 2) * 0.05);
      }
      Engine.update(engine, step);
      elapsed -= step;
    }
    paint();
    if (drag || bodies.some((body) => !body.isSleeping))
      frame = requestAnimationFrame(animate);
  }

  function layout() {
    width = arena.clientWidth;
    height = arena.clientHeight;
    drag = undefined;
    Composite.clear(engine.world, false);
    Engine.clear(engine);
    const wall = { isStatic: true };
    Composite.add(engine.world, [
      Bodies.rectangle(width / 2, -80, width + 320, 160, wall),
      Bodies.rectangle(width / 2, height + 80, width + 320, 160, wall),
      Bodies.rectangle(-80, height / 2, 160, height, wall),
      Bodies.rectangle(width + 80, height / 2, 160, height, wall),
    ]);
    const maxWidth = Math.max(...buttons.map((el) => el.offsetWidth));
    const columns = Math.max(1, Math.floor(width / (maxWidth + 6)));
    const rows = Math.ceil(buttons.length / columns);
    bodies.length = 0;
    buttons.forEach((button, i) => {
      const w = button.offsetWidth,
        h = button.offsetHeight + 3;
      const row = Math.floor(i / columns);
      const count = Math.min(columns, buttons.length - row * columns);
      const x = (((i % columns) + 0.5) * width) / count;
      const y = (row + 0.5) * Math.min((height - 8) / rows, h + 14) + 4;
      const body = Bodies.rectangle(x, y, w, h, {
        chamfer: { radius: h * 0.42, quality: 4 },
        friction: 0.35,
        frictionAir: 0.013,
        restitution: 0.64,
        angle: (i % 2 ? 1 : -1) * 0.08,
      });
      Body.setVelocity(body, { x: (Math.random() - 0.5) * 5, y: row * 1.25 });
      Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.065);
      bodies.push(body);
    });
    Composite.add(engine.world, bodies);
    paint();
    wake();
  }

  function launch(body: Body) {
    Sleeping.set(body, false);
    Body.setVelocity(body, {
      x: (Math.random() - 0.5) * 13,
      y: -(12 + Math.random() * 7),
    });
    Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.28);
    wake();
  }
  buttons.forEach((button, index) => {
    button.disabled = false;
    button.addEventListener(
      "pointerdown",
      (event) => {
        if (event.button !== 0 || drag) return;
        const body = bodies[index];
        const area = arena.getBoundingClientRect();
        const { x, y } = body.position;
        ignoreClick = false;
        button.setPointerCapture(event.pointerId);
        drag = {
          pointer: event.pointerId,
          body,
          x,
          y,
          dx: x - (event.clientX - area.left),
          dy: y - (event.clientY - area.top),
          startX: event.clientX,
          startY: event.clientY,
          moved: false,
        };
        wake();
      },
      options,
    );
    button.addEventListener(
      "pointermove",
      (event) => {
        if (!drag || drag.pointer !== event.pointerId) return;
        const area = arena.getBoundingClientRect();
        drag.x = clamp(
          event.clientX - area.left + drag.dx,
          button.offsetWidth / 2,
          width - button.offsetWidth / 2,
        );
        drag.y = clamp(
          event.clientY - area.top + drag.dy,
          button.offsetHeight / 2,
          height - button.offsetHeight / 2,
        );
        if (
          Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) >
          5
        )
          drag.moved = true;
      },
      options,
    );
    function release(event: PointerEvent) {
      if (!drag || drag.pointer !== event.pointerId) return;
      ignoreClick = drag.moved;
      drag = undefined;
    }
    button.addEventListener("lostpointercapture", release, options);
    button.addEventListener("pointerup", release, options);
    button.addEventListener(
      "click",
      (event) => {
        if (!ignoreClick || event.detail === 0) launch(bodies[index]);
        ignoreClick = false;
      },
      options,
    );
  });
  toss.disabled = false;
  toss.addEventListener("click", () => bodies.forEach(launch), options);
  panel.setAttribute("data-live", "");
  layout();
  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      wake();
    },
    { threshold: 0.2 },
  );
  observer.observe(arena);
  const resize = new ResizeObserver(layout);
  resize.observe(arena);
  resize.observe(buttons[0]);
  document.addEventListener("visibilitychange", wake, options);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    resize.disconnect();
    events.abort();
    Composite.clear(engine.world, false);
    Engine.clear(engine);
    panel.removeAttribute("data-live");
    toss.disabled = true;
    buttons.forEach((button) => {
      button.disabled = true;
      button.style.removeProperty("transform");
    });
  };
}
