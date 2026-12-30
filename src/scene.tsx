import { createRoot, extend, useFrame } from "@react-three/fiber";
import { useLayoutEffect, useRef } from "react";
import * as T from "three";

// Register only the objects this scene uses so the rest of Three can be dropped.
extend({
  InstancedMesh: T.InstancedMesh,
  SphereGeometry: T.SphereGeometry,
  MeshPhysicalMaterial: T.MeshPhysicalMaterial,
  HemisphereLight: T.HemisphereLight,
  DirectionalLight: T.DirectionalLight,
});
const count = 216;
function point(t: number) {
  return new T.Vector3(
    Math.sin(t) + 2 * Math.sin(2 * t),
    Math.cos(t) - 2 * Math.cos(2 * t),
    -1.2 * Math.sin(3 * t),
  );
}
function Loop({ compact }: { compact: boolean }) {
  const ref = useRef<T.InstancedMesh>(null),
    time = useRef(0);
  useLayoutEffect(() => {
    const blueColor = new T.Color("#3632e6"),
      color = new T.Color();
    const mesh = ref.current!,
      obj = new T.Object3D();
    for (let i = 0; i < count; i++) {
      const t = (i / count) * Math.PI * 2;
      obj.position.copy(point(t));
      obj.lookAt(point(t + 0.001));
      obj.scale.set(1, 1, 0.115);
      obj.updateMatrix();
      mesh.setMatrixAt(i, obj.matrix);
      const blue = T.MathUtils.smoothstep(Math.sin(t * 2 + 0.6), -0.55, 0.6);
      mesh.setColorAt(i, color.set("#e6eaf6").lerp(blueColor, blue));
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor!.needsUpdate = true;
  }, []);
  useFrame(({ pointer, camera }, dt) => {
    const d = Math.min(dt, 0.05);
    time.current += d;
    const rot = ref.current!.rotation;
    rot.x = T.MathUtils.damp(rot.x, 0.22 + pointer.y * 0.32, 4, d);
    rot.y = T.MathUtils.damp(rot.y, 0.22 + pointer.x * 0.4, 4, d);
    rot.z = 0.21 + 0.14 * Math.sin(time.current * 0.45);
    camera.position.x = T.MathUtils.damp(
      camera.position.x,
      pointer.x * 0.09,
      3,
      d,
    );
  });
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, count]}
      rotation={[0.22, 0.22, 0.21]}
    >
      <sphereGeometry args={compact ? [0.74, 24, 10] : [0.74, 32, 12]} />
      <meshPhysicalMaterial metalness={0.19} roughness={0.34} clearcoat={0.5} />
    </instancedMesh>
  );
}

export function mountScene(
  canvas: HTMLCanvasElement,
  loaded: (ok: boolean) => void,
) {
  const root = createRoot(canvas);
  const compact = canvas.clientWidth < 320;
  let disposed = false;
  let active = false;
  let painted = false;
  let state: ReturnType<typeof root.render> | undefined;
  const resize = new ResizeObserver(() => {
    state?.getState().setSize(canvas.clientWidth, canvas.clientHeight);
  });
  function move(e: PointerEvent) {
    state
      ?.getState()
      .pointer.set(
        (2 * e.offsetX) / canvas.clientWidth - 1,
        1 - (2 * e.offsetY) / canvas.clientHeight,
      );
  }
  function lost() {
    painted = false;
    loaded(false);
  }
  function play(value: boolean) {
    active = value;
    state?.getState().setFrameloop(value ? "always" : "never");
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    resize.disconnect();
    canvas.removeEventListener("pointermove", move);
    canvas.removeEventListener("webglcontextlost", lost);
    root.unmount();
  }
  root
    .configure({
      gl: { alpha: true, antialias: true },
      flat: true,
      orthographic: true,
      camera: { left: -4, right: 4, top: 4, bottom: -4, position: [0, 0, 12] },
      size: {
        width: canvas.clientWidth,
        height: canvas.clientHeight,
        top: 0,
        left: 0,
      },
      dpr: [1, compact ? 1.35 : 1.6],
      frameloop: "never",
    })
    .then(() => {
      if (disposed) return;
      state = root.render(
        <>
          <hemisphereLight
            intensity={1.55}
            color="#ffffff"
            groundColor="#454673"
          />
          <directionalLight position={[-4, 6, 4]} intensity={2.4} />
          <directionalLight
            position={[4, 2, -4]}
            intensity={3}
            color="#accfff"
          />
          <Loop compact={compact} />
        </>,
      );
      state.getState().scene.onAfterRender = () => {
        if (
          !painted &&
          !disposed &&
          !state?.getState().gl.getContext().isContextLost()
        ) {
          painted = true;
          loaded(true);
        }
      };
      canvas.addEventListener("webglcontextlost", lost);
      canvas.addEventListener("pointermove", move);
      resize.observe(canvas);
      play(active);
    })
    .catch(() => {
      if (!disposed) loaded(false);
      dispose();
    });
  return { play, dispose };
}
