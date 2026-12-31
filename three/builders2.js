import * as THREE from "three";
import gsap from "gsap";
import { CYAN, GOLD, canvasTex, cardTexture, clamp01, fadeTo, glowSprite, infoTexture, lerp, makeCard, makePoints, setFade, smooth, streakTexture, textPlane, } from "./helpers.js";
import { ATHLETES } from "./athletes.js";
import { makeEarth } from "./earth.js";
import { makeMedal, goldMat } from "./models.js";
/* ================================================================== */
/* 4. PARIS 2024                                                       */
/* ================================================================== */
export const buildParis = (ctx) => {
    const group = new THREE.Group();
    const content = new THREE.Group();
    group.add(content);
    const gold = makeMedal(ctx.env, "gold", 1.2, "PARIS", "2024");
    gold.position.set(-0.2, 0.3, 0);
    const bronze = makeMedal(ctx.env, "bronze", 0.85, "PARIS", "2024");
    bronze.position.set(1.8, -0.5, -0.4);
    content.add(gold, bronze);
    const goldHalo = glowSprite(GOLD, 5, 0.1);
    goldHalo.position.set(-0.2, 0.3, -0.5);
    content.add(goldHalo);
    // portrait on a pedestal
    const portrait = makeCard(cardTexture(ATHLETES.smetov), 1.5, 2.06, GOLD);
    portrait.position.set(-2.7, 0.7, 0);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.9, 1.1, 40), new THREE.MeshStandardMaterial({ color: 0x0e1730, metalness: 0.8, roughness: 0.3, envMap: ctx.env, envMapIntensity: 0.8 }));
    ped.position.set(-2.7, -1.75, 0);
    const pedRing = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.025, 8, 64), new THREE.MeshBasicMaterial({ color: GOLD, toneMapped: false }));
    pedRing.rotation.x = Math.PI / 2;
    pedRing.position.set(-2.7, -1.2, 0);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.5, 5.6, 40, 1, true), new THREE.MeshBasicMaterial({
        color: 0xffe3a0,
        transparent: true,
        opacity: 0.045,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
    }));
    cone.position.set(-2.7, 1.6, 0);
    content.add(portrait, ped, pedRing, cone);
    // golden space rain
    const N = 520;
    const rain = makePoints(N, { x: 14, y: 10, z: 6 }, 0xffc94d, 0.1, 0.95);
    rain.position.set(-0.5, 1, 0);
    const speeds = new Float32Array(N).map(() => 0.3 + Math.random() * 0.9);
    content.add(rain);
    // lens flare
    const flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: streakTexture(), color: 0xffe9b0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    flare.position.set(-0.2, 0.3, 0.6);
    const flareCore = glowSprite(0xfff1c2, 1, 0);
    flareCore.position.copy(flare.position);
    content.add(flare, flareCore);
    const mw = new THREE.Vector3();
    const b = {
        group,
        content,
        layout: { desktop: { x: 0, y: 0, s: 1 }, mobile: { x: 0, y: 1.55, s: 0.58 } },
        tint: [0xf59e0b, 0x7c3aed],
        camDuration: 4.2,
        camEase: "none",
        cam(t, time, out) {
            const s = content.scale.x;
            mw.copy(gold.position).multiplyScalar(s).add(content.position);
            const a = smooth(clamp01(t / 0.5));
            const p = smooth(clamp01((t - 0.45) / 0.55));
            const shift = ctx.mobile ? 0.6 : 1.9;
            const closeZ = 3.6 * s;
            const zx = lerp(lerp(mw.x + 0.3, mw.x, a), shift, p);
            const zz = lerp(lerp(16, closeZ, a), ctx.mobile ? 8.5 : 8, p);
            out.pos.set(zx + Math.sin(time * 0.4) * 0.1, lerp(mw.y, ctx.mobile ? 0.2 : 0.4, p), zz);
            out.look.set(lerp(mw.x, shift, p), lerp(mw.y, ctx.mobile ? 0.3 : 0.1, p), 0);
        },
        enter() {
            ctx.flash("gold");
            ctx.pulse(1.4);
            const fm = flare.material;
            fm.opacity = 1;
            flare.scale.set(3, 0.6, 1);
            gsap.to(flare.scale, { x: 26, y: 4, duration: 1.4, ease: "power3.out" });
            gsap.to(fm, { opacity: 0, duration: 1.6, ease: "power2.in" });
            const cm = flareCore.material;
            cm.opacity = 1;
            flareCore.scale.setScalar(2);
            gsap.to(flareCore.scale, { x: 12, y: 12, duration: 1.2, ease: "power2.out" });
            gsap.to(cm, { opacity: 0, duration: 1.3 });
            gold.scale.setScalar(0.2);
            bronze.scale.setScalar(0.2);
            gsap.to(gold.scale, { x: 1, y: 1, z: 1, duration: 1.6, ease: "back.out(1.4)" });
            gsap.to(bronze.scale, { x: 1, y: 1, z: 1, duration: 1.6, delay: 0.3, ease: "back.out(1.4)" });
            setFade(portrait, 0);
            fadeTo(portrait, 1, 1.6, 1.2);
            setFade(cone, 0);
            fadeTo(cone, 1, 2, 1);
        },
        leave() { },
        update(time, dt) {
            gold.rotation.y = Math.sin(time * 0.6) * 0.55;
            gold.rotation.x = Math.sin(time * 0.45) * 0.1;
            gold.position.y = 0.3 + Math.sin(time * 0.9) * 0.1;
            bronze.rotation.y = Math.sin(time * 0.5 + 1) * 0.6;
            bronze.position.y = -0.5 + Math.sin(time * 0.8 + 2) * 0.1;
            portrait.position.y = 0.7 + Math.sin(time * 0.8) * 0.07;
            pedRing.rotation.z = time;
            goldHalo.material.opacity = 0.09 + Math.sin(time * 1.3) * 0.03;
            const pos = rain.geometry.attributes.position;
            for (let i = 0; i < N; i++) {
                let y = pos.getY(i) - speeds[i] * dt;
                if (y < -5)
                    y += 10;
                pos.setY(i, y);
            }
            pos.needsUpdate = true;
        },
    };
    return b;
};
/* ================================================================== */
/* 5. NEW ERA – constellation judoka, trophy card                       */
/* ================================================================== */
const V = [
    [-0.7, 1.0], // 0 tori head
    [-0.5, 0.75], // 1 neck
    [-0.25, 0.6], // 2 shoulders
    [0.05, 0.05], // 3 pelvis
    [-0.35, -0.65], // 4 knee
    [-0.55, -1.35], // 5 foot
    [0.55, -0.6], // 6 knee
    [0.95, -1.3], // 7 foot
    [-0.7, 0.25], // 8 elbow
    [-0.4, -0.05], // 9 hand
    [0.15, 0.7], // 10 elbow
    [0.6, 1.0], // 11 hand (grip)
    [1.5, 1.0], // 12 uke head
    [1.3, 1.15], // 13 neck
    [0.3, 1.65], // 14 pelvis
    [-0.1, 2.25], // 15 knee
    [-0.7, 2.6], // 16 foot
    [0.7, 2.15], // 17 knee
    [0.45, 2.75], // 18 foot
    [1.0, 0.75], // 19 elbow
];
const E = [
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [3, 6], [6, 7], [2, 8], [8, 9], [2, 10], [10, 11],
    [12, 13], [13, 14], [14, 15], [15, 16], [14, 17], [17, 18], [13, 19], [19, 11],
];
export const buildNewEra = (ctx) => {
    const group = new THREE.Group();
    const content = new THREE.Group();
    group.add(content);
    // the Earth replaces the blue horizon, grid and constellation figure
    const earth = makeEarth(7);
    earth.group.rotation.x = -0.28;
    const planet = new THREE.Group();
    planet.add(earth.group);
    // a huge, close planet filling the lower part of the screen
    const home = new THREE.Vector3(0, -7.6, -2);
    planet.position.copy(home);
    group.add(planet);
    const bg = makePoints(120, { x: 12, y: 7, z: 4 }, 0xcfeaff, 0.05, 0.7);
    bg.position.z = -2;
    content.add(bg);
    // trophy card (interactive)
    const trophyCard = makeCard(infoTexture({
        w: 512,
        h: 720,
        kicker: "World Judo Masters",
        title: "Душанбе 2026",
        icon: "🏆",
        big: "ЗОЛОТО",
        bullets: ["Шерзод Давлатов", "Серебро чемпионата мира 2026"],
        accent: "#fbbf24",
    }), 1.8, 2.53, GOLD);
    trophyCard.position.set(4.2, 1.05, 0);
    content.add(trophyCard);
    // Davlatov photo
    const photo = makeCard(cardTexture(ATHLETES.davlatov), 1.35, 1.85, CYAN);
    photo.position.set(-4.2, 1.15, 0);
    content.add(photo);
    let spin = 0;
    const b = {
        group,
        content,
        layout: { desktop: { x: 0, y: 0, s: 1 }, mobile: { x: 0, y: -0.2, s: 0.48 } },
        tint: [0x0891b2, 0x7c3aed],
        camDuration: 4,
        camEase: "power2.inOut",
        cam(t, time, out) {
            const e = t;
            out.pos.set(Math.sin(time * 0.2) * 0.3, lerp(-1.5, 0.3, e), 8);
            out.look.set(0, lerp(-1, 0.4, e), 0);
        },
        enter() {
            // cinematic arrival
            gsap.fromTo(planet.position, { y: home.y - 5, z: -8 }, { y: home.y, z: home.z, duration: 4.5, ease: "power3.out", overwrite: true });
            gsap.fromTo(planet.scale, { x: 0.7, y: 0.7, z: 0.7 }, { x: 1, y: 1, z: 1, duration: 4.5, ease: "power3.out", overwrite: true });
            gsap.fromTo(earth.group.rotation, { x: -0.28, y: -2.2 }, { x: -0.28, y: 0, duration: 6, ease: "power2.out", overwrite: true });
            setFade(trophyCard, 0);
            setFade(photo, 0);
            fadeTo(trophyCard, 1, 1.5, 1.8);
            fadeTo(photo, 1, 1.5, 1.4);
            ctx.pulse(0.4);
        },
        leave() { },
        click(ray) {
            const hit = ray.intersectObject(trophyCard.userData.plane, false);
            if (hit.length) {
                const o = { v: 0 };
                gsap.to(o, { v: 1, duration: 1.2, ease: "power3.inOut", onUpdate: () => (spin = o.v * Math.PI * 2) });
            }
        },
        update(time) {
            earth.update(time);
            trophyCard.rotation.y = ctx.pointer.x * 0.5 + spin;
            trophyCard.rotation.x = -ctx.pointer.y * 0.3;
            trophyCard.position.y = 1.05 + Math.sin(time * 0.9) * 0.08;
            photo.position.y = 1.15 + Math.sin(time * 0.7 + 1) * 0.08;
            photo.rotation.y = 0.2 + ctx.pointer.x * 0.2;
        },
    };
    return b;
};
/* ================================================================== */
/* 6. SHAVKAT – holographic octagon                                    */
/* ================================================================== */
export const buildOctagon = (ctx) => {
    const group = new THREE.Group();
    const content = new THREE.Group();
    group.add(content);
    const R = 5.6, H = 1.6;
    const vert = (k) => {
        const a = ((k + 0.5) / 8) * Math.PI * 2;
        return new THREE.Vector2(Math.cos(a) * R, Math.sin(a) * R);
    };
    const cage = new THREE.Group();
    content.add(cage);
    const seg = [];
    const posts = [];
    const P = (k, u, v) => {
        const a = vert(k % 8), c = vert((k + 1) % 8);
        return [lerp(a.x, c.x, u), lerp(-H, H, v), lerp(a.y, c.y, u)];
    };
    for (let k = 0; k < 8; k++) {
        posts.push(...P(k, 0, 0), ...P(k, 0, 1));
        const n = 8, m = 4;
        for (let i = 0; i < n; i++)
            for (let j = 0; j < m; j++) {
                const L = P(k, i / n, (j + 0.5) / m), T = P(k, (i + 0.5) / n, (j + 1) / m), Rr = P(k, (i + 1) / n, (j + 0.5) / m), B = P(k, (i + 0.5) / n, j / m);
                seg.push(...L, ...T, ...T, ...Rr, ...Rr, ...B, ...B, ...L);
            }
        for (const v of [0, 1])
            posts.push(...P(k, 0, v), ...P(k, 1, v));
    }
    const mkLines = (arr, color, opacity) => {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3));
        return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    };
    cage.add(mkLines(seg, 0x1fb6d0, 0.38), mkLines(posts, 0xbff8ff, 0.95));
    // floor
    const floorTex = canvasTex(512, 512, (g, w, h) => {
        const rg = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
        rg.addColorStop(0, "rgba(0,175,202,.55)");
        rg.addColorStop(0.6, "rgba(0,60,90,.35)");
        rg.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = rg;
        g.fillRect(0, 0, w, h);
        g.strokeStyle = "rgba(160,240,255,.7)";
        for (let i = 1; i <= 5; i++) {
            g.lineWidth = i === 5 ? 4 : 1.5;
            g.beginPath();
            for (let k = 0; k <= 8; k++) {
                const a = ((k + 0.5) / 8) * Math.PI * 2;
                const r = (i / 5) * (w / 2 - 10);
                g.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r);
            }
            g.stroke();
        }
    });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(R * 1.02, 8), new THREE.MeshBasicMaterial({ map: floorTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    floor.rotation.x = -Math.PI / 2;
    floor.rotation.z = Math.PI / 8;
    floor.position.y = -H;
    cage.add(floor);
    // photo with ornamental aura
    const photoG = new THREE.Group();
    content.add(photoG);
    const photo = makeCard(cardTexture(ATHLETES.rakhmonov), 1.5, 2.06, CYAN);
    const auraTex = canvasTex(1024, 1024, (g, w, h) => {
        g.translate(w / 2, h / 2);
        g.strokeStyle = "#ffcf5a";
        g.shadowColor = "#f59e0b";
        g.shadowBlur = 14;
        g.lineWidth = 6;
        for (const r of [470, 330, 300]) {
            g.beginPath();
            g.arc(0, 0, r, 0, Math.PI * 2);
            g.lineWidth = r === 330 ? 3 : 6;
            g.stroke();
        }
        g.lineWidth = 7;
        g.lineCap = "round";
        for (let k = 0; k < 16; k++) {
            g.save();
            g.rotate((k / 16) * Math.PI * 2);
            g.translate(0, -345);
            for (const sx of [-1, 1]) {
                g.save();
                g.scale(sx, 1);
                g.beginPath();
                g.moveTo(0, 0);
                g.bezierCurveTo(60, -10, 110, -70, 70, -110);
                g.bezierCurveTo(40, -135, 5, -100, 32, -82);
                g.stroke();
                g.restore();
            }
            g.beginPath();
            g.arc(0, -135, 8, 0, Math.PI * 2);
            g.fillStyle = "#fff";
            g.fill();
            g.restore();
        }
    });
    const aura = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.8), new THREE.MeshBasicMaterial({ map: auraTex, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    aura.position.z = -0.15;
    const auraGlow = glowSprite(GOLD, 6, 0.25);
    auraGlow.position.z = -0.3;
    // stylised tymak
    const fur = new THREE.MeshStandardMaterial({ color: 0x2b1b0d, roughness: 0.9, metalness: 0 });
    const tymak = new THREE.Group();
    const dome = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0.62], [0.12, 0.6], [0.3, 0.5], [0.45, 0.32], [0.52, 0.08], [0.52, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 32), new THREE.MeshStandardMaterial({ color: 0x1c1c26, roughness: 0.6, metalness: 0.2, side: THREE.DoubleSide }));
    const brim = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.12, 14, 40), fur);
    brim.rotation.x = Math.PI / 2;
    brim.position.y = 0.02;
    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.02, 8, 40), goldMat(ctx.env));
    trim.rotation.x = Math.PI / 2;
    trim.position.y = 0.28;
    tymak.add(dome, brim, trim);
    tymak.scale.setScalar(0.85);
    tymak.position.y = 1.25;
    tymak.rotation.x = 0.15;
    photoG.add(auraGlow, aura, photo, tymak);
    // 19-0 undefeated
    const statG = new THREE.Group();
    content.add(statG);
    const big = textPlane("19-0", { px: 240, height: 1.9, color: "#bfeaf2", glow: "#00afca" });
    const small = textPlane("UNDEFEATED", { px: 90, height: 0.34, color: "#f59e0b", glow: "#f59e0b", spacing: 10, weight: 700 });
    small.position.y = -1.25;
    statG.add(big, small);
    // fog
    const fogs = [];
    for (let i = 0; i < 9; i++) {
        const s = glowSprite(i % 3 === 0 ? 0x4a5f72 : 0x0c8aa0, 7 + Math.random() * 6, 0.11);
        s.position.set((Math.random() - 0.5) * 16, (Math.random() - 0.5) * 4, -2 - Math.random() * 6);
        s.userData.home = s.position.clone();
        fogs.push(s);
        content.add(s);
    }
    // shockwave
    const waves = [0, 1].map(() => {
        const m = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 128), new THREE.MeshBasicMaterial({ color: 0x40e0f0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
        m.position.z = -1;
        content.add(m);
        return m;
    });
    const b = {
        group,
        content,
        layout: { desktop: { x: 0, y: 0, s: 1 }, mobile: { x: 0, y: 0, s: 1 } },
        tint: [0x087a8c, 0x334155],
        camDuration: 2.8,
        camEase: "power4.out",
        cam(t, time, out) {
            out.pos.set(Math.sin(time * 0.3) * 0.15, lerp(3.5, 0.9, t), lerp(24, ctx.mobile ? 3.4 : 3.8, t));
            out.look.set(0, lerp(0, 0.2, t), -4);
        },
        onLayout(mobile) {
            if (mobile) {
                photoG.position.set(-1.25, 2.15, -2.5);
                photoG.scale.setScalar(0.48);
                statG.position.set(1.35, 2.15, -2.5);
                statG.scale.setScalar(0.46);
            }
            else {
                photoG.position.set(-4.35, 0.0, -2.8);
                photoG.scale.setScalar(0.68);
                statG.position.set(4.35, 0.2, -2.8);
                statG.scale.setScalar(0.58);
            }
        },
        enter() {
            ctx.pulse(1.2);
            waves.forEach((w, i) => {
                const m = w.material;
                w.scale.setScalar(0.3);
                m.opacity = 0;
                gsap.timeline({ delay: i * 0.25 })
                    .set(m, { opacity: 1 })
                    .to(w.scale, { x: 22, y: 22, duration: 1.8, ease: "power2.out" }, 0)
                    .to(m, { opacity: 0, duration: 1.8, ease: "power1.in" }, 0);
            });
            fogs.forEach((f) => {
                const h = f.userData.home;
                f.position.set(h.x * 0.2, h.y * 0.2, h.z);
                gsap.to(f.position, { x: h.x, y: h.y, duration: 2.4, ease: "power3.out" });
            });
            setFade(photoG, 0);
            setFade(statG, 0);
            fadeTo(photoG, 1, 1.4, 0.7);
            fadeTo(statG, 1, 1.4, 1.0);
        },
        leave() { },
        update(time) {
            cage.rotation.y = time * 0.05;
            aura.rotation.z = time * 0.15;
            photo.position.y = Math.sin(time * 0.9) * 0.07;
            tymak.position.y = 1.25 + Math.sin(time * 0.9) * 0.07;
            statG.position.y = (ctx.mobile ? 2.15 : 0.2) + Math.sin(time * 0.8 + 1) * 0.08;
            fogs.forEach((f, i) => {
                const h = f.userData.home;
                f.position.x = h.x + Math.sin(time * 0.1 + i) * 0.8;
            });
        },
    };
    return b;
};
