import * as THREE from "three";
import gsap from "gsap";
import { CYAN, GOLD, cardTexture, fadeTo, glowSprite, glowTexture, infoTexture, lerp, makeCard, makePoints, setFade, } from "./helpers.js";
import { ATHLETES } from "./athletes.js";
import { makeEarth } from "./earth.js";
import { makeBelt, makeGlove, makeTrophy } from "./models.js";
/* ================================================================== */
/* 7. BOXING – two glass steles & golden gloves                         */
/* ================================================================== */
export const buildBoxing = (ctx) => {
    const group = new THREE.Group();
    const content = new THREE.Group();
    group.add(content);
    const glass = new THREE.MeshPhysicalMaterial({
        color: 0x9fd8ff,
        transparent: true,
        opacity: 0.12,
        roughness: 0.05,
        metalness: 0,
        clearcoat: 1,
        envMap: ctx.env,
        envMapIntensity: 2,
        depthWrite: false,
    });
    const mkStele = (tex, accent) => {
        const g = new THREE.Group();
        const box = new THREE.BoxGeometry(2.4, 3.5, 0.16);
        g.add(new THREE.Mesh(box, glass));
        g.add(new THREE.LineSegments(new THREE.EdgesGeometry(box), new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.9, toneMapped: false })));
        const info = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 3.4), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
        info.position.z = 0.1;
        g.add(info);
        const halo = glowSprite(accent, 7, 0.2);
        halo.position.z = -0.4;
        g.add(halo);
        return g;
    };
    const left = new THREE.Group();
    left.add(mkStele(infoTexture({
        w: 512,
        h: 760,
        kicker: "GGG • Бокс",
        title: "Геннадий Головкин",
        bullets: ["Серебро Олимпиады-2004", "Чемпион мира 2003 (любители)", "Пояса WBA, IBF, IBO, WBC"],
        accent: "#f59e0b",
    }), GOLD));
    const belts = new THREE.Group();
    ["WBA", "IBF", "IBO"].forEach((n, i) => {
        const bl = makeBelt(ctx.env, n);
        bl.scale.setScalar(0.5);
        bl.position.set(0, -2.35 - i * 0.3, 0.25);
        bl.rotation.x = -0.25;
        belts.add(bl);
    });
    left.add(belts);
    const right = new THREE.Group();
    right.add(mkStele(infoTexture({
        w: 512,
        h: 760,
        kicker: "Бокс",
        title: "Серик Сапиев",
        bullets: ["Олимпийский чемпион 2012", "Обладатель Кубка Вэла Баркера — лучшему боксёру Игр"],
        accent: "#00afca",
    }), CYAN));
    const cup = makeTrophy(ctx.env);
    cup.scale.setScalar(0.95);
    cup.position.set(0, -3.35, 0.3);
    right.add(cup);
    content.add(left, right);
    // gloves
    const gloves = new THREE.Group();
    const gl = makeGlove(ctx.env);
    const gr = makeGlove(ctx.env);
    gr.scale.x = -1;
    gloves.add(gl, gr);
    const gloveGlow = glowSprite(GOLD, 4.5, 0.35);
    gloves.add(gloveGlow);
    content.add(gloves);
    const sparks = makePoints(80, { x: 4, y: 2, z: 2 }, 0xffd27a, 0.07, 0.9);
    gloves.add(sparks);
    const side = { x: 4.6 };
    const b = {
        group,
        content,
        layout: { desktop: { x: 0, y: 0, s: 1 }, mobile: { x: 0, y: 0, s: 1 } },
        tint: [0xb45309, 0x00afca],
        camDuration: 2.4,
        camEase: "power2.out",
        cam(t, time, out) {
            const sw = Math.sin(time * 0.45) * (ctx.mobile ? 0.8 : 1.7);
            out.pos.set(sw, lerp(1.2, 0.2, t), lerp(15, ctx.mobile ? 10.5 : 9, t));
            out.look.set(sw * 0.35, ctx.mobile ? -1.2 : 0, 0);
        },
        onLayout(mobile) {
            if (mobile) {
                side.x = 1.55;
                left.scale.setScalar(0.42);
                right.scale.setScalar(0.42);
                left.position.set(-side.x, -3.3, 0);
                right.position.set(side.x, -3.3, 0);
                gloves.scale.setScalar(0.38);
                gloves.position.set(0, -4.6, 0.8);
            }
            else {
                side.x = 4.7;
                left.scale.setScalar(1);
                right.scale.setScalar(1);
                left.position.set(-side.x, 0.4, -0.5);
                right.position.set(side.x, 0.4, -0.5);
                gloves.scale.setScalar(0.9);
                gloves.position.set(0, -2.5, 0.4);
            }
        },
        enter() {
            // double light slide from deep space
            const mobile = ctx.mobile;
            const ty = mobile ? -3.3 : 0.4;
            left.position.set(-side.x * 3.5, ty, -30);
            right.position.set(side.x * 3.5, ty, -30);
            gsap.to(left.position, { x: -side.x, y: ty, z: mobile ? 0 : -0.5, duration: 2, ease: "power3.out" });
            gsap.to(right.position, { x: side.x, y: ty, z: mobile ? 0 : -0.5, duration: 2, ease: "power3.out" });
            setFade(left, 0);
            setFade(right, 0);
            fadeTo(left, 1, 1.6);
            fadeTo(right, 1, 1.6, 0.1);
            gloves.scale.setScalar(0.01);
            gsap.to(gloves.scale, { x: mobile ? 0.38 : 0.9, y: mobile ? 0.38 : 0.9, z: mobile ? 0.38 : 0.9, duration: 1.6, delay: 0.9, ease: "back.out(1.6)" });
            ctx.pulse(0.6);
        },
        leave() { },
        update(time) {
            const tap = Math.abs(Math.sin(time * 1.2));
            const d = 0.95 - tap * 0.18;
            gl.position.set(-d, Math.sin(time * 1.1) * 0.08, 0);
            gr.position.set(d, Math.sin(time * 1.1 + 1) * 0.08, 0);
            gl.rotation.z = -0.15 + tap * 0.05;
            gr.rotation.z = 0.15 - tap * 0.05;
            gloveGlow.material.opacity = 0.22 + tap * 0.35;
            sparks.rotation.z = time * 0.1;
            belts.rotation.y = Math.sin(time * 0.6) * 0.25;
            cup.rotation.y = time * 0.7;
        },
    };
    return b;
};
/* ================================================================== */
/* 8. HALL OF GLORY                                                    */
/* ================================================================== */
export const buildHall = (ctx) => {
    const group = new THREE.Group();
    const content = new THREE.Group();
    group.add(content);
    const R = 6.8;
    const lineMat = (c, o) => new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const arcLine = (r, c, o) => {
        const pts = [];
        for (let i = 0; i <= 90; i++) {
            const a = (i / 90) * Math.PI;
            pts.push(new THREE.Vector3(Math.cos(a) * r, -0.99, -Math.sin(a) * r));
        }
        return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat(c, o));
    };
    const floor = new THREE.Mesh(new THREE.RingGeometry(R - 1.4, R + 1.4, 96, 1, 0, Math.PI), new THREE.MeshBasicMaterial({ color: 0x0a3a50, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1;
    content.add(floor, arcLine(R - 1.4, CYAN, 0.8), arcLine(R + 1.4, GOLD, 0.8), arcLine(R, 0xffffff, 0.5));
    const order = ["next", "jirov", "sapiyev", "golovkin", "yeleussinov", "next", "next"];
    const slots = order.map((k, i) => {
        const a = lerp(-1.25, 1.25, i / (order.length - 1));
        const s = new THREE.Group();
        s.position.set(Math.sin(a) * R, 0, -Math.cos(a) * R + 1.2);
        s.rotation.y = -a;
        const isNext = k === "next";
        const card = makeCard(cardTexture(ATHLETES[k]), 1.55, 2.13, isNext ? 0x64748b : i === 3 ? GOLD : CYAN);
        card.position.y = 1.2;
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.78, 0.7, 36), new THREE.MeshStandardMaterial({ color: 0x0e1730, metalness: 0.8, roughness: 0.3, envMap: ctx.env, envMapIntensity: 0.8 }));
        ped.position.y = -0.65;
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.02, 8, 64), new THREE.MeshBasicMaterial({ color: isNext ? 0x64748b : GOLD, toneMapped: false }));
        ring.rotation.x = Math.PI / 2;
        ring.position.y = -0.3;
        s.add(card, ped, ring);
        if (i === 3)
            s.scale.setScalar(1.18);
        s.userData.card = card;
        content.add(s);
        return s;
    });
    // golden bullet-time sparks
    const N = 420;
    const sparks = makePoints(N, { x: 26, y: 9, z: 18 }, 0xffc94d, 0.11, 1);
    sparks.position.set(0, 1.5, -3);
    const vel = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
        vel[i * 3] = 0.6 + Math.random() * 1.4;
        vel[i * 3 + 1] = (Math.random() - 0.3) * 0.7;
        vel[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
    }
    const sparks2 = makePoints(160, { x: 26, y: 9, z: 18 }, 0x66e6ff, 0.08, 0.8);
    sparks2.position.copy(sparks.position);
    content.add(sparks, sparks2);
    let ts = 0.1;
    let pulse = 0;
    let nextPulse = 2;
    const wave = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 128), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    wave.rotation.x = -Math.PI / 2;
    wave.position.y = -0.98;
    content.add(wave);
    const fire = () => {
        pulse = 1;
        const m = wave.material;
        wave.scale.setScalar(1);
        m.opacity = 0.9;
        gsap.to(wave.scale, { x: R + 2, y: R + 2, z: 1, duration: 2.5, ease: "power2.out" });
        gsap.to(m, { opacity: 0, duration: 2.5 });
        ctx.pulse(0.5);
    };
    const b = {
        group,
        content,
        layout: { desktop: { x: 0, y: -2.3, s: 1.25 }, mobile: { x: 0, y: -2.2, s: 0.9 } },
        tint: [0xf59e0b, 0x1e3a8a],
        camDuration: 10,
        camEase: "power1.out",
        cam(t, time, out) {
            const az = lerp(-0.25, 0.25, t);
            const r = lerp(3.4, ctx.mobile ? 15 : 12.5, t);
            out.pos.set(Math.sin(az) * r + Math.sin(time * 0.2) * 0.3, lerp(0.7, 3.6, t), Math.cos(az) * r + 1);
            out.look.set(0, lerp(1, ctx.mobile ? 3.4 : 4.4, t), -3.5);
            out.fov = lerp(0, 26, t);
        },
        enter() {
            slots.forEach((s, i) => {
                const c = s.userData.card;
                setFade(c, 0);
                fadeTo(c, 1, 1, 0.3 + Math.abs(i - 3) * 0.2);
                c.position.y = 3;
                gsap.to(c.position, { y: 1.2, duration: 1.4, delay: 0.3 + Math.abs(i - 3) * 0.2, ease: "power3.out" });
            });
            nextPulse = 1.5;
        },
        leave() { },
        update(time, dt) {
            nextPulse -= dt;
            if (nextPulse <= 0) {
                fire();
                nextPulse = 5;
            }
            pulse *= Math.exp(-dt * 2);
            ts = 0.07 + pulse * 1.6;
            for (const [pts, k] of [
                [sparks, 1],
                [sparks2, 0.7],
            ]) {
                const pos = pts.geometry.attributes.position;
                const n = pos.count;
                for (let i = 0; i < n; i++) {
                    let x = pos.getX(i) + vel[i * 3] * dt * ts * k;
                    const y = pos.getY(i) + vel[i * 3 + 1] * dt * ts * k;
                    const z = pos.getZ(i) + vel[i * 3 + 2] * dt * ts * k;
                    if (x > 13)
                        x -= 26;
                    pos.setXYZ(i, x, y, z);
                }
                pos.needsUpdate = true;
            }
            slots.forEach((s, i) => {
                const c = s.userData.card;
                c.rotation.z = Math.sin(time * 0.6 + i) * 0.02;
            });
        },
    };
    return b;
};
/* ================================================================== */
/* 9. GRAND FINALE – Kazakhstan constellation & golden eagle             */
/* ================================================================== */
const KZ = [
    [50.5, 51.6], [53, 51.5], [57.9, 50.6], [57, 51.1], [60, 50.8], [61.4, 50.8], [61.6, 53], [65, 54.2], [68, 54.9],
    [70.5, 55.3], [73.5, 54], [76.5, 54.1], [78.5, 52.5], [80, 50.9], [82.5, 51], [84, 50], [85.5, 49.6], [87.3, 49.1],
    [86.5, 48], [85.5, 47.1], [83, 47.2], [82.2, 45.4], [80.5, 45], [80.2, 42.9], [78, 41.4], [75, 42.9], [73.5, 42.5],
    [71.5, 42.8], [70.5, 41.5], [69, 41.3], [68, 42.5], [66, 42], [66, 43.4], [63.5, 43.6], [61, 44.2], [58.5, 45.5],
    [56, 45], [55, 44.4], [53, 42.2], [51.5, 43], [50.5, 44.5], [51.5, 45.5], [53, 47.9], [51.5, 47], [49.5, 46.5],
    [48, 47.2], [47, 48.5], [46.8, 49.2], [48, 50.5],
];
function inside(pt, poly) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [xi, yi] = poly[i], [xj, yj] = poly[j];
        if (yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi)
            c = !c;
    }
    return c;
}
export const buildFinale = (ctx) => {
    const group = new THREE.Group();
    const content = new THREE.Group();
    group.add(content);
    const mkConst = (pts, segArr, color, size, lineO = 0.55) => {
        const g = new THREE.Group();
        const pg = new THREE.BufferGeometry().setFromPoints(pts);
        g.add(new THREE.Points(pg, new THREE.PointsMaterial({ color, size, map: glowTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })));
        const lg = new THREE.BufferGeometry();
        lg.setAttribute("position", new THREE.Float32BufferAttribute(segArr, 3));
        g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color, transparent: true, opacity: lineO, blending: THREE.AdditiveBlending, toneMapped: false })));
        return g;
    };
    // the Earth replaces the blue constellation
    const earth = makeEarth(6.2);
    earth.group.rotation.x = 0.6;
    const planet = new THREE.Group();
    planet.add(earth.group);
    planet.position.set(ctx.mobile ? 0 : -7, 0.6, -3.2);
    const orbit = new THREE.Group();
    orbit.rotation.set(1.25, 0.25, 0);
    const orbitPts = Array.from({ length: 181 }, (_, i) => {
        const a = (i / 180) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(a) * 7.9, Math.sin(a) * 7.9, 0);
    });
    orbit.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(orbitPts), new THREE.LineBasicMaterial({ color: 0xffc247, transparent: true, opacity: 0.35 })));
    const satellite = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe3a0 }));
    orbit.add(satellite);
    planet.add(orbit);
    content.add(planet);
    // golden eagle constellation
    const wing = (dir) => {
        const P = [
            [0, 0], [1.05, 0.4], [2.15, 0.7], [2.3, 0.1], [2.05, -0.4], [1.6, -0.8], [0.95, -0.9], [0.3, -0.85],
        ];
        const pts = P.map(([x, y]) => new THREE.Vector3(x * dir, y, 0));
        const sg = [];
        for (let i = 0; i < P.length - 1; i++)
            sg.push(pts[i].x, pts[i].y, 0, pts[i + 1].x, pts[i + 1].y, 0);
        sg.push(pts[1].x, pts[1].y, 0, pts[6].x, pts[6].y, 0, pts[2].x, pts[2].y, 0, pts[5].x, pts[5].y, 0);
        const g = mkConst(pts, sg, 0xffc247, 0.2, 0.85);
        return g;
    };
    const eagle = new THREE.Group();
    const wl = new THREE.Group();
    const wr = new THREE.Group();
    wl.add(wing(-1));
    wr.add(wing(1));
    wl.position.set(-0.2, 0.45, 0);
    wr.position.set(0.2, 0.45, 0);
    const bodyPts = [[0, 1.0], [0, 0.75], [0, 0.2], [0, -0.5], [0, -1.1], [-0.3, -1.6], [0, -1.7], [0.3, -1.6], [0.15, 0.9]].map(([x, y]) => new THREE.Vector3(x, y, 0));
    const bodySeg = [];
    const be = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [4, 7], [0, 8]];
    be.forEach(([a, c]) => bodySeg.push(bodyPts[a].x, bodyPts[a].y, 0, bodyPts[c].x, bodyPts[c].y, 0));
    eagle.add(mkConst(bodyPts, bodySeg, 0xffc247, 0.2, 0.85), wl, wr);
    eagle.position.set(0, 5.6, 0.5);
    eagle.scale.setScalar(0.8);
    const eagleGlow = glowSprite(GOLD, 8, 0.3);
    eagleGlow.position.copy(eagle.position);
    content.add(eagle, eagleGlow);
    // on wide screens the planet and eagle sit to the left of the text card
    const placeLeft = (mobile) => {
        planet.position.x = eagle.position.x = eagleGlow.position.x = mobile ? 0 : -7;
    };
    placeLeft(ctx.mobile);
    eagle.position.y = 7.6;
    // fireworks
    const M = 1600;
    const fpos = new Float32Array(M * 3).fill(9999);
    const fcol = new Float32Array(M * 3);
    const fvel = new Float32Array(M * 3);
    const flife = new Float32Array(M);
    const fmax = new Float32Array(M);
    const fbase = new Float32Array(M * 3);
    const fgeo = new THREE.BufferGeometry();
    fgeo.setAttribute("position", new THREE.BufferAttribute(fpos, 3));
    fgeo.setAttribute("color", new THREE.BufferAttribute(fcol, 3));
    const fw = new THREE.Points(fgeo, new THREE.PointsMaterial({ size: 0.16, map: glowTexture(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    fw.frustumCulled = false;
    content.add(fw);
    let cursor = 0;
    const palette = [new THREE.Color(0xffc247), new THREE.Color(0x40e0f0), new THREE.Color(0xffffff), new THREE.Color(0xffe08a)];
    const burst = (cx, cy, cz, n = 70) => {
        const col = palette[Math.floor(Math.random() * palette.length)];
        const col2 = palette[Math.floor(Math.random() * palette.length)];
        for (let k = 0; k < n; k++) {
            const i = cursor++ % M;
            const u = Math.random() * 2 - 1;
            const a = Math.random() * Math.PI * 2;
            const s = 1.5 + Math.random() * 3.2;
            const q = Math.sqrt(1 - u * u);
            fpos[i * 3] = cx;
            fpos[i * 3 + 1] = cy;
            fpos[i * 3 + 2] = cz;
            fvel[i * 3] = Math.cos(a) * q * s;
            fvel[i * 3 + 1] = u * s;
            fvel[i * 3 + 2] = Math.sin(a) * q * s * 0.5;
            const c = Math.random() < 0.7 ? col : col2;
            fbase[i * 3] = c.r;
            fbase[i * 3 + 1] = c.g;
            fbase[i * 3 + 2] = c.b;
            flife[i] = fmax[i] = 1.4 + Math.random() * 1.3;
        }
    };
    let active = false;
    let timer = 0;
    const b = {
        group,
        content,
        layout: { desktop: { x: 0, y: -0.2, s: 1 }, mobile: { x: 0, y: -0.3, s: 0.82 } },
        tint: [0xf59e0b, 0x00afca],
        camDuration: 12,
        camEase: "power2.out",
        cam(t, time, out) {
            out.pos.set(Math.sin(time * 0.15) * 0.6, lerp(0.6, 3.2, t), lerp(7.5, ctx.mobile ? 19 : 16, t));
            out.look.set(0, lerp(0, 0.9, t), 0);
            out.fov = lerp(-8, 6, t);
        },
        onLayout: placeLeft,
        enter() {
            active = true;
            timer = 0;
            ctx.pulse(2);
            for (let i = 0; i < 7; i++)
                gsap.delayedCall(0.15 + i * 0.22, () => {
                    if (active)
                        burst((Math.random() - 0.5) * 14, (Math.random() - 0.3) * 6, -1 - Math.random() * 2, 80);
                });
            // cinematic arrival: the planet rises from deep space and turns to Kazakhstan
            gsap.fromTo(planet.position, { y: -5, z: -16 }, { y: 0.6, z: -3.2, duration: 4.5, ease: "power3.out", overwrite: true });
            gsap.fromTo(planet.scale, { x: 0.35, y: 0.35, z: 0.35 }, { x: 1, y: 1, z: 1, duration: 4.5, ease: "power3.out", overwrite: true });
            gsap.fromTo(earth.group.rotation, { x: 0.6, y: -4.2 }, { x: 0.6, y: 0, duration: 6, ease: "power2.out", overwrite: true });
            setFade(eagle, 0);
            fadeTo(eagle, 1, 3, 1);
        },
        leave() {
            active = false;
        },
        update(time, dt) {
            if (active) {
                timer -= dt;
                if (timer <= 0) {
                    timer = 0.55 + Math.random() * 0.7;
                    burst((Math.random() - 0.5) * 15, (Math.random() - 0.2) * 7, -1 - Math.random() * 3);
                }
            }
            for (let i = 0; i < M; i++) {
                if (flife[i] <= 0)
                    continue;
                flife[i] -= dt;
                const l = Math.max(0, flife[i] / fmax[i]);
                fvel[i * 3 + 1] -= 1.6 * dt;
                fvel[i * 3] *= 0.992;
                fpos[i * 3] += fvel[i * 3] * dt;
                fpos[i * 3 + 1] += fvel[i * 3 + 1] * dt;
                fpos[i * 3 + 2] += fvel[i * 3 + 2] * dt;
                const f = l * l;
                fcol[i * 3] = fbase[i * 3] * f;
                fcol[i * 3 + 1] = fbase[i * 3 + 1] * f;
                fcol[i * 3 + 2] = fbase[i * 3 + 2] * f;
                if (flife[i] <= 0)
                    fpos[i * 3 + 1] = 9999;
            }
            fgeo.attributes.position.needsUpdate = true;
            fgeo.attributes.color.needsUpdate = true;
            const flap = Math.sin(time * 1.6) * 0.18;
            wl.rotation.z = -flap;
            wr.rotation.z = flap;
            eagle.position.y = 7.6 + Math.sin(time * 0.8) * 0.15;
            eagleGlow.position.y = eagle.position.y;
            earth.update(time);
            satellite.position.set(Math.cos(time * 0.5) * 7.9, Math.sin(time * 0.5) * 7.9, 0);
        },
    };
    return b;
};
