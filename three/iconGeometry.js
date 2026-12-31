import * as THREE from "three";
const S = 1 / 400;
const X = (x) => (x - 627) * S;
const Y = (y) => (627 - y) * S;
// Parses the absolute M/L/C/Z subset used by the traced outlines.
function trace(path, d) {
    const tok = d.match(/[MLCZ]|-?\d*\.?\d+/g);
    let i = 0, cmd = "";
    const num = () => parseFloat(tok[i++]);
    const x = () => X(num());
    const y = () => Y(num());
    while (i < tok.length) {
        if (/[MLCZ]/.test(tok[i]))
            cmd = tok[i++];
        if (cmd === "M")
            path.moveTo(x(), y());
        else if (cmd === "L")
            path.lineTo(x(), y());
        else if (cmd === "C")
            path.bezierCurveTo(x(), y(), x(), y(), x(), y());
        else if (cmd === "Z")
            path.closePath();
    }
    return path;
}
// Sweeps a superellipse cross-section along a traced polyline, with domed end caps.
function sweep(l) {
    const pts = l.pts.filter((p, i) => !i || Math.hypot(p[0] - l.pts[i - 1][0], p[1] - l.pts[i - 1][1]) > 0.5);
    const [z0, z1] = Array.isArray(l.z) ? l.z : [l.z, l.z];
    const e = 2 / (l.square ?? 2);
    const M = 32, CAP = 7;
    const lens = pts.map((p, i) => (i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0));
    for (let i = 1; i < lens.length; i++)
        lens[i] += lens[i - 1];
    const total = lens[lens.length - 1];
    const rings = pts.map(([x, y], i) => {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
        const tx = X(b[0]) - X(a[0]), ty = Y(b[1]) - Y(a[1]);
        const n = Math.hypot(tx, ty) || 1;
        const t = lens[i] / total;
        const s = t * t * (3 - 2 * t);
        return { x: X(x), y: Y(y), z: (z0 + (z1 - z0) * s) * S, tx: tx / n, ty: ty / n, k: 1 };
    });
    const cap = (r, sign) => Array.from({ length: CAP }, (_, j) => {
        const a = (((j + 1) / CAP) * Math.PI) / 2;
        const off = Math.sin(a) * l.r * S * 0.8 * sign;
        return { ...r, x: r.x + r.tx * off, y: r.y + r.ty * off, k: Math.max(Math.cos(a), 0.001) };
    });
    const all = [...cap(rings[0], -1).reverse(), ...rings, ...cap(rings[rings.length - 1], 1)];
    const pos = [], idx = [];
    all.forEach((r) => {
        for (let j = 0; j < M; j++) {
            const a = (j / M) * Math.PI * 2;
            const c = Math.cos(a), s = Math.sin(a);
            const u = Math.sign(c) * Math.abs(c) ** e * l.r * S * r.k;
            const w = Math.sign(s) * Math.abs(s) ** e * l.rz * S * r.k;
            pos.push(r.x - r.ty * u, r.y + r.tx * u, r.z + w);
        }
    });
    for (let i = 0; i < all.length - 1; i++)
        for (let j = 0; j < M; j++) {
            const a = i * M + j, b = i * M + ((j + 1) % M), c = a + M, d = b + M;
            idx.push(a, b, c, b, d, c);
        }
    // close the tiny holes at both tips
    for (let j = 1; j < M - 1; j++) {
        idx.push(0, j + 1, j);
        const o = (all.length - 1) * M;
        idx.push(o, o + j, o + j + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
}
function extrude(l) {
    const shape = trace(new THREE.Shape(), l.d);
    l.holes?.forEach((h) => shape.holes.push(trace(new THREE.Path(), h)));
    const b = Math.min(l.bevel, l.depth / 2 - 2) * S;
    const g = new THREE.ExtrudeGeometry(shape, {
        depth: l.depth * S - b * 2,
        bevelThickness: b,
        bevelSize: b * 0.8,
        bevelOffset: -b * 0.8,
        bevelSegments: 8,
        curveSegments: 32,
    });
    g.translate(0, 0, l.z * S + b);
    return g;
}
const FINISH = {
    gloss: { roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.06 },
    lacquer: { roughness: 0.24, clearcoat: 0.8, clearcoatRoughness: 0.1 },
    vinyl: { roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3 },
    matte: { roughness: 0.5, clearcoat: 0.15, clearcoatRoughness: 0.4 },
    clay: { roughness: 0.82 },
};
export function buildIcon(icon) {
    const group = new THREE.Group();
    group.name = icon.subject.replace(/\s+/g, "_");
    const mats = new Map();
    group.userData.env = icon.finish === "gloss" || icon.finish === "lacquer" ? 0.3 : 0.42;
    icon.layers.forEach((l, i) => {
        let m = mats.get(l.color);
        if (!m) {
            m = new THREE.MeshPhysicalMaterial({ color: l.color, ...FINISH[icon.finish] });
            // dark surfaces wash out to grey under full reflections
            if (m.color.getHSL({ h: 0, s: 0, l: 0 }).l < 0.1)
                Object.assign(m, { specularIntensity: 0.35, clearcoat: Math.min(m.clearcoat, 0.45) });
            mats.set(l.color, m);
        }
        const mesh = new THREE.Mesh(l.kind === "extrude" ? extrude(l) : sweep(l), m);
        mesh.name = `${group.name}_part${i + 1}`;
        group.add(mesh);
    });
    return group;
}
