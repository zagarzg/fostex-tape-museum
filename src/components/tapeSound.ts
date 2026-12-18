/**
 * The sound of the deck, generated in the browser so there are no recordings to license:
 * filtered noise for tape over the guides, a low motor hum, and a solenoid clunk.
 * Browsers may hold it suspended until the visitor clicks, taps or presses a key.
 */
export class TapeSound {
  private ctx: AudioContext;
  private out: GainNode;
  private noise: AudioBuffer;
  private band: BiquadFilterNode;
  private whirr: GainNode;
  private motor: OscillatorNode;
  private hum: GainNode;

  constructor() {
    const ctx = (this.ctx = new AudioContext());
    this.out = ctx.createGain();
    this.out.gain.value = 1;
    this.out.connect(ctx.destination);

    this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    this.band = ctx.createBiquadFilter();
    this.band.type = "bandpass";
    this.band.Q.value = 0.9;
    this.whirr = ctx.createGain();
    this.whirr.gain.value = 0;
    src.connect(this.band).connect(this.whirr).connect(this.out);
    src.start();

    this.motor = ctx.createOscillator();
    this.motor.type = "triangle";
    this.hum = ctx.createGain();
    this.hum.gain.value = 0;
    this.motor.connect(this.hum).connect(this.out);
    this.motor.start();
  }

  get running() {
    return this.ctx.state === "running";
  }

  /** Resolves once the browser lets it play, which may be never. */
  resume() {
    return this.ctx.resume();
  }

  suspend() {
    void this.ctx.suspend();
  }

  /** Tape speed in machines per second. */
  setSpeed(speed: number) {
    if (!this.running) return;
    const t = this.ctx.currentTime;
    const s = Math.min(speed, 4);
    this.whirr.gain.setTargetAtTime(s < 0.02 ? 0 : 0.03 + Math.min(0.13, s * 0.05), t, 0.06);
    this.band.frequency.setTargetAtTime(420 + s * 750, t, 0.08);
    this.motor.frequency.setTargetAtTime(52 + s * 48, t, 0.08);
    this.hum.gain.setTargetAtTime(Math.min(0.09, s * 0.07), t, 0.06);
  }

  /** The pinch roller solenoid letting go as the tape stops. */
  clunk() {
    this.knock(125, 0.42, 0.13, 900);
    this.knock(80, 0.16, 0.09, 600, 0.055);
  }

  /** A transport key being pressed. */
  key() {
    this.knock(230, 0.14, 0.045, 2600);
  }

  close() {
    void this.ctx.close();
  }

  private knock(freq: number, level: number, length: number, brightness: number, delay = 0) {
    if (!this.running) return; // or they would pile up and all sound at once on resume
    const { ctx } = this;
    const t = ctx.currentTime + delay;
    const body = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    body.frequency.setValueAtTime(freq, t);
    body.frequency.exponentialRampToValueAtTime(freq * 0.45, t + length);
    bodyGain.gain.setValueAtTime(level, t);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    body.connect(bodyGain).connect(this.out);
    body.start(t);
    body.stop(t + length);

    const hit = ctx.createBufferSource();
    const low = ctx.createBiquadFilter();
    const hitGain = ctx.createGain();
    hit.buffer = this.noise;
    low.type = "lowpass";
    low.frequency.value = brightness;
    hitGain.gain.setValueAtTime(level * 0.8, t);
    hitGain.gain.exponentialRampToValueAtTime(0.0001, t + length * 0.35);
    hit.connect(low).connect(hitGain).connect(this.out);
    hit.start(t, Math.random());
    hit.stop(t + length);
  }
}
