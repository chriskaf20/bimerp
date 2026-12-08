// Générateur des vidéos « rôles » de l'ERP BIM TRANS (HyperFrames).
// node build.mjs  → écrit un projet HyperFrames par vidéo dans ../<dossier>/
// Les textes de chaque scène sont dans scenes.mjs ; ce fichier ne contient que la mise en forme.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VIDEOS } from './scenes.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const CAP = path.join(ROOT, '_captures');
const META = JSON.parse(fs.readFileSync(path.join(CAP, 'captures.json'), 'utf8'));
const LOGO = path.resolve(ROOT, '..', 'public', 'images', 'bim-trans-logo.png');
const SFX = path.join(HERE, 'sfx');

const C = { canvas: '#F4F6F9', ink: '#0B1B33', cobalt: '#0042BD', terra: '#D94E2A', slate: '#475569', line: '#D8DEE8' };
const W = 1920, H = 1080;

// ───────────────────────── utilitaires
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const r2 = (n) => Math.round(n * 100) / 100;
/** « Texte avec *mot* accentué » → mots en <span>, le mot entre * en terracotta */
function words(text, cls) {
  return text.split(' ').map((w) => {
    const acc = /^\*.*\*[.,:;!?»]*$/.test(w);
    const clean = w.replace(/\*/g, '');
    return `<span class="${cls}${acc ? ' acc' : ''}">${esc(clean)}</span>`;
  }).join(' ');
}
function clampBox(b) {
  const x = Math.max(0, b[0]), y = Math.max(0, b[1]);
  const x2 = Math.min(1440, b[0] + b[2]), y2 = Math.min(900, b[1] + b[3]);
  return [x, y, Math.max(20, x2 - x), Math.max(20, y2 - y)];
}
function box(shot, name) {
  const m = META[shot];
  if (!m) throw new Error('capture inconnue ' + shot);
  if (Array.isArray(name)) return name;
  const b = m.boxes[name];
  if (!b) throw new Error(`cible ${name} absente de ${shot}`);
  return clampBox(b);
}
function union(a, b) {
  const x = Math.min(a[0], b[0]), y = Math.min(a[1], b[1]);
  return [x, y, Math.max(a[0] + a[2], b[0] + b[2]) - x, Math.max(a[1] + a[3], b[1] + b[3]) - y];
}
/** Caméra : zoom Z et translation (tx, ty) pour cadrer la boîte b dans une fenêtre WW×WH. */
function cam(b, WW, WH, maxZ = 2.2, fill = 0.8) {
  const s = WW / 1440;
  const bw = b[2] * s, bh = b[3] * s;
  let Z = Math.min(maxZ, (fill * WW) / bw, (fill * WH) / bh);
  Z = Math.max(1, Z);
  const cx = (b[0] + b[2] / 2) * s, cy = (b[1] + b[3] / 2) * s;
  let tx = WW / 2 - Z * cx, ty = WH / 2 - Z * cy;
  tx = Math.min(0, Math.max(WW - Z * WW, tx));
  ty = Math.min(0, Math.max(WH - Z * WH, ty));
  return { Z: r2(Z), tx: r2(tx), ty: r2(ty), s };
}
const ICON = {
  lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`,
  dash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M7 12h10"/></svg>`,
  cursor: `<svg viewBox="0 0 32 32"><path d="M6 3l19 12.5-8.2 1.6 4.9 9.4-3.6 1.9-4.9-9.4L7 25z" fill="#0B1B33" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>`,
};

const BASE_CSS = `
#root{position:absolute;inset:0;overflow:hidden;font-family:Inter,sans-serif;color:${C.ink};}
.w{display:inline-block;will-change:filter,opacity}
.acc{color:${C.terra}}
.label{font:700 28px/1.2 Inter,sans-serif;color:${C.cobalt};letter-spacing:0}
.head{font:700 78px/1.04 Oswald,sans-serif;color:${C.ink};letter-spacing:-0.5px}
.detail{font:400 32px/1.42 Inter,sans-serif;color:${C.slate}}
`;

// ───────────────────────── gabarits de scène
// Chaque gabarit renvoie { html, js } ; tous les ids sont préfixés par l'id de la scène.

function sceneHook(sc, id) {
  const avatars = sc.avatars || [{ initials: sc.initials, color: sc.color }];
  const many = avatars.length > 1;
  const av = avatars.map((a, i) => `<div id="${id}-av${i}" class="av" style="background:${a.color};${many ? `left:${i * 125}px;top:${i % 2 ? 140 : 0}px;width:215px;height:215px;font-size:84px` : ''}">${esc(a.initials)}</div>`).join('');
  const html = `
<div id="${id}-ground" class="ground"></div>
<div id="${id}-txt" class="txt">
  <div id="${id}-when" class="when">${esc(sc.when)}</div>
  <div id="${id}-name" class="name">${[...sc.name].map((ch) => `<span class="l">${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`).join('')}</div>
  <div id="${id}-role" class="role">${esc(sc.role)}</div>
</div>
<div id="${id}-avs" class="avs${many ? ' many' : ''}">${av}</div>
<div id="${id}-strip" class="strip"></div>
<div id="${id}-need" class="need">${words(sc.need, 'w nw')}</div>`;
  const css = `
#${id}-ground{position:absolute;inset:0;background:${C.cobalt}}
#${id}-txt{position:absolute;left:150px;top:250px;width:1100px}
#${id}-when{font:700 34px/1 Inter,sans-serif;color:rgba(255,255,255,.78)}
#${id}-name{margin-top:26px;font:700 ${sc.name.length > 18 ? 150 : 176}px/0.98 Oswald,sans-serif;color:#fff;letter-spacing:-1px;white-space:nowrap}
#${id}-name .l{display:inline-block}
#${id}-role{margin-top:26px;font:400 46px/1.2 Inter,sans-serif;color:#fff}
#${id}-avs{position:absolute;right:110px;top:230px;width:360px;height:360px}
#${id}-avs.many{right:110px;width:715px;height:360px;top:270px}
#${id}-avs .av{position:absolute;left:0;top:0;width:360px;height:360px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:700 136px/1 Oswald,sans-serif;color:#fff;box-shadow:0 0 0 12px rgba(255,255,255,.16)}
#${id}-strip{position:absolute;left:0;top:0;width:${W}px;height:${H}px;background:${C.canvas};transform-origin:0% 100%}
#${id}-need{position:absolute;left:150px;top:${H - 190}px;width:1650px;font:700 66px/1.1 Oswald,sans-serif;color:${C.ink}}`;
  const sY = r2(220 / H);
  const T = sc.dur;
  const tNeed = 1.7;
  const js = `
tl.fromTo("#${id}-when",{opacity:0.5},{opacity:1,duration:0.2,ease:"power2.out"},0.1);
tl.fromTo("#${id}-name .l",{opacity:0.3,filter:"blur(4px)"},{opacity:1,filter:"blur(0px)",duration:0.18,ease:"power3.out",stagger:0.045},0.3);
tl.fromTo("#${id}-role",{opacity:0,filter:"blur(8px)"},{opacity:1,filter:"blur(0px)",duration:0.2,ease:"power4.out"},0.95);
tl.fromTo("#${id}-avs .av",{scale:0.6,opacity:0.35},{scale:1,opacity:1,duration:0.7,ease:"back.out(1.5)",stagger:0.09},0.35);
tl.fromTo("#${id}-strip",{scaleX:0,scaleY:${sY}},{scaleX:1,scaleY:${sY},duration:0.6,ease:"expo.out"},${r2(tNeed - 0.3)});
tl.fromTo("#${id}-need .nw",{opacity:0,filter:"blur(6px)"},{opacity:1,filter:"blur(0px)",duration:0.14,ease:"power3.out",stagger:0.067},${tNeed});
tl.to("#${id}-need",{opacity:0,filter:"blur(8px)",duration:0.2,ease:"power3.in"},${r2(T - 0.75)});
tl.to("#${id}-strip",{scaleY:1,duration:0.6,ease:"power2.inOut"},${r2(T - 0.7)});
tl.to(["#${id}-txt","#${id}-avs"],{opacity:0,duration:0.3,ease:"power2.in"},${r2(T - 0.6)});`;
  return { css, html, js };
}

function cropPanel(id, c, height) {
  const b = box(c.shot, c.box);
  const k = height / b[3];
  const w = Math.round(b[2] * k);
  return {
    w,
    html: `<div id="${id}-crop" class="crop" data-layout-allow-overflow style="width:${w}px;height:${height}px;background:${c.bg || C.ink}"><img src="assets/captures/${META[c.shot].file}" style="width:${r2(1440 * k)}px;left:${r2(-b[0] * k)}px;top:${r2(-b[1] * k)}px" alt=""></div>`,
  };
}

function sceneAccess(sc, id) {
  const panelH = sc.cropH || 860;
  const crop = cropPanel(id, sc.crop, panelH);
  const leftX = 150, textX = leftX + crop.w + 110;
  const list = (items, kind) => items.map((t, i) => `<div class="it ${kind}" id="${id}-${kind}${i}"><span class="ic">${kind === 'no' ? ICON.lock : ICON.check}</span><span class="tx">${esc(t)}<i class="strike"></i></span></div>`).join('');
  const cols = [];
  if (sc.can) cols.push(`<div class="col"><div class="sub">${esc(sc.canTitle || 'Ce qu’il peut faire')}</div>${list(sc.can, 'yes')}</div>`);
  if (sc.cannot) cols.push(`<div class="col"><div class="sub">${esc(sc.cannotTitle || 'Masqué pour ce profil')}</div>${list(sc.cannot, 'no')}</div>`);
  const html = `
<div id="${id}-all" class="all">
  ${crop.html}
  <div id="${id}-txt" class="txt" data-hold style="left:${textX}px;width:${W - textX - 120}px">
    ${sc.who ? `<div id="${id}-who" class="who"><span class="dot" style="background:${sc.color}">${esc(sc.initials)}</span><span><b>${esc(sc.who)}</b><br>${esc(sc.whoRole)}</span></div>` : ''}
    <div id="${id}-label" class="label">${esc(sc.label)}</div>
    <div id="${id}-head" class="head">${words(sc.head, 'w hw')}</div>
    <div class="cols ${cols.length > 1 ? 'two' : ''}">${cols.join('')}</div>
  </div>
</div>`;
  const css = `
#${id}-all{position:absolute;inset:0;background:${C.canvas}}
#${id}-crop{position:absolute;left:${leftX}px;top:${(H - panelH) / 2}px;border-radius:22px;overflow:hidden;box-shadow:0 30px 60px -24px rgba(11,27,51,.45),0 0 0 1px rgba(11,27,51,.08)}
#${id}-crop img{position:absolute;max-width:none}
#${id}-txt{position:absolute;top:${sc.who ? 150 : 200}px}
#${id}-who{display:flex;align-items:center;gap:22px;font:400 30px/1.25 Inter,sans-serif;color:${C.slate};margin-bottom:34px}
#${id}-who b{color:${C.ink};font-weight:700;font-size:38px}
#${id}-who .dot{width:92px;height:92px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:700 40px/1 Oswald,sans-serif;color:#fff;flex:none}
#${id}-head{margin-top:14px}
#${id} .cols{display:flex;gap:70px;margin-top:48px}
#${id} .cols .col{flex:1}
#${id} .sub{font:700 28px/1.2 Inter,sans-serif;color:${C.slate};margin-bottom:18px}
#${id} .it{display:flex;align-items:center;gap:18px;font:400 36px/1.25 Inter,sans-serif;padding:11px 0}
#${id} .cols.two .it{font-size:32px}
#${id} .it .ic{width:40px;height:40px;flex:none;display:flex}
#${id} .it .ic svg{width:100%;height:100%}
#${id} .it.yes .ic{color:${C.cobalt}}
#${id} .it.no{color:${C.slate}}
#${id} .it.no .ic{color:${C.terra}}
#${id} .it .tx{position:relative}
#${id} .it .strike{position:absolute;left:-4px;right:-4px;top:54%;height:3px;background:${C.terra};transform-origin:0 50%;opacity:.8}
#${id} .it.yes .strike{display:none}`;
  const T = sc.dur;
  const js = `
tl.fromTo("#${id}-crop",{y:60,opacity:0,filter:"blur(12px)"},{y:0,opacity:1,filter:"blur(0px)",duration:0.7,ease:"expo.out"},0.05);
${sc.who ? `tl.fromTo("#${id}-who",{opacity:0,filter:"blur(8px)"},{opacity:1,filter:"blur(0px)",duration:0.2,ease:"power4.out"},0.25);` : ''}
tl.fromTo("#${id}-label",{opacity:0},{opacity:1,duration:0.25,ease:"power2.out"},0.35);
tl.fromTo("#${id}-head .hw",{color:"#C3CBD6"},{color:"${C.ink}",duration:0.12,ease:"none",stagger:0.08},0.45);
tl.fromTo("#${id}-head .hw.acc",{color:"#C3CBD6"},{color:"${C.terra}",duration:0.12,ease:"none"},0.45 + 0.08 * ${sc.head.split(' ').findIndex((w) => w.includes('*'))});
tl.fromTo("#${id} .sub",{opacity:0},{opacity:1,duration:0.25,ease:"power2.out",stagger:0.15},1.3);
tl.fromTo("#${id} .it",{opacity:0,x:-24},{opacity:1,x:0,duration:0.45,ease:"expo.out",stagger:0.11},1.45);
tl.fromTo("#${id} .it.no .strike",{scaleX:0},{scaleX:1,duration:0.35,ease:"power2.inOut",stagger:0.12},2.6);
tl.to("#${id}-all",{opacity:0,filter:"blur(8px)",duration:0.25,ease:"power3.in"},${r2(T - 0.3)});`;
  return { css, html, js };
}

/** Écran réel dans une fenêtre, caméra qui pousse vers la zone utile, action au curseur facultative. */
function sceneScreen(sc, id) {
  const WW = 1100, WH = 688;
  const textLeft = sc.side !== 'right';
  const winX = textLeft ? 720 : 100, winY = Math.round((H - WH) / 2) + 10;
  const txtX = textLeft ? 130 : 100 + WW + 90;
  const shot = sc.shot;
  const f1 = box(shot, sc.focus);
  const c1 = cam(f1, WW, WH, sc.maxZ || 2.2);
  const s = c1.s;
  const T = sc.dur;
  const tPush = 0.85, dPush = 1.2;
  let js = '';
  let extraImg = '', hl2 = '', cursor = '';
  const hlBox = (b, Z, n) => `<div id="${id}-hl${n}" class="hl" style="left:${r2(b[0] * s - 6 / Z)}px;top:${r2(b[1] * s - 6 / Z)}px;width:${r2(b[2] * s + 12 / Z)}px;height:${r2(b[3] * s + 12 / Z)}px;border-width:${r2(4 / Z)}px;border-radius:${r2(12 / Z)}px"></div>`;
  // Le cadre bleu n'entoure qu'un vrai élément de l'interface, jamais une zone arbitraire.
  const hl1 = sc.hl1 ? hlBox(box(shot, sc.hl1), c1.Z, 1) : (Array.isArray(sc.focus) ? `<div id="${id}-hl1" style="display:none"></div>` : hlBox(f1, c1.Z, 1));
  js += `
tl.fromTo("#${id}-win",{x:${textLeft ? 90 : -90},opacity:0,filter:"blur(14px)"},{x:0,opacity:1,filter:"blur(0px)",duration:0.6,ease:"expo.out"},0.02);
tl.fromTo("#${id}-label",{opacity:0},{opacity:1,duration:0.25,ease:"power2.out"},0.2);
tl.fromTo("#${id}-head .hw",{opacity:0,filter:"blur(6px)"},{opacity:1,filter:"blur(0px)",duration:0.14,ease:"power3.out",stagger:0.067},0.3);
tl.fromTo("#${id}-detail",{opacity:0,filter:"blur(8px)"},{opacity:1,filter:"blur(0px)",duration:0.2,ease:"power4.out"},0.95);
tl.fromTo("#${id}-cam",{scale:1,x:0,y:0},{scale:${c1.Z},x:${c1.tx},y:${c1.ty},duration:${dPush},ease:"power2.inOut"},${tPush});
tl.fromTo("#${id}-hl1",{opacity:0,scale:1.04},{opacity:1,scale:1,duration:0.3,ease:"power3.out"},${r2(tPush + dPush + 0.05)});`;
  const audio = [];
  let tNext = tPush + dPush + 0.6;
  if (sc.click) {
    const cb = box(shot, sc.click.target);
    const px = c1.tx + c1.Z * (cb[0] + cb[2] / 2) * s, py = c1.ty + c1.Z * (cb[1] + cb[3] / 2) * s;
    const tIn = tNext, tClick = r2(tIn + 0.85);
    cursor = `<div id="${id}-cur" class="cur">${ICON.cursor}</div>`;
    js += `
tl.fromTo("#${id}-cur",{x:${r2(WW + 40)},y:${r2(WH + 40)},opacity:0},{x:${r2(px - 6)},y:${r2(py - 4)},opacity:1,duration:0.8,ease:"power3.out"},${r2(tIn)});
tl.to("#${id}-cur",{scale:0.82,duration:0.07,ease:"power2.in"},${tClick});
tl.to("#${id}-cur",{scale:1,duration:0.16,ease:"power2.out"},${r2(tClick + 0.07)});`;
    audio.push({ kind: 'click', t: tClick });
    if (sc.click.after) {
      const after = sc.click.after;
      extraImg = `<img id="${id}-img2" class="shot" src="assets/captures/${META[after].file}" alt="">`;
      js += `
tl.fromTo("#${id}-img2",{opacity:0,filter:"blur(6px)"},{opacity:1,filter:"blur(0px)",duration:0.2,ease:"power2.out"},${r2(tClick + 0.08)});
tl.to("#${id}-hl1",{opacity:0,duration:0.15,ease:"power2.in"},${r2(tClick + 0.05)});`;
      if (sc.click.toast) audio.push({ kind: 'pop', t: r2(tClick + 0.12) });
      if (sc.click.focus2) {
        const f2src = sc.click.focus2Shot || after;
        let f2 = box(f2src, sc.click.focus2);
        if (sc.click.unionWith) f2 = union(f2, box(f2src, sc.click.unionWith));
        const c2 = cam(f2, WW, WH, sc.click.maxZ2 || 2.0);
        const tMove = r2(tClick + 0.55);
        hl2 = hlBox(box(f2src, sc.click.hl2 || sc.click.focus2), c2.Z, 2);
        js += `
tl.to("#${id}-cur",{opacity:0,duration:0.2,ease:"power2.in"},${r2(tClick + 0.35)});
tl.to("#${id}-cam",{scale:${c2.Z},x:${c2.tx},y:${c2.ty},duration:1.0,ease:"power2.inOut"},${tMove});
tl.fromTo("#${id}-hl2",{opacity:0,scale:1.04},{opacity:1,scale:1,duration:0.3,ease:"power3.out"},${r2(tMove + 1.05)});`;
      }
    }
  } else if (sc.focus2) {
    const f2 = box(shot, sc.focus2);
    const c2 = cam(f2, WW, WH, sc.maxZ2 || 2.2);
    const tMove = r2(sc.t2 || tNext + 1.0);
    hl2 = Array.isArray(sc.focus2) ? `<div id="${id}-hl2" style="display:none"></div>` : hlBox(f2, c2.Z, 2);
    js += `
tl.to("#${id}-hl1",{opacity:0,duration:0.15,ease:"power2.in"},${r2(tMove - 0.05)});
tl.to("#${id}-cam",{scale:${c2.Z},x:${c2.tx},y:${c2.ty},duration:1.1,ease:"power2.inOut"},${tMove});
tl.fromTo("#${id}-hl2",{opacity:0,scale:1.04},{opacity:1,scale:1,duration:0.3,ease:"power3.out"},${r2(tMove + 1.15)});`;
  }
  js += `
tl.to("#${id}-all",{opacity:0,filter:"blur(8px)",duration:0.25,ease:"power3.in"},${r2(T - 0.3)});`;
  const html = `
<div id="${id}-all" class="all">
  <div id="${id}-txt" class="txt" data-hold>
    <div id="${id}-label" class="label">${esc(sc.label)}</div>
    <div id="${id}-head" class="head">${words(sc.head, 'w hw')}</div>
    <div id="${id}-detail" class="detail">${esc(sc.detail)}</div>
  </div>
  <div id="${id}-win" class="win" data-layout-allow-overflow>
    <div id="${id}-cam" class="cam">
      <img id="${id}-img1" class="shot" src="assets/captures/${META[shot].file}" alt="">
      ${extraImg}
      ${hl1}${hl2}
    </div>
    ${cursor}
  </div>
</div>`;
  const css = `
#${id}-all{position:absolute;inset:0;background:${C.canvas}}
#${id}-txt{position:absolute;left:${txtX}px;top:0;bottom:0;width:${textLeft ? 520 : 600}px;display:flex;flex-direction:column;justify-content:center}
#${id}-head{margin-top:16px}
#${id}-detail{margin-top:30px}
#${id}-win{position:absolute;left:${winX}px;top:${winY}px;width:${WW}px;height:${WH}px;border-radius:20px;overflow:hidden;background:#fff;box-shadow:0 34px 70px -26px rgba(11,27,51,.42),0 0 0 1px rgba(11,27,51,.07)}
#${id}-cam{position:absolute;left:0;top:0;width:${WW}px;height:${WH}px;transform-origin:0 0}
#${id} .shot{position:absolute;left:0;top:0;width:${WW}px;height:${WH}px}
#${id} .hl{position:absolute;border-style:solid;border-color:${C.cobalt};box-shadow:0 0 0 ${r2(9 / c1.Z)}px rgba(0,66,189,.14)}
#${id}-cur{position:absolute;left:0;top:0;width:40px;height:40px;transform-origin:6px 4px}
#${id}-cur svg{width:100%;height:100%}`;
  return { css, html, js, audio };
}

function sceneMatrix(sc, id) {
  const cols = sc.cols; // [{initials,color,role}]
  const rows = sc.rows; // [label, [v,v,v,v,v]] ; v: 1 = complet, 0 = non, "texte" = partiel
  const cell = (v) => v === 1 ? `<span class="c yes">${ICON.check}</span>` : v === 0 ? `<span class="c no">${ICON.dash}</span>` : `<span class="c part">${esc(v)}</span>`;
  const html = `
<div id="${id}-all" class="all">
  <div id="${id}-head" class="head">${words(sc.head, 'w hw')}</div>
  <div id="${id}-tab" class="tab" data-hold>
    <div class="tr th"><div class="lab"></div>${cols.map((c) => `<div class="cc"><span class="dot" style="background:${c.color}">${esc(c.initials)}</span><span class="rl">${esc(c.role)}</span></div>`).join('')}</div>
    ${rows.map(([l, vs], i) => `<div class="tr row" id="${id}-r${i}"><div class="lab">${esc(l)}</div>${vs.map((v) => `<div class="cc">${cell(v)}</div>`).join('')}</div>`).join('')}
  </div>
</div>`;
  const css = `
#${id}-all{position:absolute;inset:0;background:${C.canvas}}
#${id}-head{position:absolute;left:120px;top:64px;font-size:70px}
#${id}-tab{position:absolute;left:120px;top:178px;width:1680px;background:#fff;border-radius:20px;box-shadow:0 30px 60px -28px rgba(11,27,51,.35),0 0 0 1px rgba(11,27,51,.07);overflow:hidden}
#${id} .tr{display:flex;align-items:center;height:${sc.rowH || 66}px;border-top:1px solid #EEF1F5}
#${id} .th{height:112px;border-top:0;background:#F8FAFC}
#${id} .lab{width:480px;padding-left:36px;font:400 29px/1.2 Inter,sans-serif;color:${C.ink};flex:none}
#${id} .cc{flex:1;display:flex;align-items:center;justify-content:center;gap:12px}
#${id} .th .cc{flex-direction:column;gap:8px}
#${id} .dot{width:54px;height:54px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:700 24px/1 Oswald,sans-serif;color:#fff}
#${id} .rl{font:700 28px/1 Inter,sans-serif;color:${C.ink}}
#${id} .c{display:flex;align-items:center;justify-content:center}
#${id} .c svg{width:40px;height:40px}
#${id} .c.yes{width:52px;height:52px;border-radius:12px;background:${C.cobalt};color:#fff}
#${id} .c.yes svg{width:34px;height:34px}
#${id} .c.no{color:#B6C0CD}
#${id} .c.part{font:700 28px/1 Inter,sans-serif;color:${C.cobalt};border:2px solid ${C.cobalt};border-radius:10px;padding:10px 14px;background:#EEF3FC}`;
  const T = sc.dur;
  const js = `
tl.fromTo("#${id}-head .hw",{opacity:0,filter:"blur(6px)"},{opacity:1,filter:"blur(0px)",duration:0.14,ease:"power3.out",stagger:0.067},0.15);
tl.fromTo("#${id}-tab",{y:50,opacity:0,filter:"blur(10px)"},{y:0,opacity:1,filter:"blur(0px)",duration:0.65,ease:"expo.out"},0.3);
tl.fromTo("#${id} .row .c",{opacity:0,scale:0.5},{opacity:1,scale:1,duration:0.35,ease:"back.out(1.6)",stagger:{each:0.018,from:"start"}},0.8);
tl.to("#${id}-all",{opacity:0,filter:"blur(8px)",duration:0.25,ease:"power3.in"},${r2(T - 0.3)});`;
  return { css, html, js };
}

function sceneEnd(sc, id) {
  const html = `
<div id="${id}-all" class="all">
  <div id="${id}-claim" class="claim" data-hold>${words(sc.claim, 'w cw')}</div>
  <div id="${id}-mark" class="mark">
    <div id="${id}-logo" class="logo"><img src="assets/bim-trans-logo.png" alt="BIM TRANS SARL"></div>
    <div id="${id}-tag" class="tag">${esc(sc.tag)}</div>
  </div>
</div>`;
  const css = `
#${id}-all{position:absolute;inset:0;background:${C.canvas}}
#${id}-claim{position:absolute;left:150px;top:250px;width:1600px;font:700 104px/1.04 Oswald,sans-serif;color:${C.ink};letter-spacing:-0.5px}
#${id}-mark{position:absolute;left:150px;top:640px;display:flex;align-items:center;gap:56px}
#${id}-logo{height:250px;width:354px;background:#fff;border-radius:24px;padding:18px 24px;box-shadow:0 24px 50px -24px rgba(11,27,51,.35)}
#${id}-logo img{height:100%;width:auto;display:block}
#${id}-tag{font:400 36px/1.35 Inter,sans-serif;color:${C.slate};max-width:900px}`;
  const n = sc.claim.split(' ').length;
  const tLogo = r2(0.4 + n * 0.08 + 0.7);
  const js = `
tl.fromTo("#${id}-claim .cw",{color:"#C3CBD6"},{color:"${C.ink}",duration:0.12,ease:"none",stagger:0.08},0.3);
tl.fromTo("#${id}-claim .cw.acc",{color:"#C3CBD6"},{color:"${C.terra}",duration:0.12,ease:"none"},${r2(0.3 + 0.08 * Math.max(0, sc.claim.split(' ').findIndex((w) => w.includes('*'))))});
tl.fromTo("#${id}-logo",{clipPath:"inset(0% 100% 0% 0% round 24px)",opacity:1},{clipPath:"inset(0% 0% 0% 0% round 24px)",duration:0.7,ease:"expo.out"},${tLogo});
tl.fromTo("#${id}-tag",{opacity:0,filter:"blur(8px)"},{opacity:1,filter:"blur(0px)",duration:0.25,ease:"power4.out"},${r2(tLogo + 0.35)});`;
  return { css, html, js, tLogo };
}

const TEMPLATES = { hook: sceneHook, access: sceneAccess, screen: sceneScreen, matrix: sceneMatrix, end: sceneEnd };

// ───────────────────────── assemblage d'un projet
function build(video) {
  const dir = path.join(ROOT, video.folder);
  fs.rmSync(path.join(dir, 'compositions'), { recursive: true, force: true });
  fs.mkdirSync(path.join(dir, 'compositions'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'assets', 'captures'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'assets', 'sfx'), { recursive: true });
  fs.copyFileSync(LOGO, path.join(dir, 'assets', 'bim-trans-logo.png'));
  for (const f of fs.readdirSync(SFX)) fs.copyFileSync(path.join(SFX, f), path.join(dir, 'assets', 'sfx', f));

  const used = new Set();
  let t = 0;
  const hosts = [];
  const sounds = [];
  const shots = [];
  video.scenes.forEach((sc, i) => {
    const id = `s${String(i + 1).padStart(2, '0')}`;
    if (sc.type === 'hook') { const n = sc.need.split(' ').length; sc.dur = r2(Math.max(sc.dur, 1.7 + 0.067 * n + 0.5 + 0.3 * n + 0.85)); }
    const out = TEMPLATES[sc.type](sc, id);
    // L'hôte porte déjà l'id de la scène : le conteneur interne s'appelle <id>-sc.
    out.css = out.css.split(`#${id} `).join(`#${id}-sc `);
    out.js = out.js.split(`"#${id} `).join(`"#${id}-sc `);
    for (const k of ['shot', 'click']) {
      if (k === 'shot' && sc.shot) used.add(sc.shot);
      if (k === 'click' && sc.click?.after) used.add(sc.click.after);
    }
    if (sc.crop) used.add(sc.crop.shot);
    const file = `<template>
<style>${BASE_CSS.replace(/#root/g, '#root')}${out.css}</style>
<div id="root" data-composition-id="${id}" data-width="${W}" data-height="${H}">
<div id="${id}-sc" class="scene" style="position:absolute;inset:0">${out.html}
</div>
</div>
<script>
(function(){
const tl = gsap.timeline({ paused: true });
${out.js}
window.__timelines["${id}"] = tl;
})();
</script>
</template>
`;
    fs.writeFileSync(path.join(dir, 'compositions', `${id}.html`), file);
    hosts.push(`      <div id="${id}" data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-start="${r2(t)}" data-duration="${sc.dur}" data-track-index="1" data-track-kind="graphics" data-width="${W}" data-height="${H}"></div>`);
    if (i > 0) sounds.push({ src: 'whoosh.mp3', t: Math.max(0, t - 0.12), d: 0.6, v: i % 2 ? 0.55 : 0.42 });
    for (const a of out.audio || []) sounds.push(a.kind === 'click' ? { src: 'click.mp3', t: t + a.t + 0.03, d: 0.4, v: 0.8 } : { src: 'pop.mp3', t: t + a.t + 0.03, d: 0.7, v: 0.6 });
    if (sc.type === 'end') sounds.push({ src: 'riser.mp3', t: Math.max(0, t + out.tLogo - 9.95), d: 10, v: 0.5 });
    shots.push(`- ${id} · ${r2(t)}–${r2(t + sc.dur)} s · ${sc.type}${sc.shot ? ' · ' + sc.shot : ''} · ${(sc.head || sc.need || sc.claim || '').replace(/\*/g, '')}`);
    t += sc.dur;
  });
  const total = r2(t);
  for (const k of used) fs.copyFileSync(path.join(CAP, META[k].file), path.join(dir, 'assets', 'captures', META[k].file));

  const audio = sounds.map((s, i) => `      <audio id="sfx-${i + 1}" class="clip" src="assets/sfx/${s.src}" data-start="${r2(s.t)}" data-duration="${s.d}" data-track-index="${s.src === 'riser.mp3' ? 4 : s.src === 'pop.mp3' ? 5 : 3}" data-volume="${s.v}"></audio>`);

  const index = `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <title>${esc(video.title)}</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: ${C.canvas}; }
      #root { position: relative; width: 100%; height: 100%; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${total}" data-width="${W}" data-height="${H}">
${hosts.join('\n')}
${audio.join('\n')}
    </div>
    <script>
      const tl = gsap.timeline({ paused: true });
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`;
  fs.writeFileSync(path.join(dir, 'index.html'), index);
  fs.writeFileSync(path.join(dir, 'hyperframes.json'), JSON.stringify({ $schema: 'https://hyperframes.heygen.com/schema/hyperframes.json', registry: 'https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry', paths: { blocks: 'compositions', components: 'compositions/components', assets: 'assets' }, media: { autoProxy: true }, authoringSkill: 'hyperframes' }, null, 2));
  fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify({ id: video.folder, name: video.title }, null, 2));
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: video.folder, private: true, type: 'module', scripts: { dev: 'npx --yes hyperframes@0.10.20 preview', check: 'npx --yes hyperframes@0.10.20 check', render: 'npx --yes hyperframes@0.10.20 render' } }, null, 2));
  fs.writeFileSync(path.join(dir, 'SPEC.md'), `# ${video.title}\n\nGOAL:    ${video.goal}\nOUTPUT:  HyperFrames, 1920 x 1080, 30 fps\nTIME:    ${total} s x 30 = ${Math.round(total * 30)} frames, sans musique (effets sonores seulement)\n\nLe brief commun (look, motion, banned) est dans ../SPEC.md.\n\nSHOTS:\n${shots.join('\n')}\n`);
  console.log(`${video.folder}: ${video.scenes.length} scènes, ${total} s, ${used.size} captures`);
}

const only = process.argv[2];
for (const v of VIDEOS) if (!only || v.folder.startsWith(only)) build(v);
