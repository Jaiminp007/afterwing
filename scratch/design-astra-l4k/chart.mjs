import fs from 'node:fs';
const at = name => new URL(name, import.meta.url);
const { contrasts } = JSON.parse(fs.readFileSync(at('analysis.json'), 'utf8')).hold;
const rows = [
  ['Oracle d4', 'oracleD4', '--info'],
  ['Learned d4', 'metaD4', '--destructive'],
  ['META3 minus flat replica', 'metaVsMate', '--muted-foreground'],
];
const pos = n => (n + 7) / 22 * 100;
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Held-out paired contrasts</title>
<style>*{box-sizing:border-box}body{font:14px var(--font-sans,sans-serif);color:var(--foreground);margin:0}
h3{font-size:17px;margin:2px 0 6px}p{color:var(--muted-foreground);margin:4px 0 12px}.cap{display:flex;justify-content:space-between}
.band{height:37px;position:relative;margin:0 6px}.band:before{position:absolute;content:'';top:18px;height:1px;background:var(--border);width:100%}
.zero{position:absolute;top:2px;height:32px;border-left:1px dashed var(--muted-foreground)}
.pt{position:absolute;height:7px;width:7px;border-radius:50%;transform:translateX(-50%);background:var(--ink);opacity:.75}
.mean{position:absolute;height:13px;width:3px;top:12px;background:var(--foreground);transform:translateX(-50%)}
.tick{position:absolute;transform:translateX(-50%);font-size:11px;color:var(--muted-foreground)}</style>
<h3>Only the oracle clears the population gate</h3><p>One dot per held-out world. The solid tick marks the mean; the dashed line is zero.</p>
${rows.map(([title,key,color])=>{
  const o=contrasts[key];
  return `<div class="cap"><span>${title}</span><b>${o.mean>0?'+':''}${o.mean.toFixed(2)} flies</b></div>
  <div class="band" style="--ink:var(${color})"><i class="zero" style="left:${pos(0)}%"></i>
  ${o.counts.map((v,i)=>`<i class="pt" title="${954017+i}: ${(v/36).toFixed(2)}" style="top:${5+(i%4)*6}px;left:${pos(v/36)}%"></i>`).join('')}
  <i class="mean" style="left:${pos(o.mean)}%"></i></div>`;
}).join('')}
<div style="height:20px;position:relative;margin:0 6px">${[-5,0,5,10,14].map(x=>`<span class="tick" style="left:${pos(x)}%">${x>0?'+':''}${x}</span>`).join('')}</div></html>`;
fs.writeFileSync(at('gate.html'),html);
