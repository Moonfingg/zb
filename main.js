import { jsx as _jsx } from "react/jsx-runtime";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.js";
import gsap from "gsap";
if (location.search.includes("nolag"))
    gsap.ticker.lagSmoothing(0);
createRoot(document.getElementById("root")).render(_jsx(StrictMode, { children: _jsx(App, {}) }));
