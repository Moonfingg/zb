import * as THREE from "three";
const dayUrl = "./assets/earth/earth-day.jpg";
const nightUrl = "./assets/earth/earth-night.jpg";
const waterUrl = "./assets/earth/earth-water.jpg";
const cloudsUrl = "./assets/earth/earth-clouds.jpg";
const bumpUrl = "./assets/earth/earth-bump.jpg";
const KZ = { lat: 48, lon: 67 };
function ll2v(lat, lon, r) {
    const phi = ((lon + 180) / 180) * Math.PI;
    const theta = ((90 - lat) / 180) * Math.PI;
    return new THREE.Vector3(-r * Math.sin(theta) * Math.cos(phi), r * Math.cos(theta), r * Math.sin(theta) * Math.sin(phi));
}
const VERT = `
  varying vec2 vUv; varying vec3 vN; varying vec3 vW;
  void main(){
    vUv = uv; vN = normalize(mat3(modelMatrix) * normal);
    vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const cache = new Map();
/** 3D Earth with day/night, ocean glint, clouds and atmosphere. Kazakhstan faces the viewer. */
export function makeEarth(radius) {
    const loader = new THREE.TextureLoader();
    const tex = (url) => {
        let t = cache.get(url);
        if (!t) {
            t = loader.load(url);
            t.anisotropy = 16;
            cache.set(url, t);
        }
        return t;
    };
    const sunDir = { value: new THREE.Vector3(0.45, 0.6, 0.65).normalize() };
    const clouds = tex(cloudsUrl);
    const cloudShift = { value: 0 };
    const cloudTime = { value: 0 };
    const group = new THREE.Group();
    const spin = new THREE.Group();
    group.add(spin);
    const surface = new THREE.Mesh(new THREE.SphereGeometry(radius, 128, 96), new THREE.ShaderMaterial({
        uniforms: { dayTex: { value: tex(dayUrl) }, nightTex: { value: tex(nightUrl) }, waterTex: { value: tex(waterUrl) }, cloudTex: { value: clouds }, cloudShift, bumpTex: { value: tex(bumpUrl) }, sunDir },
        vertexShader: VERT,
        fragmentShader: `
        uniform sampler2D dayTex, nightTex, waterTex, bumpTex, cloudTex; uniform vec3 sunDir; uniform float cloudShift;
        varying vec2 vUv; varying vec3 vN; varying vec3 vW;
        void main(){
          vec3 N = normalize(vN), V = normalize(cameraPosition - vW), L = normalize(sunDir);
          float ndl = dot(N, L);
          float w = texture2D(waterTex, vUv).r;
          // sharpen the day map, add contrast and mountain relief
          vec2 px = vec2(1.0 / 4096.0, 1.0 / 2048.0);
          vec3 c0 = texture2D(dayTex, vUv).rgb;
          vec3 around = (texture2D(dayTex, vUv + vec2(px.x, 0.0)).rgb + texture2D(dayTex, vUv - vec2(px.x, 0.0)).rgb
                       + texture2D(dayTex, vUv + vec2(0.0, px.y)).rgb + texture2D(dayTex, vUv - vec2(0.0, px.y)).rgb) * 0.25;
          vec3 base = clamp(c0 + (c0 - around) * 0.7, 0.0, 1.0);
          base = clamp((mix(vec3(dot(base, vec3(0.299, 0.587, 0.114))), base, 1.12) - 0.5) * 1.1 + 0.5, 0.0, 1.0);
          base = mix(base, base * vec3(0.65, 0.8, 1.0), w);
          float h = texture2D(bumpTex, vUv).r;
          float hs = texture2D(bumpTex, vUv + vec2(2.0, 2.0) * px).r;
          float relief = clamp(1.0 + (h - hs) * 2.5, 0.7, 1.35);
          vec3 day = base * (0.12 + 0.95 * max(ndl, 0.0)) * relief;
          vec3 night = pow(texture2D(nightTex, vUv).rgb, vec3(1.4)) * vec3(1.6, 1.15, 0.7) * 1.6;
          float shadow = texture2D(cloudTex, vUv + vec2(-cloudShift + 0.0025, -0.0015)).r;
          day *= 1.0 - 0.45 * smoothstep(0.15, 0.85, shadow) * smoothstep(0.0, 0.35, ndl);
          day *= mix(vec3(1.0, 0.62, 0.38), vec3(1.0), smoothstep(0.0, 0.4, ndl));
          vec3 col = mix(night, day, smoothstep(-0.1, 0.22, ndl));
          col += vec3(1.0, 0.93, 0.8) * pow(max(dot(reflect(-L, N), V), 0.0), 60.0) * w * 0.6;
          col += vec3(0.25, 0.55, 1.0) * pow(1.0 - max(dot(N, V), 0.0), 4.0) * 0.45;
          // the composer converts linear to sRGB at the end
          gl_FragColor = vec4(pow(col, vec3(2.2)), 1.0);
        }`,
    }));
    spin.add(surface);
    const cloudMesh = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.009, 128, 96), new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { map: { value: clouds }, sunDir, time: cloudTime },
        vertexShader: VERT,
        fragmentShader: `
        uniform sampler2D map; uniform vec3 sunDir; uniform float time; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
        void main(){
          // a little turbulence adds fine wisps beyond the texture resolution
          vec2 q = vUv * vec2(900.0, 450.0);
          vec2 warp = (vec2(noise(q * 0.35 + time * 0.05), noise(q * 0.35 - time * 0.05)) - 0.5) * 0.0022;
          float base = texture2D(map, vUv + warp).r;
          float detail = noise(q) * 0.6 + noise(q * 2.7) * 0.4;
          float a = smoothstep(0.06, 0.82, base * (0.72 + 0.56 * detail));
          // thicker parts facing the sun are brighter, the far side of each cloud darker
          float rim = base - texture2D(map, vUv + warp + vec2(0.0022, 0.0016)).r;
          float ndl = dot(normalize(vN), normalize(sunDir));
          float lit = smoothstep(-0.2, 0.55, ndl);
          vec3 sun = mix(vec3(1.0, 0.55, 0.3), vec3(1.0, 0.98, 0.95), smoothstep(0.0, 0.45, ndl));
          vec3 col = sun * (0.03 + 0.82 * lit) * clamp(0.9 + rim * 1.4, 0.65, 1.2);
          float edge = max(dot(normalize(vN), normalize(cameraPosition - vW)), 0.0);
          gl_FragColor = vec4(pow(col, vec3(1.6)), a * 0.92 * smoothstep(0.0, 0.3, edge));
        }`,
    }));
    spin.add(cloudMesh);
    group.add(new THREE.Mesh(new THREE.SphereGeometry(radius * 1.12, 96, 72), new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        vertexShader: VERT,
        fragmentShader: `
          varying vec3 vN; varying vec3 vW;
          void main(){
            float d = max(dot(normalize(cameraPosition - vW), -normalize(vN)), 0.0);
            gl_FragColor = vec4(0.1, 0.35, 1.0, 1.0) * pow(d / 0.45, 3.0) * 0.35;
          }`,
    })));
    // golden marker on Kazakhstan
    const pos = ll2v(KZ.lat, KZ.lon, radius * 1.02);
    const marker = new THREE.Mesh(new THREE.RingGeometry(Math.min(radius * 0.05, 0.14), Math.min(radius * 0.065, 0.175), 48), new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, transparent: true, depthWrite: false }));
    const dot = new THREE.Mesh(new THREE.SphereGeometry(Math.min(radius * 0.018, 0.05), 16, 12), new THREE.MeshBasicMaterial({ color: 0xffd766 }));
    marker.position.copy(pos);
    marker.lookAt(pos.clone().multiplyScalar(2));
    dot.position.copy(pos);
    spin.add(marker, dot);
    const baseY = -Math.atan2(pos.x, pos.z);
    group.rotation.x = -0.1;
    const update = (time) => {
        spin.rotation.y = baseY + Math.sin(time * 0.15) * 0.35;
        cloudMesh.rotation.y = time * 0.004;
        cloudShift.value = (time * 0.004) / (Math.PI * 2);
        cloudTime.value = time;
        marker.scale.setScalar(1 + 0.2 * Math.sin(time * 3));
    };
    update(0);
    return { group, update };
}
