import {
  ACESFilmicToneMapping,
  Box3,
  DirectionalLight,
  Euler,
  Group,
  MathUtils,
  Mesh,
  type MeshStandardMaterial,
  type Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Scene,
  ShadowMaterial,
  Vector3,
  WebGLRenderer,
} from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { CAMERA, cameraDistance, type Floater, FLOATERS, type HeroFrame, type Placement, SLICE } from "./heroLayout";
import { createStudioEnvironment } from "./studio";

export interface BakeryScene {
  setFrame(frame: HeroFrame): void;
  /** 0 when the hero fills the screen, 1 when it has scrolled away. */
  setScroll(progress: number): void;
  /** Pointer position, -1 to 1 on both axes. */
  setPointer(x: number, y: number): void;
  /** Turn the cake stand by hand, in radians. */
  turn(delta: number): void;
  release(): void;
  play(): void;
  pause(): void;
  dispose(): void;
}

export interface BakerySceneOptions {
  /** Contents of bakery.glb. */
  model: ArrayBuffer;
  frame: HeroFrame;
  /** Seconds into the entrance to start from. Above 0 when a still of the cake is already on screen. */
  startAt: () => number;
  onFirstFrame: () => void;
  onTooSlow: () => void;
}

interface Piece {
  spec: Floater;
  holder: Group;
  from: Vector3;
  delay: number;
  phase: number;
}

const { clamp, lerp, damp, degToRad } = MathUtils;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 5);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eulerOf = (p: Placement) => new Euler(degToRad(p.rot[0]), degToRad(p.rot[1]), degToRad(p.rot[2]));

export async function createBakeryScene(canvas: HTMLCanvasElement, options: BakerySceneOptions): Promise<BakeryScene> {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.parseAsync(options.model, "");

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  // Phones sometimes reclaim the graphics context. Fall back to the still cake instead of an empty wall.
  canvas.addEventListener("webglcontextlost", options.onTooSlow, { once: true });

  const scene = new Scene();
  const environment = createStudioEnvironment(renderer);
  scene.environment = environment;
  scene.environmentIntensity = 0.62;

  /* ── Light: one low sun, the same direction as the product photographs ── */
  const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
  const sun = new DirectionalLight("#ffd3a0", 4.1);
  sun.position.set(-5.2, 5, 4.6);
  sun.target.position.set(-0.4, 0.3, 0);
  sun.castShadow = true;
  const shadowSize = options.frame.compact || isTouchDevice ? 1024 : 2048;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  sun.shadow.radius = 3.2;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.022;
  Object.assign(sun.shadow.camera, { left: -5.6, right: 5.4, top: 4.6, bottom: -4.6, near: 1, far: 18 });
  scene.add(sun, sun.target);

  /* ── The wall is plain CSS. This plane only catches shadows, so they also fall across the headline. ── */
  const wall = new Mesh(new PlaneGeometry(30, 18), new ShadowMaterial({ color: "#2f1206", opacity: 0.32 }));
  wall.position.z = -1.5;
  wall.receiveShadow = true;
  scene.add(wall);

  /* ── Assets ── */
  const node = (name: string): Object3D => {
    const found = gltf.scene.getObjectByName(name);
    if (!found) throw new Error(`Missing "${name}" in the bakery model`);
    return found;
  };
  gltf.scene.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    object.castShadow = true;
    object.receiveShadow = true;
    (object.material as MeshStandardMaterial).dithering = true;
  });

  const cake = node("Cake");
  const slice = node("Slice");
  const stand = node("StandGroup");
  const plinth = node("Plinth");
  plinth.castShadow = false;

  const turntable = new Group().add(cake, stand);
  const set = new Group().add(turntable, plinth);
  scene.add(set, slice);

  const sliceHome = { pos: slice.position.clone(), dir: slice.position.clone().setY(0).normalize() };

  /* ── Floating pieces ── */
  const pieces: Piece[] = [];
  const buildPieces = (list: Floater[]) => {
    pieces.splice(0).forEach((p) => p.holder.removeFromParent());
    list.forEach((spec, index) => {
      const body = node(spec.asset).clone();
      // floating pieces turn around their middle, resting ones stand on their base
      const box = new Box3().setFromObject(body);
      const pivot = box.getCenter(new Vector3());
      if (spec.rest) pivot.y = box.min.y;
      body.position.sub(pivot);
      const holder = new Group().add(body);
      holder.rotation.copy(eulerOf(spec));
      holder.scale.setScalar(spec.scale);
      scene.add(holder);
      const [x, y, z] = spec.pos;
      pieces.push({
        spec,
        holder,
        from: spec.rest ? new Vector3(x, y, z) : new Vector3(x * 0.9 + 0.3, y - 3.4, z + 0.8),
        delay: spec.rest ? 0 : 0.35 + index * 0.1,
        phase: index * 1.7,
      });
    });
  };

  /* ── Camera ── */
  const camera = new PerspectiveCamera(CAMERA.fov, 1, 0.5, 60);
  const target = new Vector3(0, CAMERA.targetY, 0);
  let frame = options.frame;
  let size = { w: 0, h: 0 };
  let maxRatio = Math.min(window.devicePixelRatio || 1, frame.compact ? 1.6 : 1.75);

  const applyFrame = (next: HeroFrame) => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    if (!pieces.length || next.compact !== frame.compact) buildPieces(FLOATERS[next.compact ? "compact" : "wide"]);
    frame = next;
    if (w !== size.w || h !== size.h || renderer.getPixelRatio() !== maxRatio) {
      size = { w, h };
      renderer.setPixelRatio(maxRatio);
      renderer.setSize(w, h, false);
    }
    camera.aspect = w / h;
    camera.setViewOffset(w, h, -(next.anchorX - 0.5) * w, -(next.anchorY - 0.5) * h, w, h);
    camera.updateProjectionMatrix();
  };
  applyFrame(frame);

  /* ── State ── */
  const pointer = { x: 0, y: 0 };
  const view = { x: 0, y: 0, scroll: 0 };
  let scrollTarget = 0;
  let spin = 0;
  let spinVelocity = 0;
  let held = false;
  let idleSince = 0;

  let time = options.startAt();
  let last = 0;
  let raf = 0;
  let playing = false;
  let first = true;
  let tick = 0;

  /* ── Quality control: lower the resolution first, give up only if that is not enough ── */
  let samples = 0;
  let sampleTime = 0;
  let slowStrikes = 0;
  let shadowInterval = options.frame.compact || isTouchDevice ? 3 : 2;
  const watchPerformance = (ms: number) => {
    if (time < 3.4 || ms > 400) return;
    samples++;
    sampleTime += ms;
    if (samples < 45) return;
    const average = sampleTime / samples;
    samples = 0;
    sampleTime = 0;
    if (average > 28 && maxRatio > 0.75) {
      maxRatio = Math.max(0.75, maxRatio - 0.35);
      shadowInterval = 4;
      applyFrame(frame);
    } else if (average > 140) {
      slowStrikes++;
      if (slowStrikes >= 2) options.onTooSlow();
    } else {
      slowStrikes = 0;
    }
  };

  const a = new Vector3();
  const b = new Vector3();
  const c = new Vector3();
  const qa = new Quaternion();
  const qb = new Quaternion();
  const up = new Vector3(0, 1, 0);

  const placeSlice = (spinNow: number, setY: number) => {
    const spec = SLICE[frame.compact ? "compact" : "wide"];
    const t = easeInOut(clamp((time - 1.35) / 1.9, 0, 1));
    qa.setFromAxisAngle(up, spinNow);
    a.copy(sliceHome.pos).applyQuaternion(qa);
    a.y += setY;
    b.copy(sliceHome.dir).applyQuaternion(qa).multiplyScalar(1.9).add(a);
    b.y += 0.5;
    c.set(...spec.pos);
    c.y += Math.sin(time * 0.52 + 0.6) * 0.06 * t + view.scroll * 1.6;
    // quadratic curve: out of the cake first, then up
    slice.position.set(
      lerp(lerp(a.x, b.x, t), lerp(b.x, c.x, t), t),
      lerp(lerp(a.y, b.y, t), lerp(b.y, c.y, t), t),
      lerp(lerp(a.z, b.z, t), lerp(b.z, c.z, t), t),
    );
    qb.setFromEuler(eulerOf(spec));
    slice.quaternion.slerpQuaternions(qa, qb, t);
    slice.rotateY(Math.sin(time * 0.4) * 0.09 * t);
    slice.scale.setScalar(lerp(1, spec.scale, t));
  };

  const render = (now: number) => {
    if (!playing) return;
    raf = requestAnimationFrame(render);
    const ms = last ? now - last : 16;
    last = now;
    const dt = Math.min(ms / 1000, 0.05);
    time += dt;
    tick++;
    watchPerformance(ms);

    view.x = damp(view.x, pointer.x, 2.6, dt);
    view.y = damp(view.y, pointer.y, 2.6, dt);
    view.scroll = damp(view.scroll, scrollTarget, 9, dt);

    if (!held) {
      spin += spinVelocity * dt;
      spinVelocity = damp(spinVelocity, 0, 2.4, dt);
      // after a pause the name plaque turns back to face the visitor
      if (now - idleSince > 2600) spin = damp(spin, Math.round(spin / (Math.PI * 2)) * Math.PI * 2, 1.5, dt);
    }

    const rise = easeOutQuint(clamp(time / 1.5, 0, 1));
    const settle = easeOutCubic(clamp(time / 2.5, 0, 1));
    const spinNow = lerp(-1.5, 0, settle) + spin + view.scroll * 0.85;
    set.position.y = lerp(-3.2, 0, rise);
    turntable.rotation.y = spinNow;
    placeSlice(spinNow, set.position.y);

    for (const { spec, holder, from, delay, phase } of pieces) {
      const [x, y, z] = spec.pos;
      if (spec.rest) {
        holder.position.set(x, y + set.position.y, z);
        continue;
      }
      const t = easeOutQuint(clamp((time - delay) / 1.7, 0, 1));
      const sway = time * (spec.speed ?? 0.5) + phase;
      holder.position.set(
        lerp(from.x, x, t),
        lerp(from.y, y, t) + Math.sin(sway) * (spec.bob ?? 0) + view.scroll * (spec.lift ?? 0),
        lerp(from.z, z, t),
      );
      holder.rotation.set(
        degToRad(spec.rot[0]) + (1 - t) * 1.6 + Math.sin(sway * 0.8) * 0.07,
        degToRad(spec.rot[1]) + Math.cos(sway * 0.6) * 0.1 + view.scroll * 0.7,
        degToRad(spec.rot[2]) + (1 - t) * 0.9 + Math.sin(sway * 0.5) * 0.05,
      );
    }

    const distance = cameraDistance(frame.viewHeight);
    const elevation = degToRad(CAMERA.elevation - view.y * 2.2 + view.scroll * 7);
    const azimuth = view.x * 0.075;
    camera.position.set(
      Math.sin(azimuth) * Math.cos(elevation) * distance,
      target.y + Math.sin(elevation) * distance,
      Math.cos(azimuth) * Math.cos(elevation) * distance,
    );
    camera.lookAt(target);

    if (tick % shadowInterval === 1) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    if (first) {
      first = false;
      options.onFirstFrame();
    }
  };

  return {
    setFrame: applyFrame,
    setScroll: (progress) => {
      scrollTarget = clamp(progress, 0, 1);
    },
    setPointer: (x, y) => {
      pointer.x = x;
      pointer.y = y;
    },
    turn: (delta) => {
      held = true;
      spin += delta;
      spinVelocity = clamp(delta * 60, -5, 5);
      idleSince = performance.now();
    },
    release: () => {
      held = false;
      idleSince = performance.now();
    },
    play: () => {
      if (playing) return;
      playing = true;
      last = 0;
      raf = requestAnimationFrame(render);
    },
    pause: () => {
      playing = false;
      cancelAnimationFrame(raf);
    },
    dispose: () => {
      playing = false;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", options.onTooSlow);
      gltf.scene.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        object.geometry.dispose();
        const material = object.material as MeshStandardMaterial;
        material.map?.dispose();
        material.normalMap?.dispose();
        material.dispose();
      });
      [cake, slice, stand, plinth].forEach((o) =>
        o.traverse((child) => {
          if (child instanceof Mesh) child.geometry.dispose();
        }),
      );
      wall.geometry.dispose();
      wall.material.dispose();
      environment.dispose();
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
