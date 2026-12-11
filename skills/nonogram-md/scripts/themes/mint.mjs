// mint: graphite ink on white, one mint accent, monospace throughout.
export default {
  id: 'mint',
  label: 'Mint',
  mood: 'Graphite on white with a mint accent, set in a monospace face.',
  fonts: ['JetBrains+Mono:wght@400;500;700;800'],
  css: `
.theme-mint{--paper:#fff;--ink:#22272b;--accent:#5fd3a8;--tint:#e3f6ed;--body:"JetBrains Mono","Noto Sans Arabic","Noto Sans Hebrew",ui-monospace,"SF Mono",Menlo,Consolas,monospace;--num:var(--body);--num-weight:700;
  --line:#565d63;--line5:#22272b;--frame:#22272b;--fill:#22272b;--clue:#22272b}
.theme-mint .pg-head{height:6.5mm;margin-bottom:2.5mm;align-items:center;border-bottom:.45mm solid var(--ink);font-size:.82em}
.theme-mint .pg-title{font-weight:800}
.theme-mint .pg-title::before{content:"> ";color:var(--accent)}
.theme-mint .pg-sec{color:#5b646b}
.theme-mint .is-solutions .pg-sec{background:var(--accent);color:var(--ink);font-weight:700;padding:.1em .7em;border-radius:.3em}
.theme-mint .ng-cap{font-size:1.15em;font-weight:700;align-items:center}
.theme-mint .ng-k4 .ng-cap,.theme-mint .ng-k6 .ng-cap{font-size:.92em}
.theme-mint .ng-kind{font-size:.72em;font-weight:700;background:var(--tint);border:.3mm solid var(--accent);border-radius:.35em;padding:.15em .55em}
.theme-mint .is-solution .ng-kind{background:var(--accent)}
.theme-mint .ng-size{font-weight:500}
.theme-mint .ng-size::before{content:"("}
.theme-mint .ng-size::after{content:")"}
.theme-mint .ng-band-odd{fill:var(--tint)}
.theme-mint .pg-foot{font-size:.8em;font-weight:500;color:#5b646b}
.theme-mint .pg-no::before{content:"[ "}
.theme-mint .pg-no::after{content:" ]"}
.theme-mint.cover{background:linear-gradient(112deg,var(--tint) 0 61%,#fff 61.1%)}
.theme-mint .cover-orn{width:62%;--a:var(--ink);--b:var(--accent)}
.theme-mint .orn-a{fill:var(--ink)}
.theme-mint .orn-b{fill:var(--accent)}
.theme-mint .cover-text{margin-top:16mm}
.theme-mint .cover-title{font-size:calc(var(--k) * 40pt);line-height:1.05;font-weight:800;letter-spacing:-.03em;max-width:88%}
.theme-mint .cover-sub{margin-top:5mm;font-size:1.25em;font-weight:500;max-width:70%}
.theme-mint .cover-author{margin-top:8mm;display:inline-block;font-weight:700;background:var(--accent);padding:.35em .9em;border-radius:.4em}
.theme-mint .cover-intro{margin-top:12mm;max-width:66%;font-size:.95em;line-height:1.55}
.theme-mint .toc-head{margin-top:auto;font-weight:800;border-bottom:.45mm solid var(--ink);padding-bottom:1.5mm;margin-bottom:2mm}
.theme-mint .toc{margin-top:0;font-size:.9em;line-height:1.75}
.theme-mint .toc-n{color:#2f9e77;font-weight:700}
.theme-mint .toc-p{font-weight:700}`,
};
