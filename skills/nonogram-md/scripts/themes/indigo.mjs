// indigo: a nod to the puzzle's Japanese roots. Indigo ink, one vermilion seal.
export default {
  id: 'indigo',
  label: 'Indigo',
  mood: 'Indigo ink and a vermilion seal: a quiet Mincho serif with wide margins of air.',
  fonts: ['Shippori+Mincho:wght@500;700;800', 'Zen+Kaku+Gothic+New:wght@400;500;700'],
  css: `
.theme-indigo{--paper:#fbfaf7;--ink:#1c2a56;--red:#d5402b;--body:"Zen Kaku Gothic New","Noto Sans Arabic","Noto Sans Hebrew","Hiragino Sans","Yu Gothic",sans-serif;--display:"Shippori Mincho","Noto Sans Arabic","Noto Sans Hebrew","Hiragino Mincho ProN","Yu Mincho",serif;--num:"Zen Kaku Gothic New","Hiragino Sans",sans-serif;--num-weight:700;
  --cell:#fff;--line:#8b96bb;--line5:#1c2a56;--frame:#1c2a56;--fill:#1c2a56;--clue:#1c2a56}
.theme-indigo .pg-head{height:7mm;margin-bottom:2mm;align-items:flex-end;padding-bottom:1.6mm;border-bottom:.2mm solid var(--ink);font:500 .9em/1.2 var(--display);letter-spacing:.12em}
.theme-indigo .pg-sec{font:500 .78em/1.2 var(--body);letter-spacing:.2em;text-transform:uppercase}
.theme-indigo .ng-cap{align-items:center;gap:.8em}
.theme-indigo .ng-kind{display:inline-flex;align-items:center;gap:.5em;font-size:.7em;font-weight:500;letter-spacing:.2em;text-transform:uppercase}
.theme-indigo .ng-num{display:inline-flex;align-items:center;justify-content:center;min-width:2em;height:2em;padding:0 .3em;background:var(--red);color:#fff;font-weight:700;font-size:1.15em;letter-spacing:0;border-radius:.3em}
.theme-indigo .is-solution .ng-num{background:var(--ink)}
.theme-indigo .ng-title{font:700 1.55em/1.3 var(--display);letter-spacing:.04em}
.theme-indigo .ng-k4 .ng-title,.theme-indigo .ng-k6 .ng-title{font-size:1.15em}
.theme-indigo .ng-size{font-size:.78em;letter-spacing:.14em;margin-inline-start:auto}
.theme-indigo .ng-band-odd{fill:#eef0f7}
.theme-indigo .ng-line{stroke-width:calc(var(--t) * .9)}
.theme-indigo .pg-foot{font:500 .85em/1 var(--display);letter-spacing:.2em}
.theme-indigo .pg-no::before,.theme-indigo .pg-no::after{content:"";display:inline-block;width:8mm;height:.2mm;background:var(--ink);vertical-align:middle;margin:0 3mm}
.theme-indigo.cover{background:var(--ink);color:#fbfaf7}
.theme-indigo .cover-in{padding:22mm 20mm 18mm;position:relative}
.theme-indigo .cover-in::before{content:"";position:absolute;inset-inline-end:16mm;top:18mm;width:calc(var(--k) * 46mm);height:calc(var(--k) * 46mm);border-radius:50%;background:var(--red)}
.theme-indigo .cover-orn{order:5;width:56%;margin-top:12mm;position:relative}
.theme-indigo .orn-a{fill:#fbfaf7}
.theme-indigo .orn-b{fill:var(--red)}
.theme-indigo .cover-text{position:relative;margin-top:calc(var(--k) * 38mm)}
.theme-indigo .cover-title{font:800 calc(var(--k) * 44pt)/1.12 var(--display);letter-spacing:.02em}
.theme-indigo .cover-sub{margin-top:6mm;font:500 1.35em/1.4 var(--display);letter-spacing:.06em}
.theme-indigo .cover-author{margin-top:7mm;font-size:.8em;letter-spacing:.3em;text-transform:uppercase}
.theme-indigo .cover-intro{margin-top:11mm;max-width:74%;line-height:1.7;font-size:.95em;border-inline-start:.5mm solid var(--red);padding-inline-start:5mm}
.theme-indigo .toc-head{margin-top:auto;font:700 1.1em/1 var(--display);letter-spacing:.2em;margin-bottom:3mm}
.theme-indigo .toc{margin-top:0;font-size:.9em;line-height:1.75}
.theme-indigo .toc-t{font-family:var(--display);font-weight:500}
.theme-indigo .toc-n{color:#f08a79;font-weight:700}`,
};
