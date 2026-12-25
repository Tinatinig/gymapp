let audio: AudioContext | undefined;
/** Browsers allow sound only after a tap, so buttons that start or resume a workout call this first. */
export function unlockSound() {
  try { audio ??= new AudioContext(); audio.resume().catch(() => {}); } catch { /* no sound on this device */ }
}
export function beep(hz: number) {
  if (!audio) return;
  // A phone call or the lock screen can stop the sound; this brings it back for the next beep.
  if (audio.state !== "running") { audio.resume().catch(() => {}); return; }
  const tone = audio.createOscillator(), volume = audio.createGain(), now = audio.currentTime;
  tone.frequency.value = hz;
  volume.gain.setValueAtTime(0.25, now);
  volume.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
  tone.connect(volume).connect(audio.destination);
  tone.start(now); tone.stop(now + 0.35);
}
