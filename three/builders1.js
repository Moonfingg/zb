import * as THREE from "three";
import gsap from "gsap";
import { CYAN, GOLD, beamTexture, cardTexture, fadeTo, glowSprite, lerp, makeCard, makePoints, setFade, textPlane, smooth, } from "./helpers.js";
import { ATHLETES } from "./athletes.js";
import { makeEarth } from "./earth.js";
import { makeMedal, makeRings, makeTrophy } from "./models.js";
/* ================================================================== */
/* 1. INTRO                                                            */
/* ================================================================== */
export const buildIntro = (ctx) => {
    const group = new THREE.Group();
    const content = new THREE.Group();
    group.add(content);
    // ---- 3D Earth ----
    const earth = makeEarth(2.3);
    earth.group.position.set(0, -3.1, 0);
    content.add(earth.group);
    // ---- floating translucent photo cards ----
    const cardDefs = [
        ["boxing", -4.0, -0.5, -1.2, 0.18],
        ["judo", -2.3, -1.9, -0.6, 0.12],
        ["mma", 3.4, -0.5, -1.2, -0.18],
    ];
    const cards = cardDefs.map(([k, x, y, z, ry], i) => {
        const c = makeCard(cardTexture(ATHLETES[k]), 1.5, 2.06, i === 1 ? CYAN : GOLD);
        c.position.set(x, y, z);
        c.rotation.y = ry;
        c.userData = { ...c.userData, bx: x, by: y, depth: 0.5 + i * 0.1 };
        content.add(c);
        return c;
    });
    // ---- light beams ----
    const beams = [];
    const bm = (c) => new THREE.MeshBasicMaterial({
        map: beamTexture(),
        color: c,
        transparent: true,
        opacity: 0.05,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
    });
    for (let i = 0; i < 5; i++) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3 + (i % 3) * 0.2, 14), bm(i % 2 ? GOLD : CYAN));
        m.position.set((i - 2) * 1.6, 1.5, -3.5 - i * 0.3);
        m.rotation.z = (i - 2) * 0.12;
        beams.push(m);
        content.add(m);
    }
    const dust = makePoints(260, { x: 14, y: 8, z: 8 }, 0xffe7a8, 0.05, 0.9);
    dust.position.set(0, 0, -1);
    content.add(dust);
    const b = {
        group,
        content,
        layout: { desktop: { x: 0, y: -0.1, s: 1 }, mobile: { x: 0, y: -0.9, s: 0.62 } },
        tint: [0x00afca, 0xf59e0b],
        camDuration: 2.5,
        camEase: "power3.out",
        cam(t, _time, out) {
            out.pos.set(0, lerp(2, 0.5, t), lerp(8, 5, t));
            out.look.set(0, -1, 0);
        },
        enter() {
            cards.forEach((c, i) => {
                c.scale.setScalar(0.01);
                setFade(c, 0);
                gsap.to(c.scale, { x: 1, y: 1, z: 1, duration: 1.4, delay: 0.5 + i * 0.2, ease: "back.out(1.6)" });
                fadeTo(c, 0.9, 1.2, 0.5 + i * 0.2);
            });
            beams.forEach((m, i) => {
                setFade(m, 0);
                fadeTo(m, 1, 2, 0.3 + i * 0.15);
            });
        },
        leave() { },
        update(time) {
            cards.forEach((c, i) => {
                c.position.x = c.userData.bx + ctx.pointer.x * c.userData.depth * 0.6;
                c.position.y = c.userData.by + Math.sin(time * 0.8 + i * 2) * 0.1 - ctx.pointer.y * 0.2 * c.userData.depth;
                c.rotation.z = Math.sin(time * 0.5 + i) * 0.03;
            });
            beams.forEach((m, i) => {
                m.material.opacity = (0.5 + 0.4 * Math.sin(time * 0.7 + i * 1.3)) * (m.userData.fade ?? 1);
            });
            dust.rotation.y = time * 0.02;
            earth.update(time);
        },
    };
    return b;
};
/* ================================================================== */
/* 2. SPORTS PRIDE – golden Olympic-style rings                         */
/* ================================================================== */
export const buildPride = (ctx) => {
    const group = new THREE.Group();
    const content = new THREE.Group();
    group.add(content);
    const emblem = new THREE.Group();
    emblem.add(makeRings(ctx.env));
    emblem.scale.setScalar(0.62);
    emblem.rotation.x = -0.5;
    content.add(emblem);
    const glow = glowSprite(GOLD, 6, 0.1);
    glow.position.z = -0.6;
    content.add(glow);
    // floating medals & trophies
    const floaters = new THREE.Group();
    floaters.rotation.x = -0.2;
    content.add(floaters);
    const items = [];
    const mk = [
        () => makeMedal(ctx.env, "gold", 0.42, "KAZ", "GOLD"),
        () => makeTrophy(ctx.env),
        () => makeMedal(ctx.env, "bronze", 0.38, "KAZ", "BRONZE"),
        () => makeMedal(ctx.env, "gold", 0.36, "KAZ", "WIN"),
        () => makeTrophy(ctx.env),
    ];
    mk.forEach((f, i) => {
        const o = f();
        const holder = new THREE.Group();
        if (i === 1 || i === 4)
            o.scale.setScalar(0.5);
        holder.add(o);
        holder.userData = { a: (i / mk.length) * Math.PI * 2, r: 2.7 + (i % 2) * 0.3 };
        floaters.add(holder);
        items.push(holder);
    });
    // orbital gallery of champions
    const orbit = new THREE.Group();
    orbit.rotation.x = 0.28;
    content.add(orbit);
    const keys = ["smetov", "golovkin", "rakhmonov", "sapiyev", "rypakova", "davlatov"];
    const orbitCards = keys.map((k, i) => {
        const c = makeCard(cardTexture(ATHLETES[k]), 0.95, 1.3, i % 2 ? CYAN : GOLD);
        c.userData.a = (i / keys.length) * Math.PI * 2;
        orbit.add(c);
        return c;
    });
    // light pulse
    const pulseRing = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 96), new THREE.MeshBasicMaterial({
        color: 0x7ff3ff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
    }));
    content.add(pulseRing);
    const flare = glowSprite(0xffffff, 1, 0);
    content.add(flare);
    const center = new THREE.Vector3();
    const b = {
        group,
        content,
        layout: { desktop: { x: 2.7, y: 0, s: 0.82 }, mobile: { x: 0, y: 1.9, s: 0.5 } },
        tint: [0x00afca, 0x6d28d9],
        camDuration: 2.0,
        camEase: "power2.inOut",
        cam(t, _time, out) {
            const az = (1 - t) * Math.PI * 1.6;
            const el = lerp(0.05, (35 * Math.PI) / 180, t);
            const R = lerp(11, 8, t);
            const k = 1 - t;
            center.copy(content.position).multiplyScalar(k);
            out.pos.set(center.x + R * Math.sin(az) * Math.cos(el), center.y + R * Math.sin(el), R * Math.cos(az) * Math.cos(el));
            out.look.copy(center);
        },
        enter() {
            emblem.scale.setScalar(0.01);
            gsap.to(emblem.scale, { x: 0.62, y: 0.62, z: 0.62, duration: 1.6, ease: "elastic.out(1,0.7)" });
            setFade(orbit, 0);
            fadeTo(orbit, 1, 1.6, 0.5);
            setFade(floaters, 0);
            fadeTo(floaters, 1, 1.6, 0.8);
            // impulse of light from the center of the rings
            pulseRing.scale.setScalar(0.3);
            const m = pulseRing.material;
            m.opacity = 1;
            gsap.to(pulseRing.scale, { x: 12, y: 12, z: 1, duration: 1.8, ease: "power2.out" });
            gsap.to(m, { opacity: 0, duration: 1.8, ease: "power2.in" });
            const fm = flare.material;
            fm.opacity = 1;
            flare.scale.setScalar(1);
            gsap.to(flare.scale, { x: 9, y: 9, duration: 1.4, ease: "power3.out" });
            gsap.to(fm, { opacity: 0, duration: 1.4 });
            ctx.pulse(0.9);
        },
        leave() { },
        update(time) {
            emblem.rotation.y = Math.sin(time * 0.4) * 0.5 + time * 0.12;
            glow.material.opacity = 0.09 + Math.sin(time) * 0.03;
            items.forEach((h, i) => {
                const a = h.userData.a + time * 0.25;
                h.position.set(Math.cos(a) * h.userData.r * 1.25, Math.sin(time * 0.9 + i) * 0.25 + (i % 2 ? 0.9 : -0.9), Math.sin(a) * h.userData.r * 0.9);
                h.rotation.y = time * 0.6 + i;
            });
            orbit.rotation.y = -time * 0.12;
            orbitCards.forEach((c) => {
                const a = c.userData.a;
                c.position.set(Math.cos(a) * 4.4, Math.sin(a * 2 + time) * 0.15, Math.sin(a) * 4.4);
                c.rotation.y = Math.PI / 2 - a;
            });
        },
    };
    return b;
};
/* ================================================================== */
/* 3. JUDO TIMELINE                                                    */
/* ================================================================== */
export const buildTimeline = (ctx) => {
    const group = new THREE.Group();
    const content = new THREE.Group();
    group.add(content);
    const NX = [-4.5, 0, 4.5];
    const years = ["2008", "2009", "2016"];
    const people = ["zhitkeev", "rakov", "smetov16"];
    // laser axis
    const lineGeo = new THREE.PlaneGeometry(1, 0.03);
    lineGeo.translate(0.5, 0, 0);
    const lineMat = new THREE.MeshBasicMaterial({ color: 0x9fdcea, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const line = new THREE.Mesh(lineGeo, lineMat);
    line.position.x = -9;
    const glowLine = new THREE.Mesh(lineGeo, new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    glowLine.scale.y = 4;
    glowLine.position.x = -9;
    content.add(line, glowLine);
    const head = glowSprite(0xffffff, 1.2, 1);
    content.add(head);
    const nodes = NX.map((x, i) => {
        const n = new THREE.Group();
        n.position.set(x, 0, 0);
        const core = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
        const h = glowSprite(GOLD, 1.8, 0.8);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.012, 8, 48), new THREE.MeshBasicMaterial({ color: CYAN, toneMapped: false }));
        // golden energy ribbons winding round the node
        const ribbons = new THREE.Group();
        for (let k = 0; k < 2; k++) {
            const pts = [];
            for (let s = 0; s <= 80; s++) {
                const u = s / 80;
                const a = u * Math.PI * 2 * 2.5 + k * Math.PI;
                pts.push(new THREE.Vector3((u - 0.5) * 2.2, Math.sin(a) * 0.5 * Math.sin(u * Math.PI), Math.cos(a) * 0.5 * Math.sin(u * Math.PI)));
            }
            const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.014, 6), new THREE.MeshBasicMaterial({ color: k ? 0xffd27a : GOLD, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
            ribbons.add(tube);
        }
        const label = textPlane(years[i], { px: 110, height: 0.42, color: "#e6f7ff", glow: "#00afca", weight: 700 });
        label.position.y = -0.75;
        const card = makeCard(cardTexture(ATHLETES[people[i]]), 1.5, 2.06, i === 1 ? GOLD : CYAN);
        card.position.y = 1.6;
        card.userData.k = 0;
        n.add(core, h, ring, ribbons, label, card);
        n.userData = { core, h, ring, ribbons, label, card };
        n.scale.setScalar(0.001);
        content.add(n);
        return n;
    });
    const field = makePoints(240, { x: 22, y: 7, z: 6 }, 0xcfeaff, 0.04, 0.8);
    content.add(field);
    let active = -1;
    let camX = NX[0];
    let follow = 0.55;
    let auto = null;
    const prog = { p: 0 };
    const setSub = (i) => {
        active = i;
        follow = ctx.mobile ? 1 : 0.55;
        camX = NX[Math.max(0, i)] * follow;
        ctx.emitSub(i);
    };
    const b = {
        group,
        content,
        layout: { desktop: { x: 0, y: -0.6, s: 0.9 }, mobile: { x: 0, y: -0.5, s: 0.72 } },
        tint: [0x00afca, 0xf59e0b],
        camDuration: 3.2,
        camEase: "power2.inOut",
        cam(t, time, out) {
            const e = smooth(t);
            const x = lerp(-8.5, camX, e);
            out.pos.set(x + Math.sin(time * 0.3) * 0.15, 0.4, 8);
            out.look.set(x, -0.3, 0);
        },
        enter() {
            auto?.kill();
            active = -1;
            ctx.emitSub(-1);
            prog.p = 0;
            nodes.forEach((n) => {
                n.scale.setScalar(0.001);
                setFade(n.userData.label, 0);
                setFade(n.userData.card, 0);
            });
            const tl = gsap.timeline();
            tl.to(prog, { p: 1, duration: 1.8, ease: "power2.inOut" });
            NX.forEach((x, i) => {
                const at = (1.8 * (x + 9)) / 18 * 0.8;
                tl.to(nodes[i].scale, { x: 1, y: 1, z: 1, duration: 0.8, ease: "back.out(2)" }, at);
                tl.add(() => fadeTo(nodes[i].userData.label, 1, 0.8), at);
            });
            NX.forEach((_x, i) => {
                tl.add(() => {
                    setSub(i);
                    ctx.pulse(0.35);
                }, 2.2 + i * 2.8);
            });
            auto = tl;
        },
        leave() {
            auto?.kill();
        },
        setSub(i) {
            auto?.kill();
            setSub(i);
        },
        update(time) {
            const p = prog.p;
            line.scale.x = 18 * p;
            glowLine.scale.x = 18 * p;
            head.position.x = -9 + 18 * p;
            head.material.opacity = p >= 1 ? 0 : 1;
            nodes.forEach((n, i) => {
                const u = n.userData;
                u.ribbons.rotation.x = time * (0.8 + i * 0.1);
                u.ring.rotation.y = time;
                const on = i === active ? 1 : 0;
                u.card.userData.k = lerp(u.card.userData.k, on, 0.07);
                const k = u.card.userData.k;
                u.card.scale.setScalar(0.85 + k * 0.3);
                u.card.position.y = 1.6 + Math.sin(time + i) * 0.08 + k * 0.1;
                if (n.scale.x > 0.5)
                    setFade(u.card, (0.3 + 0.7 * k) * Math.min(1, n.scale.x));
                u.h.material.opacity = 0.35 + 0.5 * k;
                u.core.scale.setScalar(1 + k * 0.5);
            });
            field.position.x = Math.sin(time * 0.1) * 0.5;
        },
    };
    return b;
};
