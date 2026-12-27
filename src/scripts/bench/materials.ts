/** Every colour of the 3D bench: the materials, the lights and the two drawn textures. */
import { CanvasTexture, Color, MeshStandardMaterial, type MeshStandardMaterialParameters, SRGBColorSpace } from 'three';

export const COLOURS = {
  workbench: new Color('#1d2023'),
  lampLight: '#ff4438',
  keyLight: '#ffe9cf',
  rimLight: '#7cc6e2',
  redLed: '#f5160c',
  /** The sound sensor's row, from quiet to loud. */
  levelLeds: ['#38b6ff', '#38b6ff', '#38e07b', '#38e07b', '#ffd23b', '#ff8a2b', '#ff3b30'],
  buzzerRing: '#6eb9d4',
  radioRing: '#8ff0b5',
  diceGlow: '#ff2d20',
  spark: '#ffe08a',
} as const;

const standard = (color: string, roughness = 0.6, metalness = 0, more: MeshStandardMaterialParameters = {}) =>
  new MeshStandardMaterial({ color, roughness, metalness, ...more });

export const MATERIALS = {
  white: standard('#e9e7e1', 0.7),
  black: standard('#17191c', 0.55),
  silver: standard('#c9ced3', 0.28, 0.9),
  gold: standard('#d8ac4a', 0.3, 0.9),
  green: standard('#1c7a48'),
  red: standard('#b3272d'),
  blue: standard('#1a5f94'),
  bench: standard('#33373d', 0.88),
  channel: standard('#c9c6bd', 0.9),
  hole: standard('#35373a', 1),
  redRail: standard('#c2353b', 0.8),
  blueRail: standard('#2c62a8', 0.8),
  powerLed: standard('#0c3', 0.4, 0, { emissive: '#1bff62', emissiveIntensity: 2.4 }),
  resistor: standard('#d9bd8b'),
  bandOrange: standard('#e07b1f'),
  bandBrown: standard('#6b3d1c'),
  bandGold: standard('#c9a13b'),
  diceBody: standard('#24272b', 0.5),
  buzzerLip: standard('#2b2e33', 0.4),
  buzzerHole: standard('#050505', 1),
  trimmer: standard('#2467b3', 0.5),
  wireOrange: standard('#f07a1c', 0.42),
  wireBlue: standard('#1f3f9c', 0.42),
  wireYellow: standard('#e6b422', 0.42),
  wireRed: standard('#c8302f', 0.42),
  wireGreen: standard('#2f9e57', 0.42),
};

/** An unlit segment of the dice's display, one per segment so that each lights alone. */
export const segmentMaterial = () => standard('#4a4d52', 0.5, 0, { emissive: COLOURS.diceGlow, emissiveIntensity: 0 });

function drawn(width: number, height: number, draw: (context: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d')!);
  return new CanvasTexture(canvas);
}

/** A soft round light, tinted by the sprite that shows it. */
export const glowTexture = () =>
  drawn(128, 128, (context) => {
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.2, 'rgba(255,255,255,.45)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
  });

/** The face of the Arduino that carries `boardTexture`. */
export const boardTopMaterial = () => standard('#fff', 0.5, 0, { map: boardTexture() });

/** The top of the Arduino: traces and printed words, in the site's font, which must have loaded. */
function boardTexture() {
  const texture = drawn(1024, 786, (context) => {
    context.fillStyle = '#1a6a9c';
    context.fillRect(0, 0, 1024, 786);
    context.strokeStyle = '#2b80b4';
    context.lineWidth = 5;
    for (let i = 0; i < 22; i++) {
      const y = 110 + i * 26;
      context.beginPath();
      context.moveTo(240 + (i % 5) * 30, y);
      context.lineTo(520 + (i % 4) * 40, y);
      context.lineTo(600 + (i % 4) * 40, y + 40);
      context.lineTo(960, y + 40);
      context.stroke();
    }
    context.fillStyle = '#eef6fa';
    context.font = '600 62px "Titillium Web", sans-serif';
    context.fillText('PrinceTronics', 440, 235);
    context.font = '400 28px "Titillium Web", sans-serif';
    context.fillText('DIGITAL', 640, 92);
    context.fillText('POWER', 420, 715);
    context.fillText('ANALOG IN', 720, 715);
  });
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
