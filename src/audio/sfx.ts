// Sound effects synthesised at runtime with the Web Audio API.
// Original sounds made in code: no audio files and no licences to track.

type Context = AudioContext;

function envelope(context: Context, start: number, attack: number, peak: number, release: number): GainNode {
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + attack + release);
  gain.connect(context.destination);
  return gain;
}

function noiseBuffer(context: Context, seconds: number): AudioBuffer {
  const buffer = context.createBuffer(1, Math.floor(context.sampleRate * seconds), context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < data.length; index += 1) data[index] = Math.random() * 2 - 1;
  return buffer;
}

/** Crash into a tree or rock: a short, muffled thump of snow and wood. */
export function playCrash(context: Context): void {
  const now = context.currentTime;
  const noise = context.createBufferSource();
  noise.buffer = noiseBuffer(context, 0.4);
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1200, now);
  filter.frequency.exponentialRampToValueAtTime(150, now + 0.35);
  noise.connect(filter).connect(envelope(context, now, 0.005, 0.6, 0.35));
  noise.start(now);

  const thump = context.createOscillator();
  thump.type = 'sine';
  thump.frequency.setValueAtTime(140, now);
  thump.frequency.exponentialRampToValueAtTime(45, now + 0.25);
  thump.connect(envelope(context, now, 0.005, 0.7, 0.3));
  thump.start(now);
  thump.stop(now + 0.4);
}

/** The Yeti closes in: a low, wobbling growl. */
export function playYetiWarning(context: Context): void {
  const now = context.currentTime;
  const growl = context.createOscillator();
  growl.type = 'sawtooth';
  growl.frequency.setValueAtTime(70, now);
  growl.frequency.linearRampToValueAtTime(95, now + 0.5);
  growl.frequency.linearRampToValueAtTime(60, now + 0.9);
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const tremolo = context.createGain();
  const wobble = context.createOscillator();
  wobble.frequency.value = 9;
  const wobbleDepth = context.createGain();
  wobbleDepth.gain.value = 0.5;
  wobble.connect(wobbleDepth).connect(tremolo.gain);
  growl.connect(filter).connect(tremolo).connect(envelope(context, now, 0.08, 0.5, 0.85));
  growl.start(now);
  wobble.start(now);
  growl.stop(now + 1);
  wobble.stop(now + 1);
}

/** Caught by the Yeti: a short falling three-note stinger. */
export function playCapture(context: Context): void {
  const now = context.currentTime;
  [392, 311, 196].forEach((frequency, index) => {
    const start = now + index * 0.16;
    const note = context.createOscillator();
    note.type = 'square';
    note.frequency.setValueAtTime(frequency, start);
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1500;
    note.connect(filter).connect(envelope(context, start, 0.01, 0.25, index === 2 ? 0.6 : 0.14));
    note.start(start);
    note.stop(start + 0.8);
  });
}
