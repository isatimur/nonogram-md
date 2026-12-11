// arcade: an 8-bit cabinet. Pixel headings, cobalt fills, a yellow highlight.
export default {
  id: 'arcade',
  label: 'Arcade',
  mood: 'An 8-bit cabinet: pixel headings, cobalt ink and a yellow highlight.',
  fonts: ['Press+Start+2P', 'Space+Mono:wght@400;700'],
  css: `
.theme-arcade{--paper:#fff;--ink:#14143a;--blue:#2438d6;--yellow:#ffd60a;--body:"Space Mono","Noto Sans Arabic","Noto Sans Hebrew","Courier New",monospace;--display:"Press Start 2P","Noto Sans Arabic","Noto Sans Hebrew","Space Mono",monospace;--num:"Space Mono","Courier New",monospace;--num-weight:700;
  --line:#7f86c9;--line5:#2438d6;--frame:#14143a;--fill:#2438d6;--clue:#14143a}
.theme-arcade .pg-head{height:7mm;margin-bottom:2mm;align-items:center;background:var(--ink);color:#fff;padding:0 3mm;font:400 .62em/1 var(--display)}
.theme-arcade .pg-sec{color:var(--yellow)}
.theme-arcade .ng-cap{align-items:center;gap:.8em}
.theme-arcade .ng-kind{font:400 .6em/1 var(--display);background:var(--yellow);padding:.7em .8em;box-shadow:.6mm .6mm 0 var(--ink)}
.theme-arcade .is-solution .ng-kind{background:var(--blue);color:#fff}
.theme-arcade .ng-title{font:400 .92em/1.6 var(--display);text-transform:uppercase}
.theme-arcade .ng-k4 .ng-title,.theme-arcade .ng-k6 .ng-title{font-size:.7em}
.theme-arcade .ng-size{font-weight:700;font-size:.85em;color:var(--blue);margin-inline-start:auto}
.theme-arcade .ng-band-odd{fill:#fff6c2}
.theme-arcade .ng-frame{stroke-width:calc(var(--f) * 1.9)}
.theme-arcade .ng-line5{stroke-width:calc(var(--b) * 1.2)}
.theme-arcade .pg-foot{font:400 .6em/1 var(--display)}
.theme-arcade .pg-no{background:var(--ink);color:var(--yellow);padding:.7em .9em}
.theme-arcade.cover{background:var(--blue);color:#fff}
.theme-arcade .cover-in{padding:18mm 16mm 16mm}
.theme-arcade .cover-orn{background:var(--ink);padding:5mm;box-shadow:2mm 2mm 0 var(--yellow)}
.theme-arcade .orn-a{fill:#fff}
.theme-arcade .orn-b{fill:var(--yellow)}
.theme-arcade .cover-text{margin-top:calc(var(--k) * 15mm)}
.theme-arcade .cover-title{font:400 calc(var(--k) * 27pt)/1.45 var(--display);color:var(--yellow);text-transform:uppercase;text-shadow:1.1mm 1.1mm 0 var(--ink)}
.theme-arcade .cover-sub{margin-top:7mm;font-size:1.25em;font-weight:700;line-height:1.4}
.theme-arcade .cover-author{margin-top:6mm;font:400 .68em/1.6 var(--display)}
.theme-arcade .cover-intro{margin-top:calc(var(--k) * 10mm);background:#fff;color:var(--ink);padding:5mm 6mm;box-shadow:2mm 2mm 0 var(--ink);line-height:1.5;font-size:.95em}
.theme-arcade .toc-head{margin-top:auto;font:400 .7em/1 var(--display);color:var(--yellow);margin-bottom:3mm;padding-top:calc(var(--k) * 6mm)}
.theme-arcade .toc{margin-top:0;font-size:.92em;line-height:1.7}
.theme-arcade .toc-n,.theme-arcade .toc-p{color:var(--yellow);font-weight:700}`,
};
