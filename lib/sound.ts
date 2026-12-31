"use client";

/**
 * Two or three soft notes for the "Click or call" circle, made in the browser, so there is no file to download.
 * Browsers only allow sound after the visitor has clicked something on the page; before that these do nothing.
 */
import { useSyncExternalStore } from "react";

const KEY = "zamulk-sound-off";
let off = false;
let loaded = false;
const subs = new Set<() => void>();
function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    off = localStorage.getItem(KEY) === "1";
  } catch {}
}
export const useSoundOn = () => useSyncExternalStore((f) => (subs.add(f), () => void subs.delete(f)), () => (load(), !off), () => true);
export function setSound(on: boolean) {
  load();
  off = !on;
  try {
    localStorage.setItem(KEY, on ? "0" : "1");
  } catch {}
  subs.forEach((f) => f());
}

let ctx: AudioContext | undefined;
let last = 0;
/** Notes one after another: [pitch, start in seconds, loudness] */
function play(notes: [number, number, number][], length: number) {
  load();
  if (off || !navigator.userActivation?.hasBeenActive) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    for (const [pitch, start, loud] of notes) {
      const t = ctx.currentTime + 0.01 + start;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = pitch;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(loud, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + length);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + length + 0.02);
    }
  } catch {
    // No sound on this device
  }
}

/** A light tick, a little higher for each tile round the circle. Moving fast does not pile them up. */
export function hoverSound(step = 0) {
  const now = performance.now();
  if (now - last < 70) return;
  last = now;
  play([[620 + step * 38, 0, 0.035]], 0.09);
}
export const pressSound = () => play([[523, 0, 0.06], [784, 0.07, 0.05]], 0.2);
export const openSound = () => play([[392, 0, 0.05], [523, 0.08, 0.05], [784, 0.16, 0.05]], 0.32);
export const closeSound = () => play([[523, 0, 0.04], [392, 0.07, 0.04]], 0.18);
