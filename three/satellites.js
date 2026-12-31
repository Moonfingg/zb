import * as THREE from "three";
import { ICONS } from "./icons.js";
import { buildIcon } from "./iconGeometry.js";
export const TOOL_ICON = { Grok: 1, "Meshy AI": 2, "Arena AI": 3, DeepSeek: 4, ChatGPT: 5, GPT: 5, Claude: 6 };
/** The icon models, adjusted so they stay readable against black space. */
export function makeIcon(id) {
    const g = buildIcon(ICONS[id - 1]);
    g.traverse((o) => {
        const m = o.material;
        if (!m?.color)
            return;
        // black would vanish in space: show those parts in polished silver
        if (m.color.getHSL({ h: 0, s: 0, l: 0 }).l < 0.1) {
            m.color.set(0xdfe4ee);
            m.metalness = 0.35;
            m.roughness = 0.28;
        }
        m.emissive.copy(m.color);
        m.emissiveIntensity = 0.06;
    });
    return g;
}
/** A single icon that flies like a satellite. */
export function makeSatellite(id) {
    const sat = new THREE.Group();
    const icon = makeIcon(id);
    icon.scale.setScalar(0.25);
    sat.add(icon);
    return { sat, icon };
}
export function satelliteLights() {
    const g = new THREE.Group();
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(3, 4, 5);
    const rim = new THREE.DirectionalLight(0x6fb8ff, 1.0);
    rim.position.set(-5, -1, -2);
    g.add(sun, sun.target, rim, rim.target, new THREE.AmbientLight(0x8890a8, 0.55));
    return g;
}
/** Still renders of the same models for the HTML cards. */
let shots = null;
export function iconImages() {
    if (shots)
        return shots;
    shots = {};
    try {
        const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
        r.setSize(192, 192);
        r.setClearColor(0x000000, 0);
        const scene = new THREE.Scene();
        scene.add(satelliteLights());
        const cam = new THREE.OrthographicCamera(-1.5, 1.5, 1.5, -1.5, 0.1, 50);
        cam.position.set(2.2, 1.4, 10);
        cam.lookAt(0, 0, 0);
        for (const [name, id] of Object.entries(TOOL_ICON)) {
            const icon = makeIcon(id);
            scene.add(icon);
            r.render(scene, cam);
            shots[name] = r.domElement.toDataURL("image/png");
            scene.remove(icon);
        }
        r.dispose();
        r.forceContextLoss();
    }
    catch (e) {
        console.warn(e); // the lettered coins stay as a fallback
    }
    return shots;
}
