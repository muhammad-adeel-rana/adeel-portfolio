import { Canvas, useFrame } from "@react-three/fiber";
import { OrthographicCamera } from "@react-three/drei/core/OrthographicCamera";
import { useEffect, useLayoutEffect, useRef } from "react";
import * as T from "three";
const count = 216;
function point(t: number) {
  return new T.Vector3(
    Math.sin(t) + 2 * Math.sin(2 * t),
    Math.cos(t) - 2 * Math.cos(2 * t),
    -1.2 * Math.sin(3 * t),
  );
}
function Loop({ loaded }: { loaded: (ok: boolean) => void }) {
  const ref = useRef<T.InstancedMesh>(null),
    time = useRef(0);
  useLayoutEffect(() => {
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
      mesh.setColorAt(
        i,
        new T.Color("#e6eaf6").lerp(new T.Color("#3632e6"), blue),
      );
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor!.needsUpdate = true;
  }, []);
  useEffect(() => {
    loaded(true);
    return () => loaded(false);
  }, [loaded]);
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
      <sphereGeometry args={[0.74, 32, 12]} />
      <meshPhysicalMaterial metalness={0.19} roughness={0.34} clearcoat={0.5} />
    </instancedMesh>
  );
}
export default function Scene({
  active,
  loaded,
}: {
  active: boolean;
  loaded: (ok: boolean) => void;
}) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.6]}
      gl={{ alpha: true, antialias: true, toneMapping: T.NoToneMapping }}
      fallback={null}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", () => loaded(false));
        gl.domElement.addEventListener("webglcontextrestored", () =>
          loaded(true),
        );
      }}
    >
      <OrthographicCamera
        makeDefault
        manual
        left={-4}
        right={4}
        top={4}
        bottom={-4}
        position={[0, 0, 12]}
      />
      <hemisphereLight intensity={1.55} color="#ffffff" groundColor="#454673" />
      <directionalLight position={[-4, 6, 4]} intensity={2.4} />
      <directionalLight position={[4, 2, -4]} intensity={3} color="#accfff" />
      <Loop loaded={loaded} />
    </Canvas>
  );
}
