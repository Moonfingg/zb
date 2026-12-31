import * as THREE from "three";
import gsap from "gsap";
import { makeEarth } from "./earth.js";
import { makeSatellite, satelliteLights } from "./satellites.js";
export const buildCredits = (ctx) => {
    const group = new THREE.Group();
    const content = new THREE.Group();
    group.add(content);
    const earth = makeEarth(1.45);
    earth.group.rotation.x = 0.6;
    const planet = new THREE.Group();
    planet.add(earth.group);
    content.add(planet);
    // the AI tools circle the planet as satellites, each on its own inclined orbit
    content.add(satelliteLights());
    const orbits = [1, 2, 3, 4, 5, 6].map((id, k) => {
        const r = 2.05 + (k % 3) * 0.28;
        const g = new THREE.Group();
        g.rotation.set(1.25 + ((k % 3) - 1) * 0.22, (k % 2 ? 1 : -1) * (0.12 + k * 0.05), 0);
        const pts = Array.from({ length: 181 }, (_, i) => {
            const a = (i / 180) * Math.PI * 2;
            return new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0);
        });
        g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x8fb8ff, transparent: true, opacity: 0.13 })));
        content.add(g);
        const s = makeSatellite(id);
        content.add(s.sat);
        g.updateMatrix();
        return { ...s, r, matrix: g.matrix, phase: (k / 6) * Math.PI * 2, speed: 0.3 - (k % 3) * 0.04 };
    });
    const place = (time) => orbits.forEach((o, k) => {
        const a = o.phase + time * o.speed;
        o.sat.position.set(Math.cos(a) * o.r, Math.sin(a) * o.r, 0).applyMatrix4(o.matrix);
        o.sat.rotation.set(Math.sin(time * 0.5 + k) * 0.12, Math.sin(time * 0.7 + k * 2) * 0.45, Math.sin(time * 0.4 + k) * 0.1);
    });
    place(0);
    const b = {
        group,
        content,
        layout: { desktop: { x: 0, y: 0.35, s: 1 }, mobile: { x: 0, y: 2.3, s: 0.6 } },
        tint: [0x0891b2, 0x334155],
        camDuration: 3,
        camEase: "power2.inOut",
        cam(t, time, out) {
            out.pos.set(Math.sin(time * 0.2) * 0.2, 0, 14 - 6 * t);
            out.look.set(0, 0, 0);
        },
        enter() {
            ctx.pulse(0.6);
            gsap.fromTo(planet.scale, { x: 0.2, y: 0.2, z: 0.2 }, { x: 1, y: 1, z: 1, duration: 3.5, ease: "power3.out", overwrite: true });
            gsap.fromTo(earth.group.rotation, { x: 0.6, y: -4.2 }, { x: 0.6, y: 0, duration: 5, ease: "power2.out", overwrite: true });
        },
        leave() { },
        update(time) {
            earth.update(time);
            place(time);
        },
    };
    return b;
};
