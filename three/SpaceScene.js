import * as THREE from "three";
import gsap from "gsap";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { glowTexture } from "./helpers.js";
import { buildIntro, buildPride, buildTimeline } from "./builders1.js";
import { buildParis, buildNewEra, buildOctagon } from "./builders2.js";
import { buildBoxing, buildHall, buildFinale } from "./builders3.js";
import { buildCredits } from "./credits.js";
const ANCHORS = [
    [0, 0, 0],
    [0, 70, 0],
    [60, 110, -30],
    [130, 90, -10],
    [200, 130, -40],
    [270, 100, -20],
    [340, 70, -40],
    [410, 100, -20],
    [480, 80, 0],
    [550, 110, -20],
];
const GRAIN = {
    uniforms: { tDiffuse: { value: null }, time: { value: 0 }, amount: { value: 0.05 }, fade: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
    uniform sampler2D tDiffuse; uniform float time; uniform float amount; uniform float fade; varying vec2 vUv;
    float rand(vec2 co){ return fract(sin(dot(co, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      float g = rand(vUv * vec2(1920.0,1080.0) + fract(time)) - 0.5;
      c.rgb += g * amount;
      float d = distance(vUv, vec2(0.5));
      c.rgb *= mix(1.0, smoothstep(0.95, 0.3, d), 0.55);
      c.rgb *= fade;
      gl_FragColor = vec4(c.rgb, 1.0);
    }`,
};
const NOLAG = typeof location !== "undefined" && location.search.includes("nolag");
export class SpaceScene {
    container;
    renderer;
    scene = new THREE.Scene();
    camera;
    composer;
    bloom;
    bokeh = null;
    grain;
    stars;
    dust;
    slides = [];
    current = -1;
    mobile = false;
    pointer = { x: 0, y: 0 };
    rawPointer = new THREE.Vector2();
    ctx;
    cb;
    raf = 0;
    clock = new THREE.Clock();
    time = 0;
    camT = 0;
    travel = 1;
    pose = { pos: new THREE.Vector3(0, 2, 8), look: new THREE.Vector3(0, -1, 0), fov: 0 };
    from = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
    tmp = { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 0 };
    camTL = null;
    bloomBase = 0.12;
    bloomKick = 0;
    ray = new THREE.Raycaster();
    disposed = false;
    ro;
    fovKick = 0;
    constructor(container, cb) {
        this.container = container;
        this.cb = cb;
        this.mobile = window.innerWidth < 768 || window.innerWidth / window.innerHeight < 0.85;
        try {
            this.renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
        }
        catch {
            this.renderer = new THREE.WebGLRenderer();
        }
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.mobile ? 1.5 : 2));
        this.renderer.setSize(container.clientWidth, container.clientHeight);
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.0;
        this.renderer.domElement.style.display = "block";
        container.appendChild(this.renderer.domElement);
        this.camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 2000);
        this.camera.position.set(0, 2, 8);
        this.scene.add(this.camera);
        // environment for metals
        const pmrem = new THREE.PMREMGenerator(this.renderer);
        const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        this.scene.environment = env;
        this.scene.environmentIntensity = 0.6;
        // lights follow the camera
        this.scene.add(new THREE.AmbientLight(0xffffff, 0.35));
        const key = new THREE.PointLight(0xffe2b0, 2.2, 0, 0);
        key.position.set(3, 4, 3);
        const fill = new THREE.PointLight(0x40d0ff, 1.6, 0, 0);
        fill.position.set(-4, -2, 2);
        this.camera.add(key, fill);
        this.scene.background = new THREE.Color(0x000000);
        // stars (follow camera, parallax) + dust (world-fixed)
        this.stars = this.makeStars(this.mobile ? 3500 : 7000, 350, 800, 2.4);
        this.scene.add(this.stars);
        this.dust = this.makeDust(this.mobile ? 150 : 300);
        this.scene.add(this.dust);
        // context shared with slide builders
        this.ctx = {
            env,
            pointer: this.pointer,
            camera: this.camera,
            mobile: this.mobile,
            pulse: (a = 1) => this.pulse(a),
            flash: (k) => this.cb.onFlash(k),
            emitSub: (i) => this.cb.onSub(i),
        };
        this.slides = [buildIntro, buildPride, buildTimeline, buildParis, buildNewEra, buildOctagon, buildBoxing, buildHall, buildFinale, buildCredits].map((f, i) => {
            const b = f(this.ctx);
            const a = ANCHORS[i];
            b.group.position.set(a[0], a[1], a[2]);
            b.group.visible = false;
            this.scene.add(b.group);
            return b;
        });
        // post-processing
        const size = new THREE.Vector2(container.clientWidth, container.clientHeight);
        const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: this.mobile ? 0 : 4 });
        this.composer = new EffectComposer(this.renderer, rt);
        this.composer.addPass(new RenderPass(this.scene, this.camera));
        if (false) {
            this.bokeh = new BokehPass(this.scene, this.camera, { focus: 8, aperture: 0.00012, maxblur: 0.006 });
            this.composer.addPass(this.bokeh);
        }
        this.bloom = new UnrealBloomPass(size, this.bloomBase, 0.35, 0.75);
        this.composer.addPass(this.bloom);
        this.composer.addPass(new OutputPass());
        this.grain = new ShaderPass(GRAIN);
        this.composer.addPass(this.grain);
        this.applyLayout();
        this.onResize();
        this.ro = new ResizeObserver(() => this.onResize());
        this.ro.observe(container);
        window.addEventListener("pointermove", this.onPointer);
        container.addEventListener("click", this.onClick);
        this.clock.start();
        this.loop();
    }
    /* ---------------------------------------------------------------- */
    makeStars(count, rMin, rMax, size) {
        const pos = new Float32Array(count * 3);
        const col = new Float32Array(count * 3);
        const c = new THREE.Color();
        for (let i = 0; i < count; i++) {
            const u = Math.random() * 2 - 1;
            const a = Math.random() * Math.PI * 2;
            const r = rMin + Math.random() * (rMax - rMin);
            const q = Math.sqrt(1 - u * u);
            pos.set([Math.cos(a) * q * r, u * r, Math.sin(a) * q * r], i * 3);
            const k = Math.random();
            c.set(k < 0.8 ? 0xffffff : k < 0.9 ? 0xfff1dc : 0xdce8ff).multiplyScalar(0.12 + Math.pow(Math.random(), 4) * 0.9);
            col.set([c.r, c.g, c.b], i * 3);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        g.setAttribute("color", new THREE.BufferAttribute(col, 3));
        const p = new THREE.Points(g, new THREE.PointsMaterial({ size, map: glowTexture(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: false, toneMapped: false }));
        p.frustumCulled = false;
        return p;
    }
    makeDust(count) {
        const pos = new Float32Array(count * 3);
        const col = new Float32Array(count * 3);
        const c = new THREE.Color();
        for (let i = 0; i < count; i++) {
            pos.set([-60 + Math.random() * 600, -40 + Math.random() * 200, -120 + Math.random() * 180], i * 3);
            c.set(0xffffff).multiplyScalar(0.4 + Math.random() * 0.6);
            col.set([c.r, c.g, c.b], i * 3);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        g.setAttribute("color", new THREE.BufferAttribute(col, 3));
        const p = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.16, map: glowTexture(), vertexColors: true, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, toneMapped: false }));
        p.frustumCulled = false;
        return p;
    }
    pulse(a = 1) {
        this.bloomKick = Math.max(this.bloomKick, a);
    }
    applyLayout() {
        this.slides.forEach((b) => {
            const L = this.mobile ? b.layout.mobile : b.layout.desktop;
            b.content.position.set(L.x, L.y, 0);
            b.content.scale.setScalar(L.s);
            b.onLayout?.(this.mobile);
        });
    }
    onResize = () => {
        const w = this.container.clientWidth || window.innerWidth;
        const h = this.container.clientHeight || window.innerHeight;
        const mobile = window.innerWidth < 768 || w / h < 0.85;
        const changed = mobile !== this.mobile;
        this.mobile = mobile;
        this.ctx.mobile = mobile;
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 2));
        this.renderer.setSize(w, h);
        this.composer.setPixelRatio(this.renderer.getPixelRatio());
        this.composer.setSize(w, h);
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        if (this.bokeh)
            this.bokeh.enabled = !mobile;
        if (changed || this.slides.length)
            this.applyLayout();
    };
    onPointer = (e) => {
        this.rawPointer.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    };
    onClick = (e) => {
        const r = this.container.getBoundingClientRect();
        const v = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        this.ray.setFromCamera(v, this.camera);
        this.slides[this.current]?.click?.(this.ray);
    };
    /* ---------------------------------------------------------------- */
    baseFov() {
        return this.camera.aspect < 1 ? 68 : 50;
    }
    start() {
        gsap.to(this.grain.uniforms.fade, { value: 1, duration: 2.6, ease: "power2.inOut" });
        this.goTo(0, true);
    }
    goTo(i, first = false) {
        if (i === this.current || i < 0 || i >= this.slides.length)
            return;
        const prev = this.current;
        if (prev >= 0)
            this.slides[prev].leave();
        this.from.pos.copy(this.pose.pos);
        this.from.look.copy(this.pose.look);
        this.current = i;
        const b = this.slides[i];
        b.group.visible = true;
        this.camT = 0;
        this.travel = first ? 1 : 0;
        this.camTL?.kill();
        const tl = gsap.timeline();
        this.camTL = tl;
        const T = 1.9;
        if (!first)
            tl.to(this, { travel: 1, duration: T, ease: "power3.inOut" });
        tl.add(() => {
            this.slides.forEach((s, k) => {
                if (k !== i)
                    s.group.visible = false;
            });
        }, first ? 0 : T);
        tl.add(() => b.enter(), first ? 0.9 : T - 0.5);
        tl.to(this, { camT: 1, duration: b.camDuration, ease: b.camEase }, first ? 0 : T);
        if (!first)
            tl.to(this, { fovKick: 1, duration: T * 0.5, ease: "power2.in" }, 0).to(this, { fovKick: 0, duration: T * 0.5, ease: "power2.out" }, T * 0.5);
    }
    setSub(i) {
        this.slides[this.current]?.setSub?.(i);
    }
    /* ---------------------------------------------------------------- */
    loop = () => {
        if (this.disposed)
            return;
        this.raf = requestAnimationFrame(this.loop);
        const dt = Math.min(this.clock.getDelta(), NOLAG ? 1 : 0.05);
        this.time += dt;
        const t = this.time;
        // smoothed pointer
        this.pointer.x += (this.rawPointer.x - this.pointer.x) * 0.05;
        this.pointer.y += (this.rawPointer.y - this.pointer.y) * 0.05;
        const b = this.slides[this.current];
        if (b) {
            this.tmp.fov = 0;
            b.cam(this.camT, t, this.tmp);
            const a = b.group.position;
            this.tmp.pos.add(a);
            this.tmp.look.add(a);
            if (this.travel < 1) {
                this.pose.pos.lerpVectors(this.from.pos, this.tmp.pos, this.travel);
                this.pose.look.lerpVectors(this.from.look, this.tmp.look, this.travel);
            }
            else {
                this.pose.pos.copy(this.tmp.pos);
                this.pose.look.copy(this.tmp.look);
            }
            this.pose.fov = this.tmp.fov;
            b.update(t, dt);
        }
        this.camera.position.set(this.pose.pos.x + this.pointer.x * 0.35, this.pose.pos.y + this.pointer.y * 0.2, this.pose.pos.z);
        this.camera.lookAt(this.pose.look);
        const fov = this.baseFov() + this.pose.fov + this.fovKick * 16;
        if (Math.abs(fov - this.camera.fov) > 0.01) {
            this.camera.fov = fov;
            this.camera.updateProjectionMatrix();
        }
        // background follows the camera
        this.stars.position.copy(this.camera.position).multiplyScalar(0.93);
        this.stars.rotation.y = t * 0.002;
        // depth of field
        if (this.bokeh && this.bokeh.enabled) {
            const f = this.camera.position.distanceTo(this.pose.look);
            const u = this.bokeh.uniforms;
            u.focus.value += (f - u.focus.value) * 0.08;
        }
        // bloom pulse
        this.bloomKick *= Math.exp(-dt * 2.2);
        this.bloom.strength = this.bloomBase + this.bloomKick * 0.25;
        this.grain.uniforms.time.value = t * 7.3;
        this.composer.render(dt);
    };
    dispose() {
        this.disposed = true;
        cancelAnimationFrame(this.raf);
        this.ro.disconnect();
        window.removeEventListener("pointermove", this.onPointer);
        this.container.removeEventListener("click", this.onClick);
        this.camTL?.kill();
        this.renderer.dispose();
        this.renderer.forceContextLoss();
        this.renderer.domElement.remove();
    }
}
