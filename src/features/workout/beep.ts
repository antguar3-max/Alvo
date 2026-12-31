let audio: AudioContext | undefined;

/** Phones only allow sound that a tap unlocked, so call this from a click handler. */
export function unlockSound() {
  try {
    audio ??= new AudioContext();
    void audio.resume().catch(() => {});
  } catch {
    // No audio here. The timer still shows on screen.
  }
}

export function beepThreeTimes() {
  if (!audio) return;
  for (const delay of [0, 0.25, 0.5]) {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.frequency.value = 880;
    gain.gain.value = 0.25;
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(audio.currentTime + delay);
    oscillator.stop(audio.currentTime + delay + 0.15);
  }
}
