import * as THREE from "three";
import { canvasTex, GOLD } from "./helpers.js";
/* shared metals */
export function goldMat(env, rough = 0.22, emissive = 0x4a2a00) {
    return new THREE.MeshStandardMaterial({
        color: 0xd8961c,
        metalness: 1,
        roughness: rough + 0.08,
        emissive,
        emissiveIntensity: 0.3,
        envMap: env,
        envMapIntensity: 0.85,
    });
}
export function bronzeMat(env) {
    return new THREE.MeshStandardMaterial({
        color: 0xcd7f4a,
        metalness: 1,
        roughness: 0.32,
        emissive: 0x2a1204,
        emissiveIntensity: 0.5,
        envMap: env,
        envMapIntensity: 1.5,
    });
}
/* ------------------------------------------------------------------ */
/* Olympic-style rings (all gold, hologram wire overlay)                */
/* ------------------------------------------------------------------ */
export function makeRings(env) {
    const g = new THREE.Group();
    const mat = goldMat(env, 0.18);
    const wire = new THREE.MeshBasicMaterial({
        color: 0x00e5ff,
        wireframe: true,
        transparent: true,
        opacity: 0.07,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
    });
    const pos = [
        [-2.3, 0.55],
        [0, 0.55],
        [2.3, 0.55],
        [-1.15, -0.55],
        [1.15, -0.55],
    ];
    pos.forEach(([x, y], i) => {
        const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.085, 28, 120), mat);
        r.position.set(x, y, 0);
        r.rotation.y = (i % 2 ? -1 : 1) * 0.22;
        const w = new THREE.Mesh(new THREE.TorusGeometry(1, 0.13, 8, 64), wire);
        r.add(w);
        g.add(r);
    });
    return g;
}
/* ------------------------------------------------------------------ */
/* Medal                                                               */
/* ------------------------------------------------------------------ */
export function makeMedal(env, kind, r = 1, line1 = "PARIS", line2 = "2024") {
    const isGold = kind === "gold";
    const stops = isGold
        ? ["#fff3b0", "#fbbf24", "#b45309"]
        : ["#f6c8a0", "#c9773a", "#6b3410"];
    const tex = canvasTex(512, 512, (g, w, h) => {
        const rg = g.createRadialGradient(w * 0.4, h * 0.35, 20, w / 2, h / 2, w * 0.6);
        rg.addColorStop(0, stops[0]);
        rg.addColorStop(0.55, stops[1]);
        rg.addColorStop(1, stops[2]);
        g.fillStyle = rg;
        g.fillRect(0, 0, w, h);
        g.strokeStyle = "rgba(60,30,0,.55)";
        for (let i = 0; i < 9; i++) {
            g.lineWidth = i % 3 === 0 ? 5 : 2;
            g.beginPath();
            g.arc(w / 2, h / 2, 236 - i * 12, 0, Math.PI * 2);
            g.stroke();
        }
        g.strokeStyle = "rgba(255,255,255,.18)";
        g.lineWidth = 1.5;
        for (let i = 0; i < 90; i++) {
            const a = (i / 90) * Math.PI * 2;
            g.beginPath();
            g.moveTo(w / 2 + Math.cos(a) * 120, h / 2 + Math.sin(a) * 120);
            g.lineTo(w / 2 + Math.cos(a) * 150, h / 2 + Math.sin(a) * 150);
            g.stroke();
        }
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = "800 66px Montserrat, sans-serif";
        g.fillStyle = "rgba(255,255,255,.55)";
        g.fillText(line1, w / 2 - 2, h / 2 - 38);
        g.fillStyle = "rgba(70,32,0,.9)";
        g.fillText(line1, w / 2, h / 2 - 36);
        g.font = "800 108px Montserrat, sans-serif";
        g.fillStyle = "rgba(255,255,255,.5)";
        g.fillText(line2, w / 2 - 2, h / 2 + 52);
        g.fillStyle = "rgba(70,32,0,.9)";
        g.fillText(line2, w / 2, h / 2 + 54);
    }, true);
    const face = new THREE.MeshStandardMaterial({
        map: tex,
        bumpMap: tex,
        bumpScale: 1.2,
        color: 0xc8c8c8,
        metalness: 0.9,
        roughness: 0.34,
        envMap: env,
        envMapIntensity: 0.7,
        emissive: isGold ? 0x5a3500 : 0x2a1204,
        emissiveIntensity: 0.12,
    });
    const metal = isGold ? goldMat(env, 0.2) : bronzeMat(env);
    const g = new THREE.Group();
    const t = 0.16 * r;
    const front = new THREE.Mesh(new THREE.CircleGeometry(r, 72), face);
    front.position.z = t / 2;
    const back = new THREE.Mesh(new THREE.CircleGeometry(r, 72), face);
    back.rotation.y = Math.PI;
    back.position.z = -t / 2;
    const side = new THREE.Mesh(new THREE.CylinderGeometry(r, r, t, 72, 1, true), metal);
    side.rotation.x = Math.PI / 2;
    const rimF = new THREE.Mesh(new THREE.TorusGeometry(r * 0.97, 0.05 * r, 16, 96), metal);
    rimF.position.z = t / 2;
    const rimB = rimF.clone();
    rimB.position.z = -t / 2;
    g.add(front, back, side, rimF, rimB);
    // ribbon
    const rib = canvasTex(64, 64, (c, w, h) => {
        c.fillStyle = "#00afca";
        c.fillRect(0, 0, w, h);
        c.fillStyle = "#fbbf24";
        c.fillRect(w * 0.4, 0, w * 0.2, h);
    }, true);
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.5 * r, 1.8 * r, 0.03), new THREE.MeshStandardMaterial({ map: rib, roughness: 0.5, metalness: 0.1, side: THREE.DoubleSide }));
    ribbon.position.y = r + 0.85 * r;
    ribbon.position.z = -0.02;
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.14 * r, 0.035 * r, 12, 32), metal);
    loop.position.y = r + 0.02;
    g.add(ribbon, loop);
    return g;
}
/* ------------------------------------------------------------------ */
export function makeTrophy(env) {
    const mat = goldMat(env, 0.2);
    mat.side = THREE.DoubleSide;
    const pts = [
        [0.001, 0],
        [0.5, 0],
        [0.52, 0.08],
        [0.4, 0.14],
        [0.3, 0.16],
        [0.3, 0.24],
        [0.12, 0.34],
        [0.1, 0.6],
        [0.2, 0.7],
        [0.32, 0.8],
        [0.48, 1.1],
        [0.56, 1.45],
        [0.5, 1.5],
        [0.44, 1.45],
        [0.38, 1.1],
        [0.25, 0.92],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 48), mat));
    for (const s of [-1, 1]) {
        const h = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.035, 12, 32, Math.PI * 1.2), mat);
        h.position.set(s * 0.55, 1.1, 0);
        h.rotation.z = s > 0 ? -Math.PI * 0.6 : Math.PI * 0.6 - Math.PI * 0.2 + Math.PI;
        h.rotation.z = s > 0 ? -Math.PI / 2 - 0.5 : Math.PI / 2 - 0.7;
        g.add(h);
    }
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.18, 32), new THREE.MeshStandardMaterial({ color: 0x1b1308, metalness: 0.7, roughness: 0.4 }));
    plinth.position.y = -0.09;
    g.add(plinth);
    return g;
}
/* ------------------------------------------------------------------ */
export function makeBelt(env, label = "") {
    const g = new THREE.Group();
    const gold = goldMat(env, 0.2);
    const strap = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.34, 0.06), new THREE.MeshStandardMaterial({ color: 0x120c06, roughness: 0.55, metalness: 0.2 }));
    g.add(strap);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.09, 8), gold);
    plate.rotation.x = Math.PI / 2;
    plate.position.z = 0.04;
    g.add(plate);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.04, 12, 40), gold);
    ring.position.z = 0.1;
    g.add(ring);
    const jewel = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 20), new THREE.MeshStandardMaterial({ color: 0x00afca, emissive: 0x00afca, emissiveIntensity: 1.2, roughness: 0.2 }));
    jewel.position.z = 0.12;
    jewel.scale.z = 0.5;
    g.add(jewel);
    for (const s of [-1, 1]) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.07), gold);
        p.position.set(s * 0.95, 0, 0.04);
        g.add(p);
        const p2 = p.clone();
        p2.position.x = s * 1.5;
        p2.scale.set(0.7, 0.8, 1);
        g.add(p2);
    }
    if (label) {
        const t = canvasTex(256, 64, (c, w, h) => {
            c.font = "800 38px Montserrat, sans-serif";
            c.textAlign = "center";
            c.textBaseline = "middle";
            c.fillStyle = "#fbbf24";
            c.fillText(label, w / 2, h / 2);
        });
        const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.22), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
        lab.position.set(0, -0.3, 0.2);
        g.add(lab);
    }
    return g;
}
/* ------------------------------------------------------------------ */
export function makeGlove(env) {
    const mat = goldMat(env, 0.28, 0x6b3d00);
    const g = new THREE.Group();
    const fist = new THREE.Mesh(new THREE.SphereGeometry(0.5, 40, 32), mat);
    fist.scale.set(1.15, 1, 0.9);
    fist.position.x = 0.1;
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.62, 32), mat);
    cuff.rotation.z = Math.PI / 2;
    cuff.position.x = -0.55;
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.05, 12, 40), mat);
    band.rotation.y = Math.PI / 2;
    band.position.x = -0.3;
    const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 20), mat);
    thumb.scale.set(1.5, 0.8, 0.9);
    thumb.position.set(0.0, 0.38, 0.25);
    thumb.rotation.z = -0.3;
    const knuck = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.015, 8, 40, Math.PI), mat);
    knuck.rotation.y = Math.PI / 2;
    knuck.position.set(0.28, 0.0, 0);
    g.add(fist, cuff, band, thumb, knuck);
    return g;
}
export const GOLD_HEX = GOLD;
