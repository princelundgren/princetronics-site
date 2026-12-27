import { gsap } from 'gsap';
import { type Mesh, type MeshBasicMaterial, type PerspectiveCamera, type SpotLight, Vector3 } from 'three';
import type { PartId } from '../../lib/bench-parts';
import { type Led, type SegmentName, SIGNAL_WIRE, TOP, type Workbench } from './parts';
import { createPressGuard } from './press-guard';

const NOTES = [523, 659, 784, 1047, 784, 988, 1175, 1568];
/** The segments that are lit for each number on the dice. */
const DIGITS: Record<number, string> = { 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc' };
const RADIO_CODE = 'Received 16738081 / 24bit Protocol: 1';
const SHAKING = 'Shaking...';
// With the spark on a wire, no point changes more than three times in a second.
const RINGS_AT = [0, 0.6, 1.2];
const DICE_CHANGES_AT = [0, 0.36, 0.72];
const DICE_STOPS_AT = 1.08;

/** What made a part run. Only a `press` makes sound; a `late-press` is one made before the bench had loaded. */
export type Trigger = 'auto' | 'press' | 'late-press';

export interface ActionOptions {
  claimed: PartId[];
  reduced: boolean;
  onLog(text: string): void;
  /** The result of a press by the visitor, never of the intro or the tour. */
  onResult(text: string): void;
  /** The audio context, running: called only during a `press`. */
  audio(): AudioContext;
  /** Call on every change, so that the bench is drawn. */
  invalidate(): void;
}

/**
 * What each part does. `run` reports to `onLog`, and also to `onResult` for a visitor's press. No light or ring
 * restarts while it runs; a press meanwhile still reports, and a new tune replaces the one playing. `intro` drops the
 * parts in and grows the wires; with reduced motion it only sets the state the intro ends in. `silence` stops the sound
 * and every running sequence.
 */
export function createActions(workbench: Workbench, options: ActionOptions) {
  const { claimed, reduced, onLog, onResult, audio, invalidate } = options;
  const { parts, redLed, lamp, levelLeds, segments, diceGlow, buzzerRings, radioRings, wires, spark } = workbench;
  const hasRun = new Set<PartId>();
  const claim = createPressGuard(() => gsap.globalTimeline.time());
  let isLit = false;
  let clapped = 0;
  let rowOwner: 'buzzer' | 'sound' | undefined;
  let rolled = 0;
  let isRolling = false;
  let isRollAsked = false;
  let tones: OscillatorNode[] = [];
  let opening: gsap.core.Timeline | undefined;
  let blink: gsap.core.Timeline | undefined;
  let roll: gsap.core.Timeline | undefined;
  let buzz: gsap.core.Timeline | undefined;
  let send: gsap.core.Timeline | undefined;
  let rowOff: gsap.core.Tween | undefined;
  let sparkTween: gsap.core.Tween | undefined;

  const drive = (led: Led, level: number, duration: number, more: gsap.TweenVars = {}) =>
    gsap.to(led, {
      level,
      duration,
      ease: 'power2.out',
      overwrite: true,
      onUpdate: () => {
        led.set(led.level);
        invalidate();
      },
      ...more,
    });

  const light = (level: number) => {
    redLed.set(level);
    lamp.intensity = level * 7;
  };

  const showDigit = (digit: number) => {
    for (const name of Object.keys(segments) as SegmentName[]) {
      segments[name].material.emissiveIntensity = DIGITS[digit]?.includes(name) ? 1.5 : 0;
    }
    diceGlow.material.opacity = digit ? 0.22 : 0;
  };

  const ripple = (rings: Mesh[], index: number, size: number, duration = 1) => {
    const ring = rings[index % rings.length]!;
    gsap.fromTo(ring.scale, { x: 0.3, y: 0.3 }, { x: size, y: size, duration, ease: 'power2.out', overwrite: true });
    gsap.fromTo(
      ring.material as MeshBasicMaterial,
      { opacity: 0.8 },
      { opacity: 0, duration, ease: 'power1.out', overwrite: true, onUpdate: invalidate },
    );
  };

  /** A ring that stays still for a moment: what shows a sound or a signal when nothing may move. */
  const holdRing = ([ring]: Mesh[], size: number) => {
    const material = ring!.material as MeshBasicMaterial;
    ring!.scale.set(size, size, 1);
    material.opacity = 0.8;
    gsap.killTweensOf(material);
    gsap.set(material, { opacity: 0, delay: 1.5, onComplete: invalidate });
  };

  const pulse = (wire: number) => {
    if (reduced || !claim('spark', 0.55)) return;
    const travel = { t: 0 };
    const at = new Vector3();
    sparkTween = gsap.to(travel, {
      t: 1,
      duration: 0.55,
      ease: 'none',
      onUpdate: () => {
        wires[wire]!.curve.getPoint(travel.t, at);
        spark.position.copy(at);
        spark.material.opacity = Math.sin(travel.t * Math.PI) * 0.95;
      },
    });
  };

  const beep = (context: AudioContext, frequency: number, at: number, length: number) => {
    const tone = context.createOscillator();
    const volume = context.createGain();
    tone.type = 'square';
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0.05, at);
    volume.gain.exponentialRampToValueAtTime(0.0008, at + length);
    tone.connect(volume).connect(context.destination);
    tone.start(at);
    tone.stop(at + length);
    return tone;
  };
  const stopTune = () => {
    for (const tone of tones) tone.stop();
    tones = [];
  };
  const playTune = () => {
    const context = audio();
    stopTune();
    const start = context.currentTime + 0.03;
    tones = NOTES.map((frequency, i) => beep(context, frequency, start + i * 0.14, 0.12));
  };

  /** Lights the first `count` LEDs of the row and lets them fade, unless the row is still lit. */
  const lightRow = (owner: 'buzzer' | 'sound', count: number, stagger: number, hold: number) => {
    if (!claim('row', 6 * stagger + 0.09 + hold + 0.7)) return false;
    rowOwner = owner;
    if (reduced) {
      const lit = levelLeds.slice(0, count);
      for (const led of lit) led.set(1);
      invalidate();
      rowOff?.kill();
      rowOff = gsap.delayedCall(hold + 0.7, () => {
        for (const led of lit) led.set(0);
        invalidate();
      });
      return true;
    }
    levelLeds.slice(0, count).forEach((led, i) =>
      drive(led, 1, 0.09, {
        delay: i * stagger,
        onComplete: () => void drive(led, 0, 0.7, { delay: hold }),
      }),
    );
    return true;
  };

  const clap = () => {
    const count = 4 + Math.floor(Math.random() * 4);
    if (lightRow('sound', count, reduced ? 0 : 0.06, 0.25)) clapped = count;
    else if (rowOwner !== 'sound') return 'Clap!';
    return `Clap! ${clapped} of 7 LEDs`;
  };

  const actions: Record<PartId, (trigger: Trigger) => string | undefined> = {
    led(trigger) {
      if (reduced) {
        if (claim('led', 0.5)) {
          isLit = !isLit;
          light(isLit ? 1 : 0);
        }
        return isLit ? 'pin 13 HIGH' : 'pin 13 LOW';
      }
      if (!claim('led', 4.4)) return trigger === 'auto' ? undefined : 'Blinking pin 13';
      pulse(SIGNAL_WIRE.led);
      light(0);
      const glow = { level: 0 };
      blink = gsap
        .timeline({
          repeat: 4,
          onUpdate: () => {
            light(glow.level);
            invalidate();
          },
        })
        .to(glow, { level: 0, duration: 0.08 })
        .to(glow, { level: 1, duration: 0.06 }, 0.4)
        .to(glow, { level: 1, duration: 0.4 });
      return 'Blinking pin 13';
    },
    dice(trigger) {
      const isFree = claim('dice', reduced ? 0.5 : 1.5);
      if (reduced) {
        if (isFree) showDigit((rolled = 1 + Math.floor(Math.random() * 6)));
        return `You rolled ${rolled}`;
      }
      // A press during a roll gets that roll's result; one after it stopped still reports it.
      if (!isFree) {
        if (trigger === 'auto') return;
        if (!isRolling) return `You rolled ${rolled}`;
        isRollAsked = true;
        return;
      }
      isRolling = true;
      isRollAsked = trigger !== 'auto';
      const value = 1 + Math.floor(Math.random() * 6);
      pulse(SIGNAL_WIRE.dice);
      const { rotation, position } = parts.dice;
      rotation.x = rotation.z = 0;
      // One slow shake and one drop: more would flash the edges of the lit segments.
      gsap.fromTo(position, { y: TOP + 0.6 }, { y: TOP, duration: 0.55, ease: 'power2.out', overwrite: true });
      roll = gsap
        .timeline({ onUpdate: invalidate })
        .to(rotation, { z: 0.1, x: -0.06, duration: 0.2, repeat: 1, yoyo: true, ease: 'sine.inOut' }, 0);
      DICE_CHANGES_AT.forEach((at, i) => roll!.call(() => showDigit(1 + ((i * 5 + value) % 6)), undefined, at));
      roll.call(
        () => {
          isRolling = false;
          rolled = value;
          showDigit(value);
          onLog(`You rolled ${value}`);
          if (isRollAsked) onResult(`You rolled ${value}`);
        },
        undefined,
        DICE_STOPS_AT,
      );
      return SHAKING;
    },
    buzzer(trigger) {
      if (trigger === 'press') playTune();
      if (reduced) {
        if (claim('buzzer', 1.5)) holdRing(buzzerRings, 2);
      } else {
        if (claim('buzzer', 2.3)) {
          pulse(SIGNAL_WIRE.buzzer);
          buzz = gsap.timeline();
          buzz.fromTo(parts.buzzer.scale, { y: 0.93 }, { y: 1, duration: 0.13 }, 0);
          RINGS_AT.forEach((at, i) => buzz!.call(() => ripple(buzzerRings, i, 3.4), undefined, at));
        }
        if (trigger !== 'auto') lightRow('buzzer', 7, 0.06, 0.7);
      }
      return trigger === 'press' ? 'Playing 8 notes' : 'Buzzer ready';
    },
    sound: clap,
    radio() {
      if (reduced) {
        if (claim('radio', 1.5)) holdRing(radioRings, 3);
      } else if (claim('radio', 2.8)) {
        pulse(SIGNAL_WIRE.radio);
        send = gsap.timeline();
        RINGS_AT.forEach((at, i) => send!.call(() => ripple(radioRings, i, 6, 1.5), undefined, at));
      }
      return RADIO_CODE;
    },
  };

  const run = (part: PartId, trigger: Trigger) => {
    if (!claimed.includes(part)) return;
    hasRun.add(part);
    invalidate();
    const text = actions[part](trigger);
    if (!text) return;
    onLog(text);
    if (trigger !== 'auto' && text !== SHAKING) onResult(text);
  };

  return {
    run,
    intro(camera: PerspectiveCamera, keyLight: SpotLight) {
      if (reduced) {
        isLit = true;
        light(1);
        showDigit(5);
        invalidate();
        return;
      }
      for (const { mesh, plug } of wires) {
        mesh.geometry.setDrawRange(0, 0);
        plug.visible = false;
      }
      showDigit(0);
      const timeline = (opening = gsap.timeline({ onUpdate: invalidate }));
      timeline
        .from(camera, { fov: 38, duration: 2.6, ease: 'power3.out' }, 0)
        .from(keyLight, { intensity: 0, duration: 1.2, ease: 'power2.inOut' }, 0);
      Object.values(parts).forEach((group, i) => {
        timeline
          .from(group.position, { y: 9, duration: 0.8, ease: 'bounce.out' }, 0.35 + i * 0.11)
          .from(group.rotation, { y: 1.1, duration: 0.7, ease: 'power2.out' }, 0.35 + i * 0.11);
      });
      wires.forEach(({ mesh, plug, indexCount }, i) => {
        const grown = { t: 0 };
        timeline.to(
          grown,
          {
            t: 1,
            duration: 0.75,
            ease: 'power2.inOut',
            // Whole rings of the tube at a time: ten sides of two triangles each.
            onUpdate: () => mesh.geometry.setDrawRange(0, Math.ceil((indexCount * grown.t) / 60) * 60),
            onComplete: () => {
              plug.visible = true;
            },
          },
          0.95 + i * 0.09,
        );
      });
      // The opening's own blink and clap, whether claimed or not; a part run meanwhile keeps its result.
      timeline.call(
        () => {
          const text = actions.led('auto');
          if (text && claimed.includes('led')) onLog(text);
          if (!hasRun.has('sound')) clap();
          if (!hasRun.has('dice')) showDigit(5);
        },
        undefined,
        2.5,
      );
    },
    silence() {
      isRolling = false;
      stopTune();
      for (const sequence of [opening, blink, roll, buzz, send, rowOff, sparkTween]) sequence?.kill();
      // One target per call: passing an array leaves delayed tweens that have not started yet queued.
      for (const target of [
        ...levelLeds,
        parts.dice.position,
        ...[...buzzerRings, ...radioRings].flatMap((ring) => [ring.scale, ring.material]),
      ]) {
        gsap.killTweensOf(target);
      }
    },
  };
}
