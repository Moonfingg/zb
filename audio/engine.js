/* Procedural audio (Web Audio API) – no external files needed.
   Drop-in replacement: you can swap any cue for an mp3 later. */
class AudioEngine {
    ctx = null;
    master;
    ambientGain;
    sfxGain;
    noiseBuf;
    oscs = [];
    lp;
    muted = true;
    started = false;
    init() {
        if (this.started)
            return;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC)
            return;
        const c = new AC();
        this.ctx = c;
        this.master = c.createGain();
        this.master.gain.value = this.muted ? 0 : 0.9;
        const comp = c.createDynamicsCompressor();
        this.master.connect(comp).connect(c.destination);
        this.ambientGain = c.createGain();
        this.ambientGain.gain.value = 0;
        this.ambientGain.connect(this.master);
        this.sfxGain = c.createGain();
        this.sfxGain.gain.value = 0.12;
        this.sfxGain.connect(this.master);
        // noise buffer
        const len = c.sampleRate * 2;
        this.noiseBuf = c.createBuffer(1, len, c.sampleRate);
        const d = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++)
            d[i] = Math.random() * 2 - 1;
        // deep space drone
        this.lp = c.createBiquadFilter();
        this.lp.type = "lowpass";
        this.lp.frequency.value = 380;
        this.lp.Q.value = 3;
        this.lp.connect(this.ambientGain);
        const lfo = c.createOscillator();
        const lfoG = c.createGain();
        lfo.frequency.value = 0.07;
        lfoG.gain.value = 160;
        lfo.connect(lfoG).connect(this.lp.frequency);
        lfo.start();
        const defs = [
            [55, "sine", 0.5],
            [55.4, "sine", 0.4],
            [110.2, "triangle", 0.22],
            [164.9, "sine", 0.1],
        ];
        defs.forEach(([f, t, g]) => {
            const o = c.createOscillator();
            o.type = t;
            o.frequency.value = f;
            const og = c.createGain();
            og.gain.value = g;
            o.connect(og).connect(this.lp);
            o.start();
            this.oscs.push(o);
        });
        // airy noise bed
        const n = c.createBufferSource();
        n.buffer = this.noiseBuf;
        n.loop = true;
        const nf = c.createBiquadFilter();
        nf.type = "bandpass";
        nf.frequency.value = 600;
        nf.Q.value = 0.6;
        const ng = c.createGain();
        ng.gain.value = 0.025;
        n.connect(nf).connect(ng).connect(this.ambientGain);
        n.start();
        this.started = true;
    }
    resume() {
        this.ctx?.state === "suspended" && this.ctx.resume();
    }
    setMuted(m) {
        this.muted = m;
        if (!this.ctx)
            return;
        this.resume();
        this.master.gain.setTargetAtTime(m ? 0 : 0.9, this.ctx.currentTime, 0.15);
    }
    /** ambient level + harmonic mood per slide */
    slide(i) {
        const c = this.ctx;
        if (!c)
            return;
        const level = 0; // the songs replace the drone
        this.ambientGain.gain.setTargetAtTime(level, c.currentTime, 0.8);
        const resolved = i === 8;
        const base = resolved ? [65.4, 65.9, 130.8, 196.0] : [55, 55.4, 110.2, 164.9];
        this.oscs.forEach((o, k) => o.frequency.setTargetAtTime(base[k], c.currentTime, 1.5));
        this.lp.frequency.setTargetAtTime(resolved ? 700 : 380 + i * 25, c.currentTime, 1.5);
    }
    now() {
        return this.ctx.currentTime;
    }
    tone(f, t0, dur, type, vol, attack = 0.01, dest) {
        const c = this.ctx;
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = type;
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.connect(g).connect(dest ?? this.sfxGain);
        o.start(t0);
        o.stop(t0 + dur + 0.05);
        return o;
    }
    noise(t0, dur, f0, f1, vol, type = "bandpass", q = 1.2) {
        const c = this.ctx;
        const s = c.createBufferSource();
        s.buffer = this.noiseBuf;
        s.loop = true;
        const f = c.createBiquadFilter();
        f.type = type;
        f.Q.value = q;
        f.frequency.setValueAtTime(f0, t0);
        f.frequency.exponentialRampToValueAtTime(f1, t0 + dur * 0.7);
        const g = c.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(vol, t0 + dur * 0.4);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        s.connect(f).connect(g).connect(this.sfxGain);
        s.start(t0);
        s.stop(t0 + dur + 0.1);
    }
    /* ----- sfx catalogue ----- */
    whoosh(up = true) {
        if (!this.ctx)
            return;
        const t = this.now();
        this.noise(t, 1.9, up ? 200 : 1800, up ? 3200 : 300, 0.6, "bandpass", 0.9);
        this.tone(up ? 90 : 160, t, 1.8, "sine", 0.18, 0.5);
    }
    chime() {
        if (!this.ctx)
            return;
        const t = this.now();
        [880, 1318.5, 1760, 2637].forEach((f, i) => this.tone(f, t + i * 0.09, 2.4, "sine", 0.12 / (i + 1) ** 0.5, 0.01));
    }
    humClicks() {
        if (!this.ctx)
            return;
        const t = this.now();
        this.tone(92, t, 2.4, "sine", 0.2, 0.6);
        this.tone(138, t, 2.4, "triangle", 0.06, 0.6);
        [0.4, 1.2, 2.0].forEach((d) => this.noise(t + d, 0.08, 4000, 6000, 0.3, "highpass", 0.7));
    }
    swell() {
        if (!this.ctx)
            return;
        const c = this.ctx;
        const t = this.now();
        const f = c.createBiquadFilter();
        f.type = "lowpass";
        f.frequency.setValueAtTime(300, t);
        f.frequency.exponentialRampToValueAtTime(2800, t + 2.2);
        f.connect(this.sfxGain);
        [130.8, 196, 261.6, 329.6, 392].forEach((fr, i) => {
            this.tone(fr, t, 4.2, "sawtooth", 0.07, 1.9, f);
            this.tone(fr * 1.004, t, 4.2, "sawtooth", 0.05, 1.9, f);
            i === 0 && this.tone(65.4, t, 4.2, "sine", 0.2, 1.6);
        });
        this.noise(t + 1.8, 2, 1200, 400, 0.15);
    }
    ping() {
        if (!this.ctx)
            return;
        const t = this.now();
        this.tone(1760, t, 0.9, "sine", 0.16);
        this.tone(2637, t + 0.12, 0.8, "sine", 0.1);
        this.tone(3520, t + 0.24, 0.7, "sine", 0.05);
    }
    subPulse() {
        if (!this.ctx)
            return;
        const t = this.now();
        const o = this.tone(95, t, 1.2, "sine", 0.6, 0.02);
        o.frequency.exponentialRampToValueAtTime(38, t + 0.6);
        this.noise(t, 0.5, 900, 120, 0.35, "lowpass", 0.7);
    }
    bell() {
        if (!this.ctx)
            return;
        const t = this.now();
        [1, 2.76, 5.4, 8.93].forEach((r, i) => this.tone(330 * r, t, 4.5 - i * 0.7, "sine", 0.18 / (i + 1), 0.005));
    }
    choir() {
        if (!this.ctx)
            return;
        const c = this.ctx;
        const t = this.now();
        const out = c.createGain();
        out.connect(this.sfxGain);
        [[800, 1150], [500, 1700]].forEach(([f1, f2]) => {
            const bp1 = c.createBiquadFilter();
            bp1.type = "bandpass";
            bp1.frequency.value = f1;
            bp1.Q.value = 5;
            const bp2 = c.createBiquadFilter();
            bp2.type = "bandpass";
            bp2.frequency.value = f2;
            bp2.Q.value = 7;
            bp1.connect(out);
            bp2.connect(out);
            [220, 277.2, 329.6, 440, 554.4].forEach((fr) => {
                const o = this.tone(fr, t, 5, "sawtooth", 0.05, 1.8, bp1);
                o.detune.value = Math.random() * 12 - 6;
                this.tone(fr * 1.003, t, 5, "sawtooth", 0.035, 1.8, bp2);
            });
        });
        this.chime();
    }
    finale() {
        if (!this.ctx)
            return;
        const t = this.now();
        [261.6, 329.6, 392, 523.3, 659.3, 784].forEach((f, i) => this.tone(f, t + i * 0.05, 4.5, "triangle", 0.1, 0.05));
        this.tone(65.4, t, 5, "sine", 0.3, 0.1);
        this.noise(t, 2.5, 600, 5000, 0.35, "bandpass", 0.6);
        this.chime();
    }
    /** per-slide arrival cue */
    cue(i) {
        if (!this.ctx || i >= 0)
            return; // muted: they would clash with the songs
        switch (i) {
            case 1: return this.chime();
            case 2: return this.humClicks();
            case 3: return this.swell();
            case 4: return this.ping();
            case 5: return this.subPulse();
            case 6: return this.bell();
            case 7: return this.choir();
            case 8: return this.finale();
        }
    }
}
export const audio = new AudioEngine();
