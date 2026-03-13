'use client';

import { useRef, useCallback, useState } from 'react';

/**
 * Retro 8-bit sound effects using Web Audio API.
 * All sounds are synthesized procedurally — no audio files needed.
 * AudioContext is lazily created on first user interaction (browser autoplay policy).
 */

let sharedCtx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!sharedCtx) {
    sharedCtx = new AudioContext();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume();
  }
  return sharedCtx;
}

function playTone(
  type: OscillatorType,
  startFreq: number,
  endFreq: number,
  duration: number,
  gain: number,
) {
  const ctx = getCtx();
  const osc = ctx.createOscillator();
  const vol = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + duration);

  vol.gain.setValueAtTime(gain, ctx.currentTime);
  vol.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

  osc.connect(vol);
  vol.connect(ctx.destination);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + duration);
}

function playNoiseBurst(duration: number, gain: number) {
  const ctx = getCtx();
  const bufferSize = ctx.sampleRate * duration;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.frequency.value = 3000;
  bandpass.Q.value = 2;

  const vol = ctx.createGain();
  vol.gain.setValueAtTime(gain, ctx.currentTime);
  vol.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

  source.connect(bandpass);
  bandpass.connect(vol);
  vol.connect(ctx.destination);
  source.start(ctx.currentTime);
  source.stop(ctx.currentTime + duration);
}

export interface ArcadeSFX {
  /** Rising chirp — edge growing forward */
  playEdgeGrow: () => void;
  /** Soft tick — step advance */
  playTick: () => void;
  /** Descending chirp — step backward / edge retract */
  playReverse: () => void;
  /** Coin-insert ding — play button */
  playCoinInsert: () => void;
  /** Power-down sweep — reset */
  playPowerDown: () => void;
  /** Current mute state */
  isMuted: boolean;
  /** Toggle mute */
  toggleMute: () => void;
}

export function useArcadeSFX(): ArcadeSFX {
  const [isMuted, setIsMuted] = useState(false);
  const mutedRef = useRef(false);

  const toggleMute = useCallback(() => {
    setIsMuted(m => {
      mutedRef.current = !m;
      return !m;
    });
  }, []);

  const playEdgeGrow = useCallback(() => {
    if (mutedRef.current) return;
    playTone('square', 200, 800, 0.15, 0.08);
  }, []);

  const playTick = useCallback(() => {
    if (mutedRef.current) return;
    playNoiseBurst(0.03, 0.06);
  }, []);

  const playReverse = useCallback(() => {
    if (mutedRef.current) return;
    playTone('square', 600, 200, 0.12, 0.07);
  }, []);

  const playCoinInsert = useCallback(() => {
    if (mutedRef.current) return;
    playTone('sine', 880, 1760, 0.2, 0.1);
  }, []);

  const playPowerDown = useCallback(() => {
    if (mutedRef.current) return;
    playTone('sawtooth', 400, 80, 0.3, 0.08);
  }, []);

  return {
    playEdgeGrow,
    playTick,
    playReverse,
    playCoinInsert,
    playPowerDown,
    isMuted,
    toggleMute,
  };
}
