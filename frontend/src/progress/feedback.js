let audio;

// Tones are generated in the browser, so they work offline with no sound files.
// Call when an activity opens: creating the context on the first tap is slow.
export function prepareSound() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (Ctx) audio ||= new Ctx();
}

export function playSoundFeedback(correct) {
  prepareSound();
  if (!audio) return;
  audio.resume();
  const notes = correct ? [523, 784] : [330, 262];
  notes.forEach((freq, i) => {
    const start = audio.currentTime + i * 0.12;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.2, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.2);
    osc.connect(gain).connect(audio.destination);
    osc.start(start);
    osc.stop(start + 0.2);
  });
}
