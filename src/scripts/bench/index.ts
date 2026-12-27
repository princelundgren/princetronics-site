import { gsap } from 'gsap';
import {
  DirectionalLight,
  Fog,
  InstancedMesh,
  Mesh,
  NeutralToneMapping,
  type Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Raycaster,
  Scene,
  Sprite,
  SpotLight,
  type Texture,
  Vector2,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { PartId } from '../../lib/bench-parts';
import { createActions, type Trigger } from './actions';
import { createCameraRig } from './camera';
import { COLOURS } from './materials';
import { buildWorkbench, TOP } from './parts';

export type { Trigger };

export interface Bench {
  /** Makes a claimed part do its thing. */
  run(part: PartId, trigger: Trigger): void;
  /** Leans the camera towards a part and back, from the opening view. */
  leanTo(part: PartId): void;
  /** Ties the camera to scrolling past `stops`, in order; does nothing with reduced motion. */
  startTour(stops: HTMLElement[]): void;
  /** Stops drawing, removes every listener and frees the renderer. */
  dispose(): void;
}

export interface BenchOptions {
  /** The parts that react to the pointer and to `run`. */
  claimed: PartId[];
  reduced: boolean;
  onLog(text: string): void;
  /** The result of a press by the visitor. */
  onResult(text: string): void;
  /** The audio context, running: called only during a press. */
  audio(): AudioContext;
  /** A claimed part was clicked on the bench. */
  onPick(part: PartId): void;
  /** Which claimed part the mouse is over, for a pointer cursor and a label. */
  onHover(part: PartId | null, event?: PointerEvent): void;
  onLost(): void;
}

/** How long drawing goes on after the last change. */
const SETTLE_MS = 2600;

/**
 * Draws the workbench on `canvas` and starts its intro. The pointer is followed over the surrounding
 * `[data-workbench]`, which the words above the canvas are in. Throws where WebGL 2 is not available.
 */
export function createBench(canvas: HTMLCanvasElement, options: BenchOptions): Bench {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  try {
    return furnish(renderer, canvas, options);
  } catch (error) {
    renderer.dispose();
    throw error;
  }
}

function furnish(renderer: WebGLRenderer, canvas: HTMLCanvasElement, options: BenchOptions): Bench {
  const { claimed, reduced, onLog, onResult, audio, onPick, onHover, onLost } = options;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 0.8;

  const scene = new Scene();
  scene.background = COLOURS.workbench;
  scene.fog = new Fog(COLOURS.workbench, 62, 120);
  const generator = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = generator.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.38;
  room.dispose();
  generator.dispose();

  const keyLight = new SpotLight(COLOURS.keyLight, 1500, 60, 0.62, 0.8, 2);
  keyLight.position.set(-7, 22, 9);
  keyLight.target.position.set(1, 0, -1);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.03;
  keyLight.shadow.radius = 4;
  const rimLight = new DirectionalLight(COLOURS.rimLight, 1.1);
  rimLight.position.set(10, 8, -14);
  scene.add(keyLight, keyLight.target, rimLight);

  const workbench = buildWorkbench(scene);
  const camera = new PerspectiveCamera(30, 1, 0.1, 120);

  let isVisible = true;
  let stillUntil = 0;
  const invalidate = () => {
    stillUntil = Math.max(stillUntil, performance.now() + SETTLE_MS);
  };
  const rig = createCameraRig(camera, reduced, invalidate);
  const actions = createActions(workbench, { claimed, reduced, onLog, onResult, audio, invalidate });

  let isResized = false;
  const resize = () => {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(clientWidth, clientHeight, false);
    rig.resize(clientWidth, clientHeight);
    invalidate();
  };
  const draw = () => {
    if (!isVisible || performance.now() >= stillUntil) return;
    if (isResized) {
      isResized = false;
      resize();
    }
    rig.apply();
    renderer.render(scene, camera);
  };

  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const targets = claimed.map((part) => workbench.parts[part]);
  let hovered: PartId | null = null;
  // Rings are hit even while unseen.
  const hitAmong = (groups: Object3D[]) =>
    raycaster
      .intersectObjects(groups, true)
      .find(({ object }) => object instanceof Mesh && object.geometry.type !== 'RingGeometry')?.object;
  // The hover lift can move a part out from under a still pointer.
  const hitAtRest = (part: PartId) => {
    const group = workbench.parts[part];
    const lifted = group.position.y;
    group.position.y = TOP;
    group.updateMatrixWorld();
    const hit = hitAmong([group]);
    group.position.y = lifted;
    group.updateMatrixWorld();
    return hit;
  };
  const partAt = (event: MouseEvent): PartId | null => {
    // The words over the canvas, and the space between them, take their own clicks.
    if ((event.target as Element).closest('a, button, .hello, .note')) return null;
    const { left, top, width, height } = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - left) / width) * 2 - 1, -((event.clientY - top) / height) * 2 + 1);
    // A ray from outside the canvas would still hit what is beside the view.
    if (Math.abs(pointer.x) > 1 || Math.abs(pointer.y) > 1) return null;
    raycaster.setFromCamera(pointer, camera);
    let hit: Object3D | null | undefined = hitAmong(targets) ?? (hovered ? hitAtRest(hovered) : undefined);
    while (hit && !hit.userData.part) hit = hit.parent;
    return (hit?.userData.part as PartId | undefined) ?? null;
  };

  const lift = (part: PartId, y: number, ease: string) =>
    gsap.to(workbench.parts[part].position, { y, duration: 0.3, ease, overwrite: true, onUpdate: invalidate });
  const move = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    invalidate();
    rig.drift(event.clientX, event.clientY);
    const part = partAt(event);
    if (part !== hovered && !reduced) {
      if (hovered) lift(hovered, TOP, 'power2.out');
      if (part) lift(part, TOP + 0.28, 'back.out(2.5)');
    }
    hovered = part;
    onHover(part, event);
  };
  const clearHover = () => {
    if (!hovered) return;
    if (!reduced) lift(hovered, TOP, 'power2.out');
    hovered = null;
    onHover(null);
  };
  const click = (event: MouseEvent) => {
    const part = partAt(event);
    if (!part) return;
    actions.run(part, 'press');
    rig.leanTo(part);
    onPick(part);
  };
  const lost = () => onLost();

  const area = canvas.closest<HTMLElement>('[data-workbench]') ?? canvas;
  area.addEventListener('pointermove', move, { passive: true });
  area.addEventListener('pointerleave', clearHover);
  window.addEventListener('scroll', clearHover, { passive: true });
  area.addEventListener('click', click);
  canvas.addEventListener('webglcontextlost', lost);
  const onScreen = new IntersectionObserver((entries) => {
    isVisible = entries.at(-1)!.isIntersecting;
    invalidate();
  });
  onScreen.observe(canvas);
  const sized = new ResizeObserver(() => {
    isResized = true;
    invalidate();
  });
  sized.observe(canvas);
  resize();
  gsap.ticker.add(draw);
  actions.intro(camera, keyLight);

  return {
    run: actions.run,
    leanTo(part) {
      if (claimed.includes(part)) rig.leanTo(part);
    },
    startTour(stops) {
      rig.startTour(stops, (part) => actions.run(part, 'auto'));
    },
    dispose() {
      gsap.ticker.remove(draw);
      area.removeEventListener('pointermove', move);
      area.removeEventListener('pointerleave', clearHover);
      window.removeEventListener('scroll', clearHover);
      area.removeEventListener('click', click);
      canvas.removeEventListener('webglcontextlost', lost);
      onScreen.disconnect();
      sized.disconnect();
      rig.dispose();
      actions.silence();
      scene.traverse((object) => {
        if (!(object instanceof Mesh || object instanceof Sprite)) return;
        // Its instance buffer is not the geometry's.
        if (object instanceof InstancedMesh) object.dispose();
        object.geometry.dispose();
        for (const material of [object.material].flat()) {
          (material as { map?: Texture | null }).map?.dispose();
          material.dispose();
        }
      });
      environment.dispose();
      keyLight.dispose();
      // The canvas keeps its context: a renderer built on it next must not inherit this one's upload flags.
      renderer.resetState();
      renderer.dispose();
    },
  };
}
