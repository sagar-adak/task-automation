let sharedAudioCtx = null;

/**
 * Lazily initializes and returns a singleton Web Audio API context in the browser.
 *
 * @returns {AudioContext|null} Shared AudioContext or null in non-browser environments.
 */
function getAudioContext() {
  if (typeof window === 'undefined') return null;

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }

  return sharedAudioCtx;
}

/**
 * Unlocks browser audio playback inside a user gesture handler by resuming the
 * AudioContext and playing a silent micro-oscillation to satisfy autoplay policies.
 *
 * @returns {Promise<boolean>} True if the AudioContext is running and unlocked.
 */
export async function unlockAudio() {
  const ctx = getAudioContext();
  if (!ctx) return false;

  try {
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.02);

    return ctx.state === 'running';
  } catch {
    return false;
  }
}

/**
 * Reports whether the Web Audio context is currently unlocked and ready to play chimes.
 *
 * @returns {boolean} True when AudioContext state is "running".
 */
export function isAudioUnlocked() {
  const ctx = getAudioContext();
  return Boolean(ctx && ctx.state === 'running');
}

/**
 * Synthesizes a multi-tone notification chime without relying on external audio assets.
 *
 * @param {'default'|'overdue'|'complete'} [variant='default'] - Tone pattern preset.
 * @returns {Promise<{played: boolean, reason?: string}>} Playback outcome.
 */
export async function playNotificationSound(variant = 'default') {
  const ctx = getAudioContext();
  if (!ctx) return { played: false, reason: 'AudioContext unavailable' };

  try {
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    if (ctx.state !== 'running') {
      return { played: false, reason: 'Browser requires sound activation click' };
    }

    const now = ctx.currentTime;
    const notes =
      variant === 'overdue'
        ? [523.25, 440.0, 523.25]
        : variant === 'complete'
          ? [523.25, 659.25, 783.99]
          : [587.33, 880.0];

    notes.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const noteStart = now + index * 0.14;

      osc.type = variant === 'overdue' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, noteStart);

      gain.gain.setValueAtTime(0.001, noteStart);
      gain.gain.exponentialRampToValueAtTime(0.14, noteStart + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, noteStart + 0.24);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(noteStart);
      osc.stop(noteStart + 0.26);
    });

    return { played: true };
  } catch (error) {
    return { played: false, reason: error?.message || 'Audio playback blocked' };
  }
}
