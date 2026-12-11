// gazette: the puzzle page of a broadsheet. Black ink, newsprint grey, double rules.
export default {
  id: 'gazette',
  label: 'Gazette',
  mood: 'A broadsheet puzzle page: high-contrast serif headlines, double rules, black ink on newsprint.',
  fonts: ['Playfair+Display:ital,wght@0,700;0,900;1,700', 'Libre+Franklin:wght@500;700;800', 'Source+Serif+4:wght@400;600'],
  css: `
.theme-gazette{--paper:#f1f0ec;--ink:#111;--body:"Source Serif 4","Noto Sans Arabic","Noto Sans Hebrew",Georgia,"Times New Roman",serif;--display:"Playfair Display","Noto Sans Arabic","Noto Sans Hebrew","Didot",Georgia,serif;--num:"Libre Franklin","Helvetica Neue",Arial,sans-serif;--num-weight:700;
  --cell:#fbfaf7;--line:#6d6c68;--line5:#111;--frame:#111;--fill:#111;--clue:#111}
.theme-gazette .pg-head{height:7mm;margin-bottom:2mm;align-items:center;border-top:.25mm solid #111;border-bottom:1.1mm double #111;font:700 .72em/1 var(--num);letter-spacing:.14em;text-transform:uppercase}
.theme-gazette .ng-cap{align-items:baseline;gap:.7em}
.theme-gazette .ng-kind{font:800 .68em/1 var(--num);letter-spacing:.14em;text-transform:uppercase;border:.3mm solid #111;padding:.35em .6em}
.theme-gazette .is-solution .ng-kind{background:#111;color:var(--paper)}
.theme-gazette .ng-title{font:italic 700 1.7em/1.2 var(--display)}
.theme-gazette .ng-k4 .ng-title,.theme-gazette .ng-k6 .ng-title{font-size:1.25em}
.theme-gazette .ng-size{font:500 .78em/1 var(--num);letter-spacing:.06em;margin-inline-start:auto}
.theme-gazette .ng-frame{stroke-width:calc(var(--f) * 1.5)}
.theme-gazette .pg-foot{font:700 .72em/1 var(--num);letter-spacing:.14em;border-top:.25mm solid #111;height:5mm;margin-top:2mm;align-items:flex-end}
.theme-gazette .pg-no::before{content:"— "}
.theme-gazette .pg-no::after{content:" —"}
.theme-gazette .cover-in{padding:16mm 16mm 14mm;text-align:center}
.theme-gazette .cover-orn{order:2;width:46%;margin:9mm auto 0}
.theme-gazette .orn-a{fill:#111}
.theme-gazette .orn-b{fill:#8d8c87}
.theme-gazette .cover-text{border-top:1.4mm double #111;border-bottom:1.4mm double #111;padding:9mm 0 8mm}
.theme-gazette .cover-title{font:900 calc(var(--k) * 52pt)/.98 var(--display);letter-spacing:-.015em}
.theme-gazette .cover-sub{margin-top:5mm;font:italic 700 1.5em/1.25 var(--display)}
.theme-gazette .cover-author{margin-top:5mm;font:700 .78em/1 var(--num);letter-spacing:.2em;text-transform:uppercase}
.theme-gazette .cover-intro{order:3;margin-top:9mm;columns:2;column-gap:8mm;column-rule:.25mm solid #111;text-align:justify;hyphens:auto;font-size:1.02em;line-height:1.45}
.theme-gazette .toc-head{order:4;margin-top:auto;font:800 .74em/1 var(--num);letter-spacing:.2em;text-transform:uppercase;border-bottom:.25mm solid #111;padding-bottom:2mm;margin-bottom:2mm}
.theme-gazette .toc{order:5;margin-top:0;text-align:start;line-height:1.6;column-rule:.25mm solid #111}
.theme-gazette .toc-n{font:700 .8em/1 var(--num)}
.theme-gazette .toc-t{font-style:italic;font-weight:600}
.theme-gazette .toc-s,.theme-gazette .toc-p{font:500 .8em/1 var(--num)}
.theme-gazette .toc-p{font-weight:800}`,
};
