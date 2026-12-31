import { audio } from "./engine.js";
/* One track can cover several slides; tracks crossfade when the group changes. */
const TRACKS = ["saryarka", "adai", "tiger", "cornfield"];
const BY_SLIDE = [0, 0, 1, 1, 1, 2, 2, 2, 3, 3];
const VOLUME = 0.27; // background level, leaves room for the speaker
const FADE = 2.8;
const level = (slide) => (slide === 9 ? 0.14 : VOLUME); // the last slide is softer
let target = VOLUME;
const buffers = new Map();
let current = null;
let wanted = "";
function load(name) {
    let p = buffers.get(name);
    if (!p) {
        p = fetch(`./music/${name}.mp3`)
            .then((r) => {
            if (!r.ok)
                throw new Error(`music ${name}: ${r.status}`);
            return r.arrayBuffer();
        })
            .then((b) => audio.ctx.decodeAudioData(b));
        p.catch(() => buffers.delete(name));
        buffers.set(name, p);
    }
    return p;
}
export async function playMusic(slide) {
    const c = audio.ctx;
    if (!c)
        return;
    const name = TRACKS[BY_SLIDE[slide] ?? 0];
    target = level(slide);
    if (name === wanted) {
        current?.gain.gain.setTargetAtTime(target, c.currentTime, 0.9);
        return;
    }
    wanted = name;
    try {
        const buffer = await load(name);
        if (wanted !== name)
            return; // the speaker has already moved on
        const t = c.currentTime;
        if (current) {
            current.gain.gain.cancelScheduledValues(t);
            current.gain.gain.setValueAtTime(current.gain.gain.value, t);
            current.gain.gain.linearRampToValueAtTime(0, t + FADE);
            current.src.stop(t + FADE + 0.1);
        }
        const src = c.createBufferSource();
        const gain = c.createGain();
        src.buffer = buffer;
        src.loop = true;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(target, t + FADE);
        src.connect(gain).connect(audio.master);
        src.start(t);
        current = { name, src, gain };
        const next = TRACKS[BY_SLIDE[slide] + 1];
        if (next)
            load(next).catch(() => { });
    }
    catch (e) {
        console.warn(e);
        if (wanted === name)
            wanted = "";
    }
}
