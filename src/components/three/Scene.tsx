import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Environment, OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import {
  BackSide,
  CanvasTexture,
  Color,
  SRGBColorSpace,
  Vector3,
  type Group,
} from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { Board } from "./Board";
import type { GameMode, PieceState } from "../../hooks/useGame";
import type {
  LastMove,
  LegalMove,
  PlayerColor,
} from "../../engine/chessEngine";

interface SceneProps {
  pieces: PieceState[];
  capturedAnimating: PieceState[];
  turn: PlayerColor;
  lastMove: LastMove | null;
  checkSquare: number;
  mode: GameMode;
  playerSide: "white" | "black";
  getMoves: (from: number) => LegalMove[];
  onMove: (from: number, to: number) => boolean;
  interactive: boolean;
}

/** High sun for the key light, so the pieces get a clear shadow. */
const SUN_LIGHT = new Vector3(0.42, 0.84, 0.34).normalize();
const LOOK_AT = new Vector3(0, 0.15, 0);
const WHITE_CAM = new Vector3(0.4, 7.8, 11.4);
const BLACK_CAM = new Vector3(0.4, 7.8, -11.4);
const CAMERA_SWING_SECONDS = 1.05;

function camFor(side: "white" | "black") {
  return side === "black" ? BLACK_CAM : WHITE_CAM;
}

function CameraRig({
  viewSide,
  controlsRef,
  orbitOk,
}: {
  viewSide: "white" | "black";
  controlsRef: RefObject<OrbitControlsImpl | null>;
  orbitOk: boolean;
}) {
  const { camera } = useThree();
  const lastSide = useRef(viewSide);
  const animating = useRef(false);
  const progress = useRef(1);
  const fromPos = useRef(new Vector3());
  const toPos = useRef(new Vector3());

  useEffect(() => {
    if (lastSide.current === viewSide) return;
    lastSide.current = viewSide;
    fromPos.current.copy(camera.position);
    toPos.current.copy(camFor(viewSide));
    progress.current = 0;
    animating.current = true;
    if (controlsRef.current) controlsRef.current.enabled = false;
  }, [viewSide, camera, controlsRef]);

  useFrame((_, delta) => {
    if (!animating.current) return;

    progress.current = Math.min(1, progress.current + delta / CAMERA_SWING_SECONDS);
    const t = 1 - Math.pow(1 - progress.current, 3);

    const from = fromPos.current.clone().sub(LOOK_AT);
    const to = toPos.current.clone().sub(LOOK_AT);
    const fromAngle = Math.atan2(from.x, from.z);
    const toAngle = Math.atan2(to.x, to.z);
    let deltaAngle = toAngle - fromAngle;
    while (deltaAngle > Math.PI) deltaAngle -= Math.PI * 2;
    while (deltaAngle < -Math.PI) deltaAngle += Math.PI * 2;

    const angle = fromAngle + deltaAngle * t;
    const fromR = Math.hypot(from.x, from.z);
    const toR = Math.hypot(to.x, to.z);
    const radius = fromR + (toR - fromR) * t;
    const y = from.y + (to.y - from.y) * t;

    camera.position.set(
      LOOK_AT.x + Math.sin(angle) * radius,
      LOOK_AT.y + y,
      LOOK_AT.z + Math.cos(angle) * radius,
    );
    camera.lookAt(LOOK_AT);

    if (progress.current >= 1) {
      animating.current = false;
      camera.position.copy(toPos.current);
      camera.lookAt(LOOK_AT);
      const controls = controlsRef.current;
      if (controls) {
        controls.target.copy(LOOK_AT);
        controls.enabled = orbitOk;
        controls.update();
      }
    }
  });

  return null;
}

function makeCloudTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const g = canvas.getContext("2d");
  if (!g) return null;
  g.clearRect(0, 0, canvas.width, canvas.height);
  const puffs: [number, number, number][] = [
    [150, 150, 78],
    [230, 132, 96],
    [320, 156, 72],
    [190, 168, 64],
    [270, 176, 58],
    [360, 150, 52],
    [120, 160, 46],
  ];
  for (const [x, y, r] of puffs) {
    const grd = g.createRadialGradient(x, y - r * 0.15, r * 0.15, x, y, r);
    grd.addColorStop(0, "rgba(255,255,255,0.96)");
    grd.addColorStop(0.45, "rgba(255,255,255,0.55)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

interface CloudSpec {
  position: [number, number, number];
  scale: [number, number, number];
  opacity: number;
  tint: string;
}

const skyUniforms = {
  zenith: { value: new Color("#7ecbff") },
  horizon: { value: new Color("#ffe3bf") },
  below: { value: new Color("#0d4ec8") },
};

function CinemaSky() {
  return (
    <mesh scale={700} renderOrder={-1} frustumCulled={false}>
      <sphereGeometry args={[1, 48, 32]} />
      <shaderMaterial
        side={BackSide}
        depthWrite={false}
        toneMapped={false}
        uniforms={skyUniforms}
        vertexShader={`
          varying vec3 vDir;
          void main() {
            vec4 world = modelMatrix * vec4(position, 1.0);
            vDir = world.xyz;
            gl_Position = projectionMatrix * viewMatrix * world;
          }
        `}
        fragmentShader={`
          varying vec3 vDir;
          uniform vec3 zenith;
          uniform vec3 horizon;
          uniform vec3 below;
          void main() {
            vec3 dir = normalize(vDir);
            float h = dir.y;
            // This camera looks down, so the frame lives in h = -0.8..-0.2.
            float t = smoothstep(-0.86, -0.16, h);
            vec3 col = mix(below, zenith, t);
            col = mix(col, horizon, smoothstep(0.62, 1.0, t) * 0.72);
            vec3 glowDir = normalize(vec3(-0.04, -0.2, -1.0));
            float glow = pow(max(dot(dir, glowDir), 0.0), 5.0);
            col += vec3(1.0, 0.78, 0.46) * glow * 0.42;
            gl_FragColor = vec4(col, 1.0);
          }
        `}
      />
    </mesh>
  );
}

/** Far clouds framed in the sky above and beside the board. */
const HERO_CLOUDS: CloudSpec[] = [
  { position: [-42, -18, -72], scale: [26, 11, 1], opacity: 0.92, tint: "#ffffff" },
  { position: [-14, -8, -30], scale: [13, 5.5, 1], opacity: 0.84, tint: "#fff8f2" },
  { position: [-16, -20, -62], scale: [24, 10, 1], opacity: 0.9, tint: "#f4f8ff" },
  { position: [8, -16, -66], scale: [30, 12, 1], opacity: 0.94, tint: "#ffffff" },
  { position: [28, -22, -78], scale: [32, 13, 1], opacity: 0.88, tint: "#fff4e8" },
  { position: [36, -14, -64], scale: [22, 9, 1], opacity: 0.9, tint: "#ffffff" },
  { position: [-28, -12, -48], scale: [18, 8, 1], opacity: 0.8, tint: "#eaf3ff" },
];

function DistantClouds() {
  const drift = useRef<Group>(null);
  const texture = useMemo(() => makeCloudTexture(), []);

  useFrame(({ clock }) => {
    if (!drift.current) return;
    const t = clock.elapsedTime;
    drift.current.position.x = Math.sin(t * 0.045) * 1.6;
    drift.current.position.y = Math.sin(t * 0.07) * 0.35;
  });

  if (!texture) return null;

  return (
    <group ref={drift}>
      {HERO_CLOUDS.map((cloud, i) => (
        <sprite key={`hero-${i}`} position={cloud.position} scale={cloud.scale}>
          <spriteMaterial
            map={texture}
            color={cloud.tint}
            transparent
            opacity={cloud.opacity}
            depthWrite={false}
            fog
          />
        </sprite>
      ))}
    </group>
  );
}

export function Scene({
  pieces,
  capturedAnimating,
  turn,
  lastMove,
  checkSquare,
  mode,
  playerSide,
  getMoves,
  onMove,
  interactive,
}: SceneProps) {
  const [orbitOk, setOrbitOk] = useState(true);
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const viewSide = mode === "local" ? turn : playerSide;

  return (
    <>
      <color attach="background" args={["#3d86ea"]} />
      <fog attach="fog" args={["#4d93ee", 110, 240]} />

      <CameraRig viewSide={viewSide} controlsRef={controlsRef} orbitOk={orbitOk} />
      <OrbitControls
        ref={controlsRef}
        enabled={orbitOk}
        enablePan={false}
        minPolarAngle={0.28}
        maxPolarAngle={Math.PI / 2.08}
        minDistance={8}
        maxDistance={24}
        target={[0, 0.15, 0]}
      />

      <hemisphereLight args={["#c5ddff", "#f0c48a", 0.28]} />
      <ambientLight intensity={0.08} color="#fff6ea" />

      <directionalLight
        position={[SUN_LIGHT.x * 24, SUN_LIGHT.y * 24, SUN_LIGHT.z * 24]}
        intensity={3.6}
        color="#fff2d4"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.00045}
        shadow-normalBias={0.02}
        shadow-camera-near={1}
        shadow-camera-far={40}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
      />
      <directionalLight position={[-12, 6, -9]} intensity={0.32} color="#7eb6ff" />
      <directionalLight position={[-4, 8, -14]} intensity={0.85} color="#ffc98a" />
      <pointLight position={[0, -2.6, 0]} intensity={6} color="#8ec4ff" distance={12} decay={2} />

      <CinemaSky />
      <Environment preset="dawn" environmentIntensity={0.18} />
      <DistantClouds />

      <Board
        pieces={pieces}
        capturedAnimating={capturedAnimating}
        turn={turn}
        lastMove={lastMove}
        checkSquare={checkSquare}
        getMoves={getMoves}
        onMove={onMove}
        interactive={interactive}
        onInteractionChange={(v) => setOrbitOk(!v)}
      />
    </>
  );
}
