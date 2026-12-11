// playroom: a children's activity book. Round letters, thick lines, bright blocks.
export default {
  id: 'playroom',
  label: 'Playroom',
  mood: "A children's activity book: round letters, thick lines and bright colour blocks.",
  fonts: ['Baloo+2:wght@500;700;800', 'Nunito:wght@600;800'],
  css: `
.theme-playroom{--paper:#fff;--ink:#2b2850;--coral:#ff5d73;--sun:#ffd23f;--sky:#39c0ed;--body:"Nunito","Noto Sans Arabic","Noto Sans Hebrew","Avenir Next","Trebuchet MS",sans-serif;--display:"Baloo 2","Noto Sans Arabic","Noto Sans Hebrew","Nunito","Arial Rounded MT Bold",sans-serif;--num:"Baloo 2","Nunito",sans-serif;--num-weight:700;
  --line:#a9a7c4;--line5:#2b2850;--frame:#2b2850;--fill:#2b2850;--clue:#2b2850}
.theme-playroom .pg-head{height:7.5mm;margin-bottom:1.5mm;align-items:center;font:800 1em/1 var(--display)}
.theme-playroom .pg-title{background:var(--sun);padding:.42em 1em .3em;border-radius:99em}
.theme-playroom .pg-sec{color:var(--coral)}
.theme-playroom .ng-cap{align-items:center;gap:.6em}
.theme-playroom .ng-kind{display:inline-flex;align-items:center;gap:.4em;font:800 .85em/1 var(--display);color:var(--coral)}
.theme-playroom .ng-num{display:inline-flex;align-items:center;justify-content:center;min-width:1.9em;height:1.9em;padding:.12em .3em 0;border-radius:99em;background:var(--coral);color:#fff}
.theme-playroom .is-solution .ng-kind{color:#1493c2}
.theme-playroom .is-solution .ng-num{background:var(--sky)}
.theme-playroom .ng-title{font:800 1.6em/1.25 var(--display)}
.theme-playroom .ng-k4 .ng-title,.theme-playroom .ng-k6 .ng-title{font-size:1.2em}
.theme-playroom .ng-size{font:700 .85em/1 var(--display);background:#eaf8fd;border-radius:99em;padding:.4em .8em .28em;margin-inline-start:auto}
.theme-playroom .ng-band-odd{fill:#fff4cc}
.theme-playroom .ng-line{stroke-width:calc(var(--t) * 1.5)}
.theme-playroom .ng-line5{stroke-width:calc(var(--b) * 1.5);stroke-linecap:round}
.theme-playroom .ng-frame{stroke-width:calc(var(--f) * 2);stroke-linejoin:round}
.theme-playroom .pg-foot{font:800 .95em/1 var(--display)}
.theme-playroom .pg-no{display:inline-flex;align-items:center;justify-content:center;min-width:6mm;height:6mm;padding:.1em .5em 0;border-radius:99em;background:var(--sun)}
.theme-playroom.cover{background:radial-gradient(circle calc(var(--k) * 62mm) at 97% 3%,var(--coral) 99.5%,transparent 100%),radial-gradient(circle calc(var(--k) * 48mm) at 5% 98%,var(--sky) 99.5%,transparent 100%),var(--sun)}
.theme-playroom .cover-in{padding:20mm 18mm 16mm}
.theme-playroom .cover-orn{width:58%;background:#fff;padding:4mm;border-radius:4mm;border:.9mm solid var(--ink)}
.theme-playroom .orn rect{rx:2px}
.theme-playroom .orn-a{fill:var(--ink)}
.theme-playroom .orn-b{fill:var(--coral)}
.theme-playroom .cover-text{margin-top:14mm}
.theme-playroom .cover-title{font:800 calc(var(--k) * 50pt)/1 var(--display);letter-spacing:-.01em;max-width:92%}
.theme-playroom .cover-sub{margin-top:4mm;font:700 1.5em/1.25 var(--display)}
.theme-playroom .cover-author{margin-top:5mm;font-weight:800}
.theme-playroom .cover-intro{margin-top:9mm;background:#fff;border-radius:4mm;padding:5mm 6mm;line-height:1.5;font-weight:600;border:.9mm solid var(--ink)}
.theme-playroom .toc-head{margin-top:auto;font:800 1.2em/1 var(--display);margin-bottom:2mm;padding-top:6mm}
.theme-playroom .toc{margin-top:0;background:#fff;border-radius:4mm;padding:4mm 6mm;font-weight:600;line-height:1.7;border:.9mm solid var(--ink)}
.theme-playroom .toc-n{font:800 1em/1 var(--display);color:var(--coral)}
.theme-playroom .toc-p{font:800 1em/1 var(--display)}`,
};
