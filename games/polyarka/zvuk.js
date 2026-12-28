// «Полярка»: весь звук создаётся кодом
const R = Math.random, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export class Sound {
	constructor() { this.x = null; this.vol = 1; this.ear = { x: 0, z: 0, yaw: 0 }; }
	init() {
		if (this.x) { this.wake(); return; } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const x = this.x = new AC(), lim = x.createDynamicsCompressor(); lim.threshold.value = -12; lim.ratio.value = 14; lim.attack.value = .002; lim.release.value = .16;
		this.out = x.createGain(); this.out.gain.value = .85 * this.vol; this.out.connect(lim); lim.connect(x.destination);
		const n = x.sampleRate * 2; this.nz = x.createBuffer(1, n, x.sampleRate); const d = this.nz.getChannelData(0); for (let i = 0; i < n; i++) d[i] = R() * 2 - 1;
		const L = x.sampleRate * 1.5 | 0, ir = x.createBuffer(2, L, x.sampleRate); for (let c = 0; c < 2; c++) { const b = ir.getChannelData(c); for (let i = 0; i < L; i++) b[i] = (R() * 2 - 1) * Math.pow(1 - i / L, 3.6); } this.rev = x.createConvolver(); this.rev.buffer = ir; const g = x.createGain(); g.gain.value = .3; this.rev.connect(g); g.connect(this.out);
		const w = x.createBufferSource(); w.buffer = this.nz; w.loop = true; const f = x.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = .7; const wg = x.createGain(); wg.gain.value = .035; const lf = x.createOscillator(); lf.frequency.value = .13; const lg = x.createGain(); lg.gain.value = 190; lf.connect(lg); lg.connect(f.frequency); lf.start(); w.connect(f); f.connect(wg); wg.connect(this.out); w.start();
		this.hum = x.createGain(); this.hum.gain.value = 0; const hf = x.createBiquadFilter(); hf.type = 'lowpass'; hf.frequency.value = 420; hf.connect(this.hum); this.hum.connect(this.out); this.ho = [55, 110.6, 165.4].map((q, i) => { const o = x.createOscillator(); o.type = i ? 'triangle' : 'sawtooth'; o.frequency.value = q; const k = x.createGain(); k.gain.value = .5 / (i + 1); o.connect(k); k.connect(hf); o.start(); return [o, q]; }); this.wake();
	}
	wake() { if (this.x && this.x.state !== 'running') this.x.resume().catch(() => {}); }
	sleep() { if (this.x && this.x.state === 'running') this.x.suspend().catch(() => {}); }
	set volume(v) { this.vol = v; if (this.x) this.out.gain.setTargetAtTime(.85 * v, this.x.currentTime, .03); }
	/** точка в мире: тише, глуше и с нужной стороны */
	at(p, k, wet = .5) {
		const x = this.x, a = x.createGain(); let e = a, v = k; if (p) { const dx = p.x - this.ear.x, dz = p.z - this.ear.z, d = Math.hypot(dx, dz); v = k / (1 + d * d / 130); if (v < .006) return null; const f = x.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = clamp(17000 / (1 + d * .11), 900, 17000); a.connect(f); e = f; if (x.createStereoPanner && d > .5) { const s = x.createStereoPanner(); s.pan.value = clamp((dx * Math.cos(this.ear.yaw) - dz * Math.sin(this.ear.yaw)) / d * .85, -1, 1); f.connect(s); e = s; } }
		a.gain.value = v; e.connect(this.out); if (wet) { const r = x.createGain(); r.gain.value = wet; e.connect(r); r.connect(this.rev); } return a;
	}
	env(g, t, a, p, d) { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
	n(o, t, d, type, f, q, p, f2, a = .001) { const x = this.x, s = x.createBufferSource(); s.buffer = this.nz; const l = x.createBiquadFilter(); l.type = type; l.Q.value = q; l.frequency.setValueAtTime(f, t); if (f2) l.frequency.exponentialRampToValueAtTime(f2, t + d); const g = x.createGain(); this.env(g, t, a, p, d); s.connect(l); l.connect(g); g.connect(o); s.start(t, R() * 1.4); s.stop(t + d + a + .03); }
	o(o, t, d, f, type, p, f2, a = .002) { const x = this.x, s = x.createOscillator(); s.type = type; s.frequency.setValueAtTime(f, t); if (f2) s.frequency.exponentialRampToValueAtTime(f2, t + d); const g = x.createGain(); this.env(g, t, a, p, d); s.connect(g); g.connect(o); s.start(t); s.stop(t + d + a + .03); }
	play(name, p, k = 1) {
		if (!this.x || this.x.state !== 'running') return; const t = this.x.currentTime, far = !!p, S = { iskra: [.75, 2600, 170, .1], osa: [.6, 3300, 210, .07], kuvalda: [1.15, 1500, 95, .24], granit: [.85, 2300, 135, .13], iceberg: [1.25, 1700, 80, .34] }[name];
		if (S) { const o = this.at(p, S[0] * k * 2.3, far ? .9 : .55); if (!o) return; this.n(o, t, .025, 'highpass', 3000, .7, .7); this.n(o, t, S[3], 'lowpass', S[1], .8, 1, S[1] * .22); this.o(o, t, S[3] * 1.1, S[2] * 1.6, 'triangle', .95, S[2] * .45); this.n(o, t + .02, S[3] * 3.2, 'bandpass', 700, .6, .22, 220); if (name === 'iceberg' && !far) for (const q of [.55, .78]) this.click(o, t + q, .22); if (name === 'kuvalda' && !far) for (const q of [.3, .44]) this.click(o, t + q, .25); return; }
		const o = this.at(p, name === 'boom' ? k : k * 1.7, name === 'boom' ? 1 : .3); if (!o) return;
		if (name === 'step') { for (let i = 0; i < 3; i++) this.n(o, t + i * .022, .06, 'bandpass', 1300 + R() * 900, 1.4, .3); this.n(o, t, .07, 'lowpass', 230, 1, .5); }
		if (name === 'land') { this.n(o, t, .14, 'lowpass', 380, 1, .9); this.n(o, t, .1, 'bandpass', 1500, 1, .35); }
		if (name === 'dry') this.click(o, t, .4); if (name === 'swap') { this.click(o, t, .3); this.click(o, t + .12, .4); }
		if (name === 'reload') { this.click(o, t + .1, .5); this.n(o, t + .14, .16, 'bandpass', 1100, 2, .25, 600); } if (name === 'loaded') { this.click(o, t, .6); this.click(o, t + .09, .5); }
		if (name === 'hit') { this.o(o, t, .05, 1250, 'triangle', .5); this.n(o, t, .04, 'bandpass', 2600, 2, .4); } if (name === 'head') { this.o(o, t, .32, 2350, 'sine', .5); this.o(o, t, .2, 3510, 'sine', .25); this.n(o, t, .03, 'highpass', 4000, 1, .5); }
		if (name === 'kill') [660, 990].forEach((f, i) => this.o(o, t + i * .07, .16, f, 'triangle', .35)); if (name === 'ow') { this.n(o, t, .11, 'lowpass', 520, 1, 1); this.o(o, t, .13, 150, 'sine', .8, 65); }
		if (name === 'fall') { this.n(o, t + .3, .2, 'lowpass', 300, 1, 1); this.n(o, t + .3, .13, 'bandpass', 1400, 1, .3); } if (name === 'bounce') { this.o(o, t, .05, 900, 'triangle', .3); this.n(o, t, .04, 'bandpass', 1800, 3, .4); }
		if (name === 'boom') { this.n(o, t, .8, 'lowpass', 1500, .7, 1.6, 90); this.o(o, t, .55, 120, 'sine', 1.6, 28); this.n(o, t, .05, 'highpass', 2000, 1, .9); } if (name === 'smoke') this.n(o, t, 1.5, 'bandpass', 3600, .6, .32, 1200, .06);
		if (name === 'buy') { this.o(o, t, .07, 700, 'triangle', .3); this.click(o, t + .05, .3); } if (name === 'no') this.o(o, t, .12, 190, 'square', .12); if (name === 'tick') this.o(o, t, .05, 880, 'square', .07);
		if (name === 'go') [392, 392, 587].forEach((f, i) => this.o(o, t + i * .13, i === 2 ? .4 : .1, f, 'triangle', .35)); if (name === 'win') [392, 494, 587, 784].forEach((f, i) => { this.o(o, t + i * .11, .5, f, 'triangle', .28); this.o(o, t + i * .11, .4, f / 2, 'sine', .22); }); if (name === 'lose') [392, 349, 294, 220].forEach((f, i) => this.o(o, t + i * .16, .5, f, 'triangle', .28)); if (name === 'zone') this.o(o, t, .2, 520, 'sine', .3, 780); if (name === 'bad') this.o(o, t, .25, 520, 'sine', .3, 330);
	}
	click(o, t, p) { this.n(o, t, .018, 'bandpass', 3100, 3, p * 1.7); this.o(o, t, .02, 1500, 'square', p * .25); }
	gen(k, own) { if (!this.x) return; const t = this.x.currentTime; this.hum.gain.setTargetAtTime(.16 * k, t, .2); for (const [o, f] of this.ho) o.frequency.setTargetAtTime(f * (own ? 1 + .5 * own : .8), t, .4); }
}
