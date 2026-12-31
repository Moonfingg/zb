import * as THREE from "three";
import gsap from "gsap";
export const GOLD = 0xf59e0b;
export const CYAN = 0x00afca;
/* ------------------------------------------------------------------ */
/* canvas textures                                                     */
/* ------------------------------------------------------------------ */
const cache = {};
export function canvasTex(w, h, draw, srgb = true) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c);
    if (srgb)
        t.colorSpace = THREE.SRGBColorSpace;
    return t;
}
export function glowTexture() {
    return (cache.glow ??= canvasTex(128, 128, (g, w, h) => {
        const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        gr.addColorStop(0, "rgba(255,255,255,1)");
        gr.addColorStop(0.25, "rgba(255,255,255,.55)");
        gr.addColorStop(0.6, "rgba(255,255,255,.12)");
        gr.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = gr;
        g.fillRect(0, 0, w, h);
    }));
}
export function streakTexture() {
    return (cache.streak ??= canvasTex(512, 128, (g, w, h) => {
        const lg = g.createLinearGradient(0, 0, w, 0);
        lg.addColorStop(0, "rgba(255,255,255,0)");
        lg.addColorStop(0.5, "rgba(255,255,255,1)");
        lg.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = lg;
        g.fillRect(0, h / 2 - 2, w, 4);
        g.globalAlpha = 0.35;
        g.fillRect(0, h / 2 - 8, w, 16);
        g.globalAlpha = 1;
        const rg = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, h / 2);
        rg.addColorStop(0, "rgba(255,255,255,1)");
        rg.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = rg;
        g.fillRect(w / 2 - h / 2, 0, h, h);
    }));
}
export function beamTexture() {
    return (cache.beam ??= canvasTex(64, 256, (g, w, h) => {
        const lg = g.createLinearGradient(0, 0, w, 0);
        lg.addColorStop(0, "rgba(255,255,255,0)");
        lg.addColorStop(0.5, "rgba(255,255,255,1)");
        lg.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = lg;
        g.fillRect(0, 0, w, h);
        g.globalCompositeOperation = "destination-in";
        const vg = g.createLinearGradient(0, 0, 0, h);
        vg.addColorStop(0, "rgba(255,255,255,0)");
        vg.addColorStop(0.5, "rgba(255,255,255,1)");
        vg.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = vg;
        g.fillRect(0, 0, w, h);
    }));
}
export function glowSprite(color, size, opacity = 1) {
    opacity *= 0.4;
    const m = new THREE.SpriteMaterial({
        map: glowTexture(),
        color,
        transparent: true,
        opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
    });
    const s = new THREE.Sprite(m);
    s.scale.setScalar(size);
    return s;
}
export function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
}
export function wrapLines(g, text, maxW) {
    const words = text.split(" ");
    const lines = [];
    let cur = "";
    for (const w of words) {
        const t = cur ? cur + " " + w : w;
        if (g.measureText(t).width > maxW && cur) {
            lines.push(cur);
            cur = w;
        }
        else
            cur = t;
    }
    if (cur)
        lines.push(cur);
    return lines;
}
function fitFont(g, text, maxW, size, weight, family) {
    let s = size;
    do {
        g.font = `${weight} ${s}px ${family}`;
        s -= 2;
    } while (g.measureText(text).width > maxW && s > 16);
}
const HEAD = "Montserrat, 'Segoe UI', sans-serif";
const BODY = "Inter, 'Segoe UI', sans-serif";
// Real photos: put files in src/assets/photos/<key>.jpg (jpg, jpeg, png, webp), they are picked up at build time
const PHOTOS = {};
const photoUrl = (key) => `./photos/${key}.jpg`;
export function cardTexture(o) {
    const W = o.w ?? 512;
    const H = o.h ?? 704;
    const accent = o.accent ?? "#00afca";
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d");
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    let img = null;
    const draw = () => {
        g.clearRect(0, 0, W, H);
        g.save();
        roundRect(g, 6, 6, W - 12, H - 12, 30);
        const bg = g.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, "rgba(20,30,58,.93)");
        bg.addColorStop(1, "rgba(6,10,26,.96)");
        g.fillStyle = bg;
        g.fill();
        g.clip();
        // photo area
        const px = 22, py = 22, pw = W - 44, ph = H * 0.67;
        g.save();
        roundRect(g, px, py, pw, ph, 20);
        g.clip();
        const rg = g.createRadialGradient(W / 2, py + ph * 0.45, 10, W / 2, py + ph * 0.45, ph * 0.75);
        rg.addColorStop(0, accent + "aa");
        rg.addColorStop(0.6, accent + "33");
        rg.addColorStop(1, "rgba(5,10,25,1)");
        g.fillStyle = rg;
        g.fillRect(px, py, pw, ph);
        if (img) {
            const s = Math.max(pw / img.width, ph / img.height);
            const iw = img.width * s, ih = img.height * s;
            g.drawImage(img, px + (pw - iw) / 2, py + (ph - ih) * 0.2, iw, ih);
        }
        else {
            g.fillStyle = "rgba(255,255,255,.12)";
            g.beginPath();
            g.arc(W / 2, py + ph * 0.38, ph * 0.15, 0, Math.PI * 2);
            g.fill();
            g.beginPath();
            g.ellipse(W / 2, py + ph * 1.0, ph * 0.34, ph * 0.42, 0, Math.PI, 0);
            g.fill();
            g.globalAlpha = 0.9;
            g.font = `${ph * 0.26}px 'Apple Color Emoji','Segoe UI Emoji',sans-serif`;
            g.textAlign = "center";
            g.textBaseline = "middle";
            g.fillText(o.icon ?? "🏅", W / 2, py + ph * 0.45);
            g.globalAlpha = 1;
        }
        const fade = g.createLinearGradient(0, py + ph * 0.6, 0, py + ph);
        fade.addColorStop(0, "rgba(6,10,26,0)");
        fade.addColorStop(1, "rgba(6,10,26,.95)");
        g.fillStyle = fade;
        g.fillRect(px, py, pw, ph);
        g.restore();
        // badge
        if (o.badge) {
            g.font = `700 22px ${HEAD}`;
            const bw = g.measureText(o.badge).width + 34;
            roundRect(g, 38, 38, bw, 38, 19);
            g.fillStyle = "rgba(3,7,18,.75)";
            g.fill();
            g.strokeStyle = accent;
            g.lineWidth = 2;
            g.stroke();
            g.fillStyle = "#fff";
            g.textAlign = "left";
            g.textBaseline = "middle";
            g.fillText(o.badge, 55, 58);
        }
        // texts
        g.textAlign = "center";
        g.textBaseline = "alphabetic";
        g.fillStyle = "#fff";
        fitFont(g, o.title, W - 64, 46, 800, HEAD);
        g.fillText(o.title, W / 2, py + ph + 62);
        if (o.sub) {
            g.fillStyle = "#cbd5e1";
            fitFont(g, o.sub, W - 64, 26, 500, BODY);
            g.fillText(o.sub, W / 2, py + ph + 104);
        }
        g.fillStyle = accent;
        g.fillRect(W / 2 - 40, H - 56, 80, 4);
        g.restore();
        // metallic double frame
        g.save();
        const metal = g.createLinearGradient(0, 0, W, H);
        metal.addColorStop(0, "#fff1c4");
        metal.addColorStop(0.25, accent);
        metal.addColorStop(0.5, "rgba(255,255,255,.25)");
        metal.addColorStop(0.75, accent);
        metal.addColorStop(1, "#fff1c4");
        g.strokeStyle = metal;
        g.lineWidth = 5;
        roundRect(g, 6, 6, W - 12, H - 12, 30);
        g.stroke();
        g.lineWidth = 1.5;
        g.globalAlpha = 0.55;
        roundRect(g, 17, 17, W - 34, H - 34, 22);
        g.stroke();
        g.restore();
        // glass reflection
        g.save();
        roundRect(g, 8, 8, W - 16, H - 16, 28);
        g.clip();
        const shine = g.createLinearGradient(0, 0, W * 0.8, H * 0.55);
        shine.addColorStop(0, "rgba(255,255,255,.14)");
        shine.addColorStop(0.45, "rgba(255,255,255,.03)");
        shine.addColorStop(0.46, "rgba(255,255,255,0)");
        g.fillStyle = shine;
        g.fillRect(0, 0, W, H);
        g.restore();
        tex.needsUpdate = true;
    };
    draw();
    document.fonts?.ready.then(draw);
    const url = o.key ? photoUrl(o.key) : undefined;
    if (url) {
        const im = new Image();
        im.onload = () => {
            img = im;
            draw();
        };
        im.src = url;
    }
    return tex;
}
export function infoTexture(o) {
    const W = o.w ?? 512, H = o.h ?? 900;
    const accent = o.accent ?? "#f59e0b";
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d");
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const draw = () => {
        g.clearRect(0, 0, W, H);
        roundRect(g, 6, 6, W - 12, H - 12, 26);
        const bg = g.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, "rgba(40,60,100,.55)");
        bg.addColorStop(1, "rgba(8,14,34,.78)");
        g.fillStyle = bg;
        g.fill();
        g.save();
        g.clip();
        const sh = g.createLinearGradient(0, 0, W, 0);
        sh.addColorStop(0, "rgba(255,255,255,.14)");
        sh.addColorStop(0.3, "rgba(255,255,255,0)");
        g.fillStyle = sh;
        g.fillRect(0, 0, W, H);
        g.restore();
        roundRect(g, 6, 6, W - 12, H - 12, 26);
        g.strokeStyle = accent;
        g.lineWidth = 3;
        g.shadowColor = accent;
        g.shadowBlur = 16;
        g.stroke();
        g.shadowBlur = 0;
        g.textAlign = "center";
        let y = 70;
        if (o.icon) {
            g.font = `${W * 0.2}px 'Apple Color Emoji','Segoe UI Emoji',sans-serif`;
            g.fillText(o.icon, W / 2, y + 40);
            y += W * 0.2 + 50;
        }
        if (o.kicker) {
            g.fillStyle = accent;
            g.font = `700 22px ${HEAD}`;
            g.fillText(o.kicker.toUpperCase(), W / 2, y);
            y += 52;
        }
        g.fillStyle = "#fff";
        fitFont(g, o.title, W - 60, 48, 800, HEAD);
        g.fillText(o.title, W / 2, y);
        y += 20;
        if (o.big) {
            g.fillStyle = accent;
            g.font = `800 ${W * 0.22}px ${HEAD}`;
            g.fillText(o.big, W / 2, y + W * 0.2);
            y += W * 0.28;
        }
        g.fillStyle = accent;
        g.fillRect(W / 2 - 50, y + 10, 100, 3);
        y += 56;
        g.textAlign = "left";
        g.font = `500 27px ${BODY}`;
        for (const b of o.bullets ?? []) {
            const lines = wrapLines(g, b, W - 120);
            g.fillStyle = accent;
            g.beginPath();
            g.arc(52, y - 9, 6, 0, Math.PI * 2);
            g.fill();
            g.fillStyle = "#e2e8f0";
            for (const l of lines) {
                g.fillText(l, 76, y);
                y += 36;
            }
            y += 14;
        }
        tex.needsUpdate = true;
    };
    draw();
    document.fonts?.ready.then(draw);
    return tex;
}
/* ------------------------------------------------------------------ */
export function makeCard(tex, w, h, glow = 0x00afca) {
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        toneMapped: false,
    }));
    g.add(m);
    const halo = glowSprite(glow, Math.max(w, h) * 1.7, 0.22);
    halo.position.z = -0.08;
    g.add(halo);
    g.userData.plane = m;
    return g;
}
/* text plane with glow */
export function textPlane(text, o = {}) {
    const px = o.px ?? 120;
    const lines = text.split("\n");
    const c = document.createElement("canvas");
    const g = c.getContext("2d");
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
    const draw = () => {
        const font = `${o.weight ?? 800} ${px}px ${o.family ?? HEAD}`;
        g.font = font;
        let mw = 0;
        for (const l of lines)
            mw = Math.max(mw, g.measureText(l).width);
        const pad = px * 0.6;
        c.width = Math.ceil(mw + pad * 2);
        c.height = Math.ceil(lines.length * px * 1.2 + pad * 2);
        g.font = font;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.shadowColor = o.glow ?? "#f59e0b";
        g.shadowBlur = px * 0.35;
        g.fillStyle = o.color ?? "#fff";
        lines.forEach((l, i) => g.fillText(l, c.width / 2, pad + px * 0.6 + i * px * 1.2));
        g.fillText(lines[0], c.width / 2, pad + px * 0.6);
        tex.needsUpdate = true;
        const hh = o.height ?? 1;
        mesh.scale.set((hh * c.width) / c.height, hh, 1);
    };
    draw();
    document.fonts?.ready.then(draw);
    return mesh;
}
export function eachMat(o, fn) {
    o.traverse((c) => {
        const m = c.material;
        if (!m)
            return;
        (Array.isArray(m) ? m : [m]).forEach((mm) => fn(mm));
    });
}
export function setFade(o, v) {
    o.userData.fade = v;
    eachMat(o, (m) => {
        if (m.userData.bo === undefined)
            m.userData.bo = m.opacity;
        if (!m.transparent) {
            m.transparent = true;
            m.needsUpdate = true;
        }
        m.opacity = m.userData.bo * v;
    });
}
export function fadeTo(o, to, dur = 1, delay = 0, ease = "power2.out") {
    const p = { v: o.userData.fade ?? 1 };
    return gsap.to(p, { v: to, duration: dur, delay, ease, onUpdate: () => setFade(o, p.v) });
}
/* ------------------------------------------------------------------ */
export function makePoints(count, spread, color, size = 0.08, opacity = 0.9) {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * spread.x;
        pos[i * 3 + 1] = (Math.random() - 0.5) * spread.y;
        pos[i * 3 + 2] = (Math.random() - 0.5) * spread.z;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
        color,
        size,
        map: glowTexture(),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity,
        sizeAttenuation: true,
        toneMapped: false,
    });
    return new THREE.Points(geo, mat);
}
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp01 = (t) => Math.min(1, Math.max(0, t));
export const smooth = (t) => {
    t = clamp01(t);
    return t * t * (3 - 2 * t);
};
