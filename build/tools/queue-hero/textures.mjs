import { device } from '../../devices.mjs'; import { writeFileSync, readFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { rmSync } from 'node:fs';
// surfaces for scene.py, drawn by Chrome
const D=fileURLToPath(new URL('./', import.meta.url)).replace(/\\/g,'/');
const font=readFileSync(D+'../../fonts/jost-latin.woff2').toString('base64');
const k=device('kiosk'), l=device('led');
const crop=(svg,vb,w,h)=>svg.replace(/viewBox="[^"]+" width="\d+" height="\d+"/,`viewBox="${vb}" width="${w}" height="${h}"`);
// the logo group alone, from the LED drawing
const logo=l.match(/<g transform="translate\(61 190\)[\s\S]*?<\/g>/)[0].replace(/translate\([^)]+\)/,'translate(0 0)');
const pages={
 screen:[1240,2260,crop(k,'36 58 248 452',1240,2260),'#000'],
 paper:[720,900,`<div style="width:720px;height:900px;background:#fff;color:#1d2a66;text-align:center;font-weight:500"><div style="font-size:120px;padding-top:150px">Token</div><div style="font-size:215px;font-weight:600;line-height:1.1">A-014</div><div style="font-size:88px;margin-top:40px">Cardiology</div></div>`,'#fff'],
 logo:[1800,560,`<svg width="1800" height="560" viewBox="0 0 180 56">${logo}</svg>`,'transparent'],
};
for(const [n,[w,h,body,bg]] of Object.entries(pages)){
  writeFileSync(D+n+'.html',`<meta charset=utf-8><style>@font-face{font-family:J;src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:100 900}*{margin:0}html,body{background:${bg};overflow:hidden;font-family:J}svg{display:block}svg svg{fill:none}</style>${body}`);
  execFileSync('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new',`--user-data-dir=${D}prof`,`--window-size=${w},${h}`,'--hide-scrollbars','--default-background-color=00000000',`--screenshot=${D}${n}.png`,`file:///${D}${n}.html`],{stdio:'ignore'});
}
rmSync(D+'prof',{recursive:true,force:true});
