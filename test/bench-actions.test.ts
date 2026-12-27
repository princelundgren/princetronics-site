import { gsap } from 'gsap';
import type { PerspectiveCamera, SpotLight } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PartId } from '../src/lib/bench-parts';
import { createActions } from '../src/scripts/bench/actions';
import type { Led, SegmentName, Workbench } from '../src/scripts/bench/parts';

function fakeLed() {
  const set = vi.fn();
  const led: Led & { set: typeof set } = { level: 0, set };
  return led;
}

function fakeRing() {
  return { scale: { x: 1, y: 1, set: vi.fn() }, material: { opacity: 0 } };
}

function fakeAudio() {
  const oscillators: { start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }[] = [];
  const context = {
    currentTime: 0,
    destination: {},
    createOscillator() {
      const osc = {
        type: 'sine',
        frequency: { value: 0 },
        connect: () => ({ connect: () => {} }),
        start: vi.fn(),
        stop: vi.fn(),
      };
      oscillators.push(osc);
      return osc;
    },
    createGain() {
      return {
        gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
        connect: () => ({}),
      };
    },
  } as unknown as AudioContext;
  return { context, oscillators };
}

function fakeWorkbench() {
  const part = () => {
    const rotation = {
      x: 0,
      y: 0,
      z: 0,
      set(x: number, y: number, z: number) {
        rotation.x = x;
        rotation.y = y;
        rotation.z = z;
      },
    };
    return { position: { y: 0 }, rotation, scale: { y: 1 } };
  };
  const redLed = fakeLed();
  const levelLeds = Array.from({ length: 7 }, fakeLed);
  const segments = Object.fromEntries(
    (['a', 'b', 'c', 'd', 'e', 'f', 'g'] as SegmentName[]).map((name) => [name, { material: { emissiveIntensity: 0 } }]),
  );
  const workbench = {
    parts: { led: part(), dice: part(), buzzer: part(), sound: part(), radio: part() },
    redLed,
    lamp: { intensity: 0 },
    levelLeds,
    segments,
    diceGlow: { material: { opacity: 0 } },
    buzzerRings: [fakeRing(), fakeRing(), fakeRing()],
    radioRings: [fakeRing(), fakeRing(), fakeRing()],
    wires: Array.from({ length: 7 }, () => ({
      curve: { getPoint: vi.fn() },
      mesh: { geometry: { setDrawRange: vi.fn() } },
      plug: { visible: true },
      indexCount: 60,
    })),
    spark: { position: { copy: vi.fn() }, material: { opacity: 0 } },
  } as unknown as Workbench;
  return { workbench, redLed, levelLeds };
}

const cleanups: (() => void)[] = [];
afterEach(() => {
  while (cleanups.length) cleanups.pop()!();
});

function setup(reduced = false, claimed: PartId[] = ['led', 'dice', 'buzzer', 'sound', 'radio']) {
  const fake = fakeWorkbench();
  const sound = fakeAudio();
  const audio = vi.fn(() => sound.context);
  const onLog = vi.fn();
  const onResult = vi.fn();
  const invalidate = vi.fn();
  const actions = createActions(fake.workbench, {
    claimed,
    reduced,
    onLog,
    onResult,
    audio,
    invalidate,
  });
  cleanups.push(() => actions.silence());
  return { ...fake, ...sound, audio, onLog, onResult, invalidate, actions };
}

describe('createActions', () => {
  it('plays sound only on a live press and stops the previous tune on the next', () => {
    const { actions, audio, oscillators } = setup();

    actions.run('buzzer', 'late-press');
    actions.run('buzzer', 'auto');
    expect(audio).not.toHaveBeenCalled();

    actions.run('buzzer', 'press');
    expect(audio).toHaveBeenCalledOnce();
    expect(oscillators).toHaveLength(8);

    actions.run('buzzer', 'press');
    expect(oscillators.slice(0, 8).every((osc) => osc.stop.mock.calls.some((args) => args.length === 0))).toBe(true);
  });

  it('announces press and late-press results, never auto', () => {
    const { actions, onResult } = setup();

    actions.run('radio', 'auto');
    expect(onResult).not.toHaveBeenCalled();

    actions.run('radio', 'late-press');
    actions.run('radio', 'press');
    expect(onResult.mock.calls).toEqual([
      ['Received 16738081 / 24bit Protocol: 1'],
      ['Received 16738081 / 24bit Protocol: 1'],
    ]);
  });

  it('does not restart a running LED blink on a second press', () => {
    const { actions, redLed } = setup();

    actions.run('led', 'press');
    const resetsBefore = redLed.set.mock.calls.length;
    actions.run('led', 'press');

    expect(redLed.set.mock.calls.length).toBe(resetsBefore);
  });

  it('switches the sound LED row immediately without tweening under reduced motion', () => {
    const { actions, levelLeds } = setup(true);

    actions.run('sound', 'press');
    const lit = levelLeds.filter((led) => led.set.mock.calls.some(([value]) => value === 1));

    expect(lit.length).toBeGreaterThanOrEqual(4);
    expect(lit.every((led) => led.level === 0)).toBe(true);
  });

  it('waits for the roll on a same-tick press and reports the finished roll in the gap before 1.5 s', () => {
    const { actions, onLog, onResult } = setup();
    const start = gsap.globalTimeline.time();

    actions.run('dice', 'auto');
    expect(onResult).not.toHaveBeenCalled();

    // Same tick, before GSAP renders a frame: must wait for the roll rather than announce "You rolled 0".
    actions.run('dice', 'press');
    expect(onResult).not.toHaveBeenCalled();

    gsap.globalTimeline.time(start + 1.2, false);
    const rolledLog = onLog.mock.calls.map(([line]) => line).find((line) => line.startsWith('You rolled '));
    expect(rolledLog).toBeDefined();
    expect(onResult).toHaveBeenCalledOnce();
    expect(onResult).toHaveBeenCalledWith(rolledLog);

    actions.run('dice', 'press');
    expect(onResult).toHaveBeenCalledTimes(2);
    expect(onResult).toHaveBeenLastCalledWith(rolledLog);
  });

  it('reports the finished dice roll when pressed in the gap after an unrequested roll', () => {
    const { actions, onLog, onResult } = setup();
    const start = gsap.globalTimeline.time();

    actions.run('dice', 'auto');
    gsap.globalTimeline.time(start + 1.2, false);
    const rolledLog = onLog.mock.calls.map(([line]) => line).find((line) => line.startsWith('You rolled '));
    expect(rolledLog).toBeDefined();
    expect(onResult).not.toHaveBeenCalled();

    actions.run('dice', 'press');
    expect(onResult).toHaveBeenCalledWith(rolledLog);
  });

  it('stops LED row, dice drop, ring and spark tweens on silence', () => {
    const { actions, workbench, levelLeds } = setup();

    actions.run('sound', 'press');
    actions.run('dice', 'press');
    actions.run('buzzer', 'auto');

    gsap.globalTimeline.time(gsap.globalTimeline.time() + 0.05, false);
    expect(gsap.getTweensOf(levelLeds).length).toBeGreaterThan(0);
    expect(gsap.getTweensOf(workbench.parts.dice.position).length).toBeGreaterThan(0);
    expect(gsap.getTweensOf(workbench.buzzerRings[0]!.scale).length).toBeGreaterThan(0);

    actions.silence();
    expect(gsap.getTweensOf(levelLeds)).toHaveLength(0);
    expect(gsap.getTweensOf(workbench.parts.dice.position)).toHaveLength(0);
    expect(gsap.getTweensOf(workbench.buzzerRings[0]!.scale)).toHaveLength(0);
    expect(gsap.getTweensOf(workbench.buzzerRings[0]!.material)).toHaveLength(0);

    const sparkOpacity = workbench.spark.material.opacity;
    expect(sparkOpacity).toBeGreaterThan(0);
    gsap.globalTimeline.time(gsap.globalTimeline.time() + 0.2, false);
    expect(workbench.spark.material.opacity).toBe(sparkOpacity);
  });

  it('does nothing for a part no post claims', () => {
    const { actions, audio, onLog, onResult, invalidate } = setup(false, ['led']);

    actions.run('buzzer', 'press');

    expect(audio).not.toHaveBeenCalled();
    expect(onLog).not.toHaveBeenCalled();
    expect(onResult).not.toHaveBeenCalled();
    expect(invalidate).not.toHaveBeenCalled();
  });

  it('reports Clap! without the buzzer LED count while a buzzer press holds the row', () => {
    const { actions, onResult } = setup();

    actions.run('buzzer', 'press');
    actions.run('sound', 'press');

    expect(onResult.mock.calls).toEqual([['Playing 8 notes'], ['Clap!']]);
  });

  it('repeats the first clap count while that clap still holds the row', () => {
    const { actions, onResult } = setup();

    actions.run('sound', 'press');
    actions.run('sound', 'press');

    expect(onResult.mock.calls[0]![0]).toMatch(/^Clap! [4-7] of 7 LEDs$/);
    expect(onResult.mock.calls[1]).toEqual(onResult.mock.calls[0]);
  });

  it('keeps a dice roll made during the intro', () => {
    const { actions, workbench, onResult } = setup();
    const random = vi.spyOn(Math, 'random').mockReturnValue(0);
    cleanups.push(() => random.mockRestore());
    const start = gsap.globalTimeline.time();
    const camera = { fov: 30 } as PerspectiveCamera;

    actions.intro(camera, { intensity: 1500 } as SpotLight);
    actions.run('dice', 'press');
    expect(workbench.parts.dice.rotation.y).toBe(1.1);
    gsap.globalTimeline.time(start + 1.2, false);
    gsap.globalTimeline.time(start + 2.6, false);

    expect(onResult).toHaveBeenCalledWith('You rolled 1');
    // Segment a is lit for 5, not for 1.
    expect(workbench.segments.a.material.emissiveIntensity).toBe(0);
  });

  it('sets the intro end state immediately under reduced motion', () => {
    const { actions, workbench, redLed, invalidate } = setup(true);
    const camera = { fov: 30 } as PerspectiveCamera;

    actions.intro(camera, { intensity: 1500 } as SpotLight);

    expect(redLed.set).toHaveBeenCalledWith(1);
    expect(workbench.lamp.intensity).toBe(7);
    expect(workbench.segments.a.material.emissiveIntensity).toBe(1.5);
    expect(workbench.segments.b.material.emissiveIntensity).toBe(0);
    expect(invalidate).toHaveBeenCalled();
  });
});
