import {
  AdditiveBlending,
  BoxGeometry,
  type BufferGeometry,
  CapsuleGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  DoubleSide,
  Group,
  InstancedMesh,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  type Object3D,
  PlaneGeometry,
  PointLight,
  RingGeometry,
  type Scene,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { PartId } from '../../lib/bench-parts';
import { boardTopMaterial, COLOURS, glowTexture, MATERIALS as M, segmentMaterial } from './materials';

/** The spacing of breadboard holes and pins. */
const PITCH = 0.254;
/** The height of the breadboard's top, where the parts stand. */
export const TOP = 0.95;

const SEGMENTS = {
  a: [0, -0.92, 'flat'],
  b: [0.45, -0.47, 'upright'],
  c: [0.45, 0.47, 'upright'],
  d: [0, 0.92, 'flat'],
  e: [-0.45, 0.47, 'upright'],
  f: [-0.45, -0.47, 'upright'],
  g: [0, 0, 'flat'],
} as const;

export type SegmentName = keyof typeof SEGMENTS;

/** An LED with its glow. `level` runs from 0, off, to 1; tween it and call `set` to show it. */
export interface Led {
  level: number;
  set(level: number): void;
}

export interface Wire {
  mesh: Mesh<TubeGeometry>;
  curve: CatmullRomCurve3;
  /** The plug at the part's end. */
  plug: Mesh;
  indexCount: number;
}

function add(parent: Object3D, geometry: BufferGeometry, material: Material | Material[], x = 0, y = 0, z = 0) {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/** For what lies flat on a surface, where a shadow of its own would only flicker. */
function addFlat(...args: Parameters<typeof add>) {
  add(...args).castShadow = false;
}

const box = (width: number, height: number, depth: number, radius = 0.06) =>
  new RoundedBoxGeometry(width, height, depth, 3, Math.min(radius, width / 2, height / 2, depth / 2));
const cylinder = (radius: number, height: number, segments = 32) =>
  new CylinderGeometry(radius, radius, height, segments);
const point = (x: number, y: number, z: number) => new Vector3(x, y, z);

/** Builds the bench, the breadboard, the Arduino, the five parts and their wires into `scene`. */
export function buildWorkbench(scene: Scene) {
  const glow = glowTexture();
  const halo = (color: string, size: number) => {
    const sprite = new Sprite(
      new SpriteMaterial({
        map: glow,
        color,
        blending: AdditiveBlending,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        depthTest: false,
      }),
    );
    sprite.scale.setScalar(size);
    return sprite;
  };

  const bench = new Mesh(new PlaneGeometry(160, 160), M.bench);
  bench.rotation.x = -Math.PI / 2;
  bench.receiveShadow = true;
  scene.add(bench);

  const breadboard = new Group();
  breadboard.position.set(1.5, 0, 1);
  scene.add(breadboard);
  add(breadboard, box(16.6, 0.9, 5.6, 0.12), M.white, 0, 0.48, 0);
  addFlat(breadboard, new BoxGeometry(16, 0.02, 0.24), M.channel, 0, 0.925, 0);
  const rows = [-2.45, -2.2, 2.2, 2.45];
  for (let i = 0; i < 5; i++) rows.push(-0.4 - i * PITCH, 0.4 + i * PITCH);
  const holes = new InstancedMesh(new BoxGeometry(0.1, 0.02, 0.1), M.hole, rows.length * 62);
  const matrix = new Matrix4();
  let hole = 0;
  for (const z of rows) {
    for (let column = 0; column < 62; column++) {
      holes.setMatrixAt(hole++, matrix.makeTranslation(-7.75 + column * PITCH, 0.928, z));
    }
  }
  breadboard.add(holes);
  for (const [z, material] of [
    [-2.65, M.redRail],
    [-2.02, M.blueRail],
    [2.02, M.redRail],
    [2.65, M.blueRail],
  ] as const) {
    addFlat(breadboard, new BoxGeometry(15.8, 0.012, 0.035), material, 0, 0.932, z);
  }

  const arduino = new Group();
  arduino.position.set(-2.4, 0.3, -5.6);
  scene.add(arduino);
  const top = boardTopMaterial();
  add(arduino, new BoxGeometry(7, 0.16, 5.4), [M.blue, M.blue, top, M.blue, M.blue, M.blue]);
  add(arduino, box(1.7, 1.1, 1.25, 0.04), M.silver, -3.1, 0.62, -1.3);
  add(arduino, box(1.5, 1.05, 0.95), M.black, -3, 0.6, 1.85);
  add(arduino, box(3.5, 0.4, 0.95, 0.04), M.black, 1.2, 0.32, 0.85);
  add(arduino, box(0.6, 0.16, 0.6, 0.03), M.silver, -1.4, 0.16, 1.2);
  const pins = new InstancedMesh(new BoxGeometry(0.05, 0.2, 0.2), M.silver, 28);
  let pin = 0;
  for (let i = 0; i < 14; i++) {
    for (const side of [-1, 1]) {
      pins.setMatrixAt(pin++, matrix.makeTranslation(-0.42 + i * PITCH, 0.16, 0.85 + side * 0.52));
    }
  }
  pins.castShadow = pins.receiveShadow = true;
  arduino.add(pins);
  const headers = [
    [-0.1, -2.45, 2.6],
    [2.3, -2.45, 2.1],
    [0.3, 2.45, 2.1],
    [2.6, 2.45, 1.6],
  ] as const;
  const sockets = new InstancedMesh(
    new BoxGeometry(0.11, 0.01, 0.11),
    M.gold,
    headers.reduce((sum, [, , width]) => sum + Math.floor(width / PITCH), 0),
  );
  sockets.receiveShadow = true;
  let socket = 0;
  for (const [x, z, width] of headers) {
    add(arduino, box(width, 0.85, 0.28, 0.03), M.black, x, 0.5, z);
    for (let i = 0; i < Math.floor(width / PITCH); i++) {
      sockets.setMatrixAt(socket++, matrix.makeTranslation(x - width / 2 + 0.13 + i * PITCH, 0.93, z));
    }
  }
  arduino.add(sockets);
  add(arduino, box(0.16, 0.1, 0.1, 0.02), M.powerLed, 2.9, 0.14, 0.1);
  const lead = new CatmullRomCurve3([
    point(-6.4, 0.85, -6.9),
    point(-9, 0.85, -7.2),
    point(-13, 0.3, -9),
    point(-22, 0.25, -11),
  ]);
  add(scene, new TubeGeometry(lead, 40, 0.24, 12), M.black);
  add(scene, box(1.6, 0.7, 0.85, 0.1), M.black, -6.9, 0.92, -6.9);

  const part = (id: PartId, x: number, z: number) => {
    const group = new Group();
    group.position.set(x, TOP, z);
    group.userData.part = id;
    scene.add(group);
    return group;
  };
  const led = (parent: Group, color: string, x: number, z: number, radius: number): Led => {
    const material = new MeshPhysicalMaterial({
      color,
      roughness: 0.18,
      transparent: true,
      opacity: 0.88,
      emissive: color,
      emissiveIntensity: 0.06,
      clearcoat: 1,
    });
    const group = new Group();
    group.position.set(x, 0, z);
    parent.add(group);
    for (const side of [-1, 1]) add(group, cylinder(0.025, 0.7, 8), M.silver, (side * PITCH) / 2, 0.3, 0);
    add(group, cylinder(radius * 1.16, 0.08), material, 0, 0.62, 0);
    add(group, cylinder(radius, 0.5), material, 0, 0.88, 0);
    add(group, new SphereGeometry(radius, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), material, 0, 1.13, 0);
    const light = halo(color, radius * 11);
    light.position.y = 1.05;
    group.add(light);
    return {
      level: 0,
      set(level) {
        material.emissiveIntensity = 0.06 + level * 0.85;
        light.material.opacity = level * 0.38;
      },
    };
  };

  const ledGroup = part('led', -4.9, 1.75);
  const redLed = led(ledGroup, COLOURS.redLed, 0, 0, 0.34);
  const lamp = new PointLight(COLOURS.lampLight, 0, 9, 2);
  lamp.position.y = 1.5;
  ledGroup.add(lamp);
  const resistor = new Group();
  resistor.position.set(1.05, 0.2, 0.05);
  resistor.rotation.z = Math.PI / 2;
  ledGroup.add(resistor);
  add(resistor, new CapsuleGeometry(0.13, 0.5, 6, 16), M.resistor);
  add(resistor, cylinder(0.025, 1.4, 8), M.silver);
  for (const [material, y] of [
    [M.bandOrange, -0.2],
    [M.bandOrange, -0.05],
    [M.bandBrown, 0.1],
    [M.bandGold, 0.24],
  ] as const) {
    add(resistor, cylinder(0.137, 0.06), material, 0, y);
  }

  const dice = part('dice', -1.5, 1);
  add(dice, box(1.9, 0.8, 2.7, 0.05), M.diceBody, 0, 0.42, 0);
  const segments = Object.fromEntries(
    Object.entries(SEGMENTS).map(([name, [x, z, lie]]) => {
      const flat = lie === 'flat';
      const shape = box(flat ? 0.66 : 0.17, 0.03, flat ? 0.17 : 0.7, 0.015);
      return [name, add(dice, shape, segmentMaterial(), x, 0.83, z) as Mesh<BufferGeometry, ReturnType<typeof segmentMaterial>>];
    }),
  ) as Record<SegmentName, Mesh<BufferGeometry, ReturnType<typeof segmentMaterial>>>;
  const diceGlow = halo(COLOURS.diceGlow, 4.2);
  diceGlow.position.y = 1.1;
  dice.add(diceGlow);

  const buzzer = part('buzzer', 1.75, 1);
  add(buzzer, cylinder(0.82, 0.95, 48), M.black, 0, 0.5, 0);
  add(buzzer, new TorusGeometry(0.74, 0.05, 10, 48), M.buzzerLip, 0, 0.97, 0).rotation.x = Math.PI / 2;
  add(buzzer, cylinder(0.17, 0.02), M.buzzerHole, 0, 0.985, 0);
  const ringShape = new RingGeometry(0.96, 1, 64);
  const rings = (parent: Group, color: string, y: number) =>
    Array.from({ length: 3 }, () => {
      const ring = new Mesh(
        ringShape,
        new MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0,
          side: DoubleSide,
          depthWrite: false,
          blending: AdditiveBlending,
        }),
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = y;
      parent.add(ring);
      return ring;
    });
  const buzzerRings = rings(buzzer, COLOURS.buzzerRing, 1.1);

  const sound = part('sound', 6.2, 2.25);
  const levelLeds = COLOURS.levelLeds.map((color, i) => led(sound, color, -2.2 + i * 0.74, 0, 0.23));
  const microphone = new Group();
  microphone.position.set(-3.6, -0.75, 3.5);
  microphone.rotation.y = -0.3;
  sound.add(microphone);
  add(microphone, box(1.5, 0.14, 3, 0.04), M.red);
  add(microphone, cylinder(0.46, 0.6), M.silver, 0, 0.36, 0.85);
  add(microphone, cylinder(0.38, 0.02), M.black, 0, 0.67, 0.85);
  add(microphone, box(0.55, 0.5, 0.55, 0.03), M.trimmer, 0.1, 0.3, -0.35);
  for (const [material, x] of [
    [M.wireBlue, -0.35],
    [M.wireRed, 0],
    [M.wireYellow, 0.35],
  ] as const) {
    const end = -2.7 + x * 1.4;
    const path = new CatmullRomCurve3([
      point(-3.2 + x, -0.6, 2.15),
      point(-3.15 + x, 0.1, 1.9),
      point(-2.9 + x, 1, 1.1),
      point(end, 0.7, 0.3),
      point(end, 0.1, 0.15),
    ]);
    add(sound, new TubeGeometry(path, 40, 0.07, 10), material);
    add(sound, box(0.2, 0.55, 0.2, 0.03), M.black, end, 0.15, 0.15);
  }

  const radio = part('radio', 5.9, -0.35);
  add(radio, box(4.3, 1.9, 0.14, 0.03), M.green, 0, 1.1, 0);
  for (let i = 0; i < 4; i++) add(radio, cylinder(0.03, 0.5, 8), M.gold, -0.4 + i * PITCH, 0.05, 0);
  for (let i = 0; i < 6; i++) {
    add(radio, new TorusGeometry(0.27, 0.035, 8, 28), M.gold, 1.15 + i * 0.085, 1.3, 0.26).rotation.y = Math.PI / 2;
  }
  add(radio, box(0.75, 0.5, 0.1, 0.02), M.black, -0.5, 1.25, 0.12);
  add(radio, box(0.55, 0.42, 0.3, 0.03), M.silver, -1.45, 1.35, 0.2);
  add(radio, box(0.4, 0.3, 0.12, 0.02), M.black, 0.4, 0.6, 0.12);
  const radioRings = rings(radio, COLOURS.radioRing, 1.3);

  // From the Arduino's headers (the front pair and the one at the back) to the parts.
  const front = -3.15;
  const back = -8.05;
  const wires: Wire[] = (
    [
      [M.wireOrange, point(-2.8, 1.35, front), point(-5.2, 1.1, 0.55), 3.4],
      [M.wireBlue, point(-2.3, 1.35, front), point(-3.3, 1.1, -0.4), 2.4],
      [M.wireYellow, point(-2, 1.35, front), point(-1.9, 1.1, -1), 3],
      [M.wireOrange, point(-1.7, 1.35, front), point(-0.9, 1.1, -1), 3.6],
      [M.wireBlue, point(-0.4, 1.35, front), point(1.4, 1.1, -0.65), 3],
      [M.wireRed, point(-0.1, 1.35, front), point(2.3, 1.1, -0.65), 4],
      [M.wireYellow, point(0.4, 1.35, front), point(5.4, 1.1, -0.95), 4.4],
      [M.wireBlue, point(0.2, 1.35, front), point(4.7, 1.1, -0.95), 3.3],
      [M.wireGreen, point(1, 1.35, back), point(8.6, 1.1, -1.2), 5.2],
    ] as const
  ).map(([material, from, to, height]) => {
    const curve = new CatmullRomCurve3([
      from,
      point(from.x, from.y + height * 0.55, from.z + 0.1),
      point((from.x + to.x) / 2, height, (from.z + to.z) / 2),
      point(to.x, to.y + height * 0.5, to.z - 0.1),
      to,
    ]);
    const mesh = new Mesh(new TubeGeometry(curve, 72, 0.1, 10), material);
    mesh.castShadow = true;
    scene.add(mesh);
    const [, plug] = [from, to].map((end) => add(scene, box(0.24, 0.75, 0.24, 0.04), M.black, end.x, end.y - 0.05, end.z));
    return { mesh, curve, plug: plug!, indexCount: mesh.geometry.index!.count };
  });
  const spark = halo(COLOURS.spark, 1.5);
  scene.add(spark);

  return {
    parts: { led: ledGroup, dice, buzzer, sound, radio } satisfies Record<PartId, Group>,
    redLed,
    lamp,
    levelLeds,
    segments,
    diceGlow,
    buzzerRings,
    radioRings,
    wires,
    spark,
  };
}

/** The wire in `wires` that carries each part's signal. */
export const SIGNAL_WIRE = { led: 0, dice: 2, buzzer: 4, radio: 6 } as const;

export type Workbench = ReturnType<typeof buildWorkbench>;
