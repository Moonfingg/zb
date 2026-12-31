import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { SpaceScene } from "./three/SpaceScene.js";
import Overlay from "./components/Overlay.js";
import Hud from "./components/Hud.js";
import { audio } from "./audio/engine.js";
import { playMusic } from "./audio/music.js";
import { SLIDES } from "./data/slides.js";
const N = SLIDES.length;
export default function App() {
    const canvasRef = useRef(null);
    const flashRef = useRef(null);
    const sceneRef = useRef(null);
    const indexRef = useRef(0);
    const lockRef = useRef(0);
    const startedRef = useRef(false);
    const [index, setIndex] = useState(0);
    const [sub, setSub] = useState(-1);
    const [started, setStarted] = useState(false);
    const [muted, setMuted] = useState(true);
    const [webglFail, setWebglFail] = useState(false);
    const [errorText, setErrorText] = useState("");
    /* ---- create the 3D scene ---- */
    useEffect(() => {
        if (!canvasRef.current)
            return;
        let scene = null;
        try {
            scene = new SpaceScene(canvasRef.current, {
                onSub: (i) => setSub(i),
                onFlash: (kind) => {
                    const el = flashRef.current;
                    if (!el)
                        return;
                    el.style.background =
                        kind === "gold"
                            ? "radial-gradient(circle at 35% 50%, rgba(255,240,200,1), rgba(245,158,11,.55) 35%, rgba(245,158,11,0) 70%)"
                            : "radial-gradient(circle, rgba(255,255,255,.9), rgba(255,255,255,0) 70%)";
                    gsap.fromTo(el, { opacity: 0 }, { opacity: 0.25, duration: 0.18, ease: "power2.out", yoyo: true, repeat: 1, onComplete: () => void gsap.set(el, { opacity: 0 }) });
                },
            });
        }
        catch (e) {
            console.error(e);
            setWebglFail(true);
            setErrorText(e instanceof Error ? e.message : String(e));
            return;
        }
        sceneRef.current = scene;
        return () => {
            scene?.dispose();
            sceneRef.current = null;
        };
    }, []);
    /* ---- navigation ---- */
    const go = useCallback((target) => {
        if (!startedRef.current)
            return;
        const t = Math.max(0, Math.min(N - 1, target));
        const prev = indexRef.current;
        const now = performance.now();
        if (t === prev || now < lockRef.current)
            return;
        lockRef.current = now + 1000;
        indexRef.current = t;
        setIndex(t);
        sceneRef.current?.goTo(t);
        if (t !== N - 1)
            audio.whoosh(t > prev);
        audio.slide(t);
        playMusic(t);
        window.setTimeout(() => audio.cue(t), 1500);
    }, []);
    const start = (withSound) => {
        audio.muted = !withSound;
        audio.init();
        audio.resume();
        audio.setMuted(!withSound);
        audio.slide(0);
        playMusic(0);
        setMuted(!withSound);
        startedRef.current = true;
        setStarted(true);
        sceneRef.current?.start();
    };
    const replay = () => {
        lockRef.current = 0;
        go(0);
    };
    /* ---- input: keys, wheel, swipe ---- */
    useEffect(() => {
        const blocked = () => !!document.querySelector("[data-modal]");
        const onKey = (e) => {
            if (blocked())
                return;
            if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key)) {
                e.preventDefault();
                go(indexRef.current + 1);
            }
            else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) {
                e.preventDefault();
                go(indexRef.current - 1);
            }
            else if (e.key === "Home")
                go(0);
            else if (e.key === "End")
                go(N - 1);
        };
        let acc = 0;
        let accTimer = 0;
        const onWheel = (e) => {
            if (blocked())
                return;
            acc += e.deltaY + e.deltaX;
            window.clearTimeout(accTimer);
            accTimer = window.setTimeout(() => (acc = 0), 160);
            if (Math.abs(acc) > 50) {
                go(indexRef.current + (acc > 0 ? 1 : -1));
                acc = 0;
            }
        };
        let sx = 0, sy = 0;
        const onTS = (e) => {
            sx = e.touches[0].clientX;
            sy = e.touches[0].clientY;
        };
        const onTE = (e) => {
            if (blocked())
                return;
            const dx = e.changedTouches[0].clientX - sx;
            const dy = e.changedTouches[0].clientY - sy;
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 50)
                return;
            const d = Math.abs(dy) > Math.abs(dx) ? -dy : -dx;
            go(indexRef.current + (d > 0 ? 1 : -1));
        };
        window.addEventListener("keydown", onKey);
        window.addEventListener("wheel", onWheel, { passive: true });
        window.addEventListener("touchstart", onTS, { passive: true });
        window.addEventListener("touchend", onTE, { passive: true });
        return () => {
            window.removeEventListener("keydown", onKey);
            window.removeEventListener("wheel", onWheel);
            window.removeEventListener("touchstart", onTS);
            window.removeEventListener("touchend", onTE);
        };
    }, [go]);
    const toggleSound = () => {
        const m = !muted;
        if (!audio.started) {
            audio.muted = m;
            audio.init();
            audio.slide(indexRef.current);
            playMusic(indexRef.current);
        }
        audio.setMuted(m);
        setMuted(m);
    };
    const fullscreen = () => {
        if (document.fullscreenElement)
            document.exitFullscreen();
        else
            document.documentElement.requestFullscreen?.();
    };
    return (_jsxs("div", { className: "relative h-[100dvh] w-full overflow-hidden bg-space", children: [_jsx("div", { ref: canvasRef, className: "absolute inset-0" }), webglFail && !started && (_jsx("div", { className: "absolute inset-x-0 bottom-3 z-[60] flex justify-center px-4 text-center", children: _jsxs("p", { className: "max-w-lg text-xs text-slate-400", children: ["3D-\u0433\u0440\u0430\u0444\u0438\u043A\u0430 \u043D\u0435 \u0437\u0430\u043F\u0443\u0441\u0442\u0438\u043B\u0430\u0441\u044C, \u043F\u043E\u044D\u0442\u043E\u043C\u0443 \u043F\u0440\u0435\u0437\u0435\u043D\u0442\u0430\u0446\u0438\u044F \u043E\u0442\u043A\u0440\u043E\u0435\u0442\u0441\u044F \u0431\u0435\u0437 \u043D\u0435\u0451. \u041F\u0435\u0440\u0435\u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u0435 \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0443, \u0437\u0430\u043A\u0440\u043E\u0439\u0442\u0435 \u043B\u0438\u0448\u043D\u0438\u0435 \u0432\u043A\u043B\u0430\u0434\u043A\u0438 \u0438\u043B\u0438 \u043E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 \u0435\u0451 \u0432 \u0434\u0440\u0443\u0433\u043E\u043C \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u0435. \u041F\u0440\u0438\u0447\u0438\u043D\u0430: ", errorText] }) })), _jsx(Overlay, { index: index, started: started, sub: sub, onSub: (i) => sceneRef.current?.setSub(i), onReplay: replay }), started && _jsx(Hud, { index: index, muted: muted, onGo: go, onToggleSound: toggleSound, onFullscreen: fullscreen }), _jsx("div", { ref: flashRef, className: "pointer-events-none absolute inset-0 z-40 opacity-0 mix-blend-screen" }), !started && (_jsxs("div", { className: "absolute inset-0 z-50 flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,#000000,#000000_70%)] px-6 text-center", children: [_jsxs("h1", { className: "font-head text-3xl font-black leading-tight md:text-6xl", children: ["\u0412\u0435\u043B\u0438\u043A\u0438\u0435 \u0441\u043F\u043E\u0440\u0442\u0438\u0432\u043D\u044B\u0435 ", _jsx("br", {}), _jsx("span", { className: "text-glow-gold", children: "\u0434\u043E\u0441\u0442\u0438\u0436\u0435\u043D\u0438\u044F \u041A\u0430\u0437\u0430\u0445\u0441\u0442\u0430\u043D\u0430" })] }), _jsx("p", { className: "mt-4 max-w-md text-base text-slate-200", children: "\u0421\u0435\u0440\u0436\u0430\u043D \u0411\u0456\u0440\u0436\u0430\u043D, \u0422\u0430\u0441\u043F\u043E\u043B\u0430\u0442 \u0422\u0435\u043C\u0456\u0440\u043F\u043E\u043B\u0430\u0442, \u041A\u0430\u0434\u0435\u043D \u041C\u0443\u0441\u0442\u0430\u0444\u0430, \u0416\u0430\u049B\u0441\u044B\u0431\u0435\u043A \u0418\u043B\u0438\u044F\u0441, \u0416\u0430\u043D\u0430\u0442 \u041D\u04B1\u0440\u0438\u0441\u043B\u0430\u043C" }), _jsx("div", { className: "mt-8", children: _jsx("button", { className: "btn btn-gold", onClick: () => start(true), children: "\u041D\u0430\u0447\u0430\u0442\u044C" }) })] }))] }));
}
