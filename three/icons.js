export const GLOBAL = {
    background: "Solid pure white background (#FFFFFF), zero floor shadows",
    lighting: "Even studio lighting, soft ambient occlusion, clean highlights",
    camera: "Front-centered isometric view, orthographic perspective, fully isolated object",
};
export const TARGET = "Image-to-3D AI Generation (Meshy, Tripo3D, Rodin)";
// ---------- point helpers ----------
const cubic = (a, b, c, d, n = 24) => Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, u = 1 - t;
    return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]);
});
const line = (a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
const join = (...parts) => parts.flatMap((p, i) => (i ? p.slice(1) : p));
// ---------- 1. ring slash ----------
const BLACK = "#050506";
const ring = [
    {
        kind: "extrude", color: BLACK, z: -60, depth: 130, bevel: 52,
        d: "M 866 301 C 800 248 722 217 637 217 C 414 217 232 393 232 610 C 232 697 270 770 328 833 L 427 736 C 395 700 380 655 380 605 C 380 474 493 368 636 368 C 690 368 735 380 778 397 Z",
    },
    {
        kind: "extrude", color: BLACK, z: -60, depth: 130, bevel: 52,
        d: "M 990 448 C 1025 495 1042 550 1042 610 C 1042 826 861 1003 637 1003 C 566 1003 498 990 440 972 L 345 985 L 455 855 L 508 816 C 545 832 590 842 636 842 C 774 842 886 736 886 605 C 886 575 882 548 878 538 L 915 470 Z",
    },
    {
        kind: "extrude", color: BLACK, z: -30, depth: 118, bevel: 14,
        d: "M 1153 123 C 1040 185 940 245 866 303 C 700 440 540 610 427 736 C 370 810 320 890 272 970 C 340 935 400 885 455 830 C 640 655 780 545 925 458 L 995 445 Z",
    },
    {
        kind: "extrude", color: BLACK, z: -30, depth: 100, bevel: 11,
        d: "M 427 736 C 370 810 320 890 272 970 C 340 935 400 885 455 830 L 508 816 L 455 855 L 345 985 L 126 1125 C 190 1040 260 930 328 833 Z",
    },
];
// ---------- 2. winking B mascot ----------
const LIME = "#b5f52c", PINK = "#ff2288", CORE = "#111113";
const star = (x, y, r) => {
    const k = r * 0.2;
    return {
        kind: "extrude", color: LIME, z: -20, depth: 60, bevel: 15,
        d: `M ${x} ${y - r} C ${x + k} ${y - k} ${x + k} ${y - k} ${x + r} ${y} C ${x + k} ${y + k} ${x + k} ${y + k} ${x} ${y + r} C ${x - k} ${y + k} ${x - k} ${y + k} ${x - r} ${y} C ${x - k} ${y - k} ${x - k} ${y - k} ${x} ${y - r} Z`,
    };
};
const mascot = [
    {
        kind: "extrude", color: CORE, z: -110, depth: 140, bevel: 32,
        d: "M 210 520 C 190 440 230 370 290 320 C 370 240 470 192 570 190 C 680 190 750 260 745 360 C 830 355 950 390 1010 470 C 1060 540 1080 610 1070 700 C 1062 780 1030 825 1005 855 C 1010 940 960 1010 880 1040 C 800 1072 700 1075 620 1072 C 500 1070 400 1020 355 930 C 320 860 320 760 345 660 C 290 665 215 600 210 520 Z",
    },
    {
        kind: "extrude", color: LIME, z: 20, depth: 80, bevel: 24,
        d: "M 200 525 C 190 450 225 385 285 325 C 370 240 465 195 555 193 C 650 195 700 260 690 330 C 685 355 670 375 660 385 C 700 360 750 362 800 370 C 930 395 1030 500 1030 630 C 1030 720 975 775 900 805 C 800 840 715 870 665 920 C 645 950 655 985 690 1000 C 720 1012 750 1015 752 1030 C 720 1060 640 1060 575 1058 C 470 1050 380 985 345 890 C 320 820 325 720 370 640 C 300 660 205 610 200 525 Z",
        holes: [
            "M 270 500 C 265 430 320 350 400 300 C 470 258 560 255 600 290 C 625 320 600 370 548 405 C 535 440 550 468 590 468 C 630 465 660 425 720 428 C 850 435 945 520 950 620 C 950 690 905 720 850 740 C 720 785 620 830 540 900 C 500 940 475 970 460 985 C 410 940 375 880 375 800 C 375 720 420 660 440 610 C 455 560 420 515 380 525 C 330 545 275 545 270 500 Z",
        ],
    },
    { kind: "extrude", color: PINK, z: 20, depth: 52, bevel: 12, d: "M 272 487 C 285 370 420 265 540 268 C 575 270 582 295 575 320 C 550 400 495 435 475 495 C 470 515 460 522 450 515 C 400 465 340 520 290 515 C 272 512 270 505 272 487 Z" },
    { kind: "extrude", color: PINK, z: 20, depth: 52, bevel: 12, d: "M 490 703 C 560 695 610 730 628 768 C 560 810 490 850 465 900 C 445 930 430 955 415 945 C 385 910 370 870 375 830 C 385 760 430 715 490 703 Z" },
    { kind: "extrude", color: PINK, z: 10, depth: 52, bevel: 12, d: "M 668 975 C 700 915 850 930 950 870 C 955 920 900 970 830 985 C 750 1000 690 995 668 975 Z" },
    { kind: "extrude", color: PINK, z: 20, depth: 42, bevel: 9, d: "M 672 650 C 700 645 730 635 762 635 C 772 690 745 718 715 715 C 685 705 672 675 672 650 Z" },
    { kind: "sweep", color: LIME, pts: line([589, 552], [617, 640]), r: 27, rz: 24, z: 55 },
    { kind: "sweep", color: LIME, pts: join(line([840, 527], [778, 572]), line([778, 572], [850, 602])), r: 23, rz: 22, z: 55 },
    star(945, 322, 96),
    star(257, 757, 88),
];
// ---------- 3. ionic column ----------
// Volute: radius shrinks while winding from the top, outward, down and back in.
const volute = (cx, cy, dir) => Array.from({ length: 121 }, (_, i) => {
    const t = i / 120;
    const a = Math.PI * 2 * 1.8 * t;
    const r = 106 - 88 * t;
    return [cx - dir * r * Math.sin(a), cy - r * Math.cos(a)];
});
const COL = "#060608";
const flute = (x1, x2) => {
    const cx = (x1 + x2) / 2, rad = (x2 - x1) / 2;
    const arc = Array.from({ length: 25 }, (_, i) => {
        const a = Math.PI - (Math.PI * i) / 24;
        return [cx + rad * Math.cos(a), 575 - rad * Math.sin(a)];
    });
    return { kind: "sweep", color: COL, pts: join(line([x1, 1018], [x1, 575]), arc, line([x2, 575], [x2, 1018])), r: 27, rz: 30, z: 0 };
};
const column = [
    { kind: "extrude", color: COL, z: -90, depth: 180, bevel: 14, d: "M 108 213 L 1145 213 L 1103 340 L 150 340 Z" },
    { kind: "extrude", color: COL, z: -70, depth: 140, bevel: 10, d: "M 222 326 L 1032 326 L 1002 390 L 250 390 Z" },
    {
        kind: "extrude", color: COL, z: -55, depth: 100, bevel: 16,
        d: "M 258 390 C 180 390 133 450 133 525 C 133 595 190 648 260 648 C 330 648 385 598 385 530 C 385 510 380 495 372 490 L 882 490 C 874 500 869 515 869 530 C 869 598 924 650 994 650 C 1065 650 1120 595 1120 525 C 1120 450 1070 390 995 390 Z",
    },
    { kind: "sweep", color: COL, pts: join(volute(260, 525, -1).reverse().map(([x, y]) => [x, y]), line([260, 419], [993, 419]), volute(993, 525, 1).map(([x, y]) => [x, y])), r: 24, rz: 26, z: 45 },
    { kind: "sweep", color: COL, pts: line([343, 610], [343, 1015]), r: 32, rz: 34, z: 0 },
    { kind: "sweep", color: COL, pts: line([913, 610], [913, 1015]), r: 32, rz: 34, z: 0 },
    flute(432, 514),
    flute(591, 666),
    flute(742, 823),
];
// ---------- 4. whale ----------
const whale = [
    {
        kind: "extrude", color: "#1f55f5", z: -75, depth: 140, bevel: 34,
        d: "M 135 600 C 135 450 260 345 440 315 C 500 305 540 300 560 300 C 610 278 680 278 700 298 C 690 330 655 340 655 385 C 720 425 790 500 862 560 C 880 570 885 540 885 500 C 870 460 780 430 768 340 C 758 270 790 240 825 245 C 880 260 950 310 985 375 C 1025 330 1080 290 1130 285 C 1165 290 1170 370 1140 420 C 1110 480 1065 500 1015 515 C 1005 560 1000 640 960 720 C 940 760 920 790 900 815 C 940 860 1010 890 1015 910 C 1000 945 930 965 870 962 C 820 955 780 940 755 930 C 700 975 620 998 545 998 C 320 995 135 820 135 600 Z",
    },
    {
        kind: "extrude", color: "#d3dcff", z: 30, depth: 48, bevel: 10,
        d: "M 200 620 C 205 580 240 565 285 565 C 400 565 480 630 560 720 C 620 795 690 860 750 890 C 690 930 630 948 565 948 C 390 945 205 800 200 620 Z",
    },
    {
        kind: "extrude", color: "#d3dcff", z: 30, depth: 48, bevel: 10,
        d: "M 708 588 C 735 565 778 590 786 630 C 792 668 768 680 740 668 C 705 650 685 608 708 588 Z",
    },
    { kind: "sweep", color: "#1f55f5", pts: join(cubic([190, 585], [240, 525], [330, 535], [420, 560]), cubic([420, 560], [560, 610], [640, 820], [775, 895])), r: 24, rz: 22, z: 55 },
];
// ---------- 5. hex knot ----------
// One ribbon, repeated every 60°. Each ramps in z so crossings weave consistently.
const C = [633, 634];
const rot = (p, a) => {
    const x = p[0] - C[0], y = p[1] - C[1];
    return [C[0] + x * Math.cos(a) - y * Math.sin(a), C[1] + x * Math.sin(a) + y * Math.cos(a)];
};
const arm = join(cubic([731, 289], [690, 215], [610, 195], [530, 210]), cubic([530, 210], [440, 230], [378, 305], [378, 395]), line([378, 395], [378, 590]), cubic([378, 590], [378, 614], [386, 624], [406, 636]), line([406, 636], [611, 755]));
const knot = Array.from({ length: 6 }, (_, i) => ({
    kind: "sweep",
    color: "#10a97a",
    pts: arm.map((p) => rot(p, (i * Math.PI) / 3)),
    r: 36, rz: 36, z: [18, -18], square: 5,
}));
// ---------- 6. sunburst ----------
const petals = [
    [455, 318, 60], [715, 323, 53], [915, 417, 49], [962, 635, 58], [928, 842, 53],
    [778, 946, 57], [541, 961, 59], [359, 862, 50], [275, 675, 49], [308, 462, 53],
];
const notches = [
    [550, 555], [626, 540], [706, 558], [745, 610], [750, 668],
    [702, 718], [644, 735], [580, 720], [549, 672], [527, 615],
];
const burstPath = (() => {
    let d = `M ${notches[0]}`;
    petals.forEach(([x, y, r], i) => {
        const a = notches[i], b = notches[(i + 1) % 10];
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        const ang = Math.atan2(y - my, x - mx);
        for (let s = 0; s <= 16; s++) {
            // rounded-rectangle-like end cap
            const t = -Math.PI / 2 + (Math.PI * s) / 16;
            const u = Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** 0.7 * r * 0.75;
            const v = Math.sign(Math.sin(t)) * Math.abs(Math.sin(t)) ** 0.7 * r;
            d += ` L ${(x + u * Math.cos(ang) - v * Math.sin(ang)).toFixed(1)} ${(y + u * Math.sin(ang) + v * Math.cos(ang)).toFixed(1)}`;
        }
        d += ` L ${b}`;
    });
    return d + " Z";
})();
export const ICONS = [
    {
        id: 1, subject: "Glossy Ring Slash Logo", finish: "gloss", layers: ring,
        prompt: "Isolated 3D icon of a glossy black lacquer ring diagonally pierced by a sharp blade. High-reflection obsidian finish, crisp beveled edges, pure white background.",
    },
    {
        id: 2, subject: "Cute Winking B Character", finish: "vinyl", layers: mascot,
        prompt: "Isolated 3D graffiti mascot icon shaped like the letter B. Neon lime-green puffy border, black core with winking yellow-green face, hot pink inner accents, floating stars. Vinyl toy finish, pure white background.",
    },
    {
        id: 3, subject: "Glossy Ionic Column Logo", finish: "lacquer", layers: column,
        prompt: "Isolated 3D classical Greek column icon with rounded fluted pillars and scrolls. Polished jet-black plastic finish, clean specular highlights, pure white background.",
    },
    {
        id: 4, subject: "DeepSeek Whale Logo", finish: "matte", layers: whale,
        prompt: "Isolated 3D DeepSeek whale mascot leaping upward. Vibrant blue body, white belly and circular eye, smooth matte silicone texture, pure white background.",
    },
    {
        id: 5, subject: "OpenAI Knot Logo", finish: "matte", layers: knot,
        prompt: "Isolated 3D OpenAI interlocking hexagonal knot logo. Matte emerald-teal plastic texture, volumetric rounded ribbons, clean geometric bevels, pure white background.",
    },
    {
        id: 6, subject: "Claude Sunburst Logo", finish: "clay",
        layers: [{ kind: "extrude", color: "#ee6330", z: -40, depth: 80, bevel: 18, d: burstPath }],
        prompt: "Isolated 3D Anthropic Claude asterisk logo with rounded radial petals. Matte warm-orange ceramic clay finish, soft extruded edges, pure white background.",
    },
];
