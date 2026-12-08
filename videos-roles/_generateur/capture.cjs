// Capture des écrans réels de l'ERP pour les vidéos par rôle.
// Viewport 1440x900 CSS px, rendu @2x. Écrit captures/<key>.png + captures/captures.json (boîtes en px CSS).
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const OUT = process.argv[2];
fs.mkdirSync(OUT, { recursive: true });
const BASE = 'http://localhost:5180/';
const KEY = 'bimtrans-erp-demo-v1';

const U = {
  dg: { nom: 'Christian Kasongo', role: 'Directeur Général' },
  dec: { nom: 'Joël Mbuyi', role: 'Déclarant en douane' },
  cpt: { nom: 'Aimée Lokondo', role: 'Chef comptable' },
  rh: { nom: 'Grâce Mavungu', role: 'Responsable RH' },
  cl: { nom: 'Patrick Mwamba', role: 'Client · Lualaba Copper' },
};

// t: texte (début), c: sélecteur du conteneur à mesurer (closest), s: restreindre la recherche à un sélecteur
const T = (t, c, s) => ({ t, c, s });

const SHOTS = [
  { key: 'login', user: null, hash: '', targets: { profils: T('Christian Kasongo', 'form'), titre: T('ERP transit, douane', 'h1') } },

  // ── Directeur général
  { key: 'dg_dash', user: 'dg', hash: '#/', targets: { menu: { sel: 'aside nav' }, kpis: { sel: 'main .grid' }, ca: T('Chiffre d’affaires 2026', '.card'), alertes: T('Alertes prioritaires', '.card') } },
  { key: 'dg_direction', user: 'dg', hash: '#/direction', targets: { arbre: T('Tous les documents', '.card'), tableau: T('Statuts BIM TRANS SARL', 'table'), confidentiel: T('Statuts BIM TRANS SARL', 'tr') } },
  { key: 'dg_parapheur', user: 'dg', hash: '#/direction', pre: [{ tab: 'Parapheur' }], targets: { carte: T('Ordre de virement', '.card'), signer: { t: 'Signer', within: T('Ordre de virement', '.card') } } },
  { key: 'dg_parapheur_apres', user: 'dg', hash: '#/direction', pre: [{ tab: 'Parapheur' }, { click: { t: 'Signer', within: T('Ordre de virement', '.card') } }], targets: { carte: T('Ordre de virement', '.card'), toast: { sel: '.fixed.bottom-5' } } },
  { key: 'dg_missions', user: 'dg', hash: '#/missions', targets: { cartes: T('Ouverture du hub de Kolwezi', '.card'), kpis: T('Missions actives', '.grid') } },
  { key: 'dg_gantt', user: 'dg', hash: '#/missions', pre: [{ tab: 'Planning' }], targets: { gantt: T('Planning des missions', '.card') } },
  { key: 'dg_switch', user: 'dg', hash: '#/', pre: [{ clickSel: 'header [class*="relative"] > button.flex' }], targets: { menu: T('Voir la démo avec un autre profil', '.card') } },
  { key: 'dg_portail', user: 'dg', hash: '#/portail', scroll: T('WhatsApp · BIM TRANS'), targets: { telephone: T('WhatsApp · BIM TRANS', '.rounded-\\[2\\.2rem\\]') } },

  // ── Déclarant
  { key: 'dec_dash', user: 'dec', hash: '#/', targets: { menu: { sel: 'aside nav' }, kpis: { sel: 'main .grid' }, franchises: T('Franchises des conteneurs', '.card'), alertes: T('Alertes prioritaires', '.card') } },
  { key: 'dec_dossier', user: 'dec', hash: '#/dossiers/BT-IMP-26-0421', targets: { valider: T('Valider :', 'button'), entete: T('Valider :', '.card') } },
  { key: 'dec_dossier_apres', user: 'dec', hash: '#/dossiers/BT-IMP-26-0421', pre: [{ click: { t: 'Valider :' } }], targets: { valider: T('Valider :', 'button'), entete: T('Valider :', '.card'), toast: { sel: '.fixed.bottom-5' } } },
  { key: 'dec_relation', user: 'dec', hash: '#/relation-client', pre: [{ type: { sel: 'input[placeholder^="Répondre"]', text: 'La prolongation de franchise est demandée à CMA CGM, je vous confirme avant midi.' } }], targets: { fil: T('Sarah Ilunga · Congo', '.card'), saisie: { sel: 'input[placeholder^="Répondre"]' }, envoyer: T('Envoyer la réponse', 'button'), boite: T('WhatsApp Business', '.card') } },
  { key: 'dec_relation_apres', user: 'dec', hash: '#/relation-client', pre: [{ type: { sel: 'input[placeholder^="Répondre"]', text: 'La prolongation de franchise est demandée à CMA CGM, je vous confirme avant midi.' } }, { click: { t: 'Envoyer la réponse' } }], targets: { fil: T('Sarah Ilunga · Congo', '.card'), toast: { sel: '.fixed.bottom-5' } } },
  { key: 'dec_logistique', user: 'dec', hash: '#/logistique', pre: [{ tab: 'Conteneurs & franchises' }], targets: { tableau: { sel: 'main table' } } },
  { key: 'dec_conge', user: 'dec', hash: '#/rh', targets: { formulaire: T('Votre chef de hub valide', '.card'), envoyer: T('Envoyer la demande', 'button'), solde: T('Solde de congés 2026', '.card'), bulletins: T('Mes bulletins de paie', '.card') } },
  { key: 'dec_conge_apres', user: 'dec', hash: '#/rh', pre: [{ click: { t: 'Envoyer la demande' } }], targets: { demandes: T('Mes demandes de congé', '.card'), solde: T('Solde de congés 2026', '.card'), toast: { sel: '.fixed.bottom-5' } } },
  { key: 'dec_refus', user: 'dec', hash: '#/tresorerie', targets: { bloc: T('Accès réservé', '.mx-auto'), menu: { sel: 'aside nav' } } },

  // ── Chef comptable
  { key: 'cpt_dash', user: 'cpt', hash: '#/', targets: { menu: { sel: 'aside nav' }, kpis: { sel: 'main .grid' }, ca: T('Chiffre d’affaires 2026', '.card') } },
  { key: 'cpt_fact', user: 'cpt', hash: '#/facturation', targets: { tableau: { sel: 'main table' }, encaisser: T('Encaisser', 'button'), kpis: { sel: 'main .grid' } } },
  { key: 'cpt_fact_modal', user: 'cpt', hash: '#/facturation', pre: [{ click: { t: 'Encaisser' } }], targets: { modal: T('Enregistrer l’encaissement', '.card') } },
  { key: 'cpt_treso', user: 'cpt', hash: '#/tresorerie', scroll: T('Valider', 'button'), targets: { valider: T('Valider', 'button'), bloc: T('Valider', '.card') } },
  { key: 'cpt_treso_apres', user: 'cpt', hash: '#/tresorerie', scroll: T('Valider', 'button'), pre: [{ click: { t: 'Valider', exact: true } }], targets: { bloc: T('Rejeter', '.card'), toast: { sel: '.fixed.bottom-5' } } },
  { key: 'cpt_paie', user: 'cpt', hash: '#/rh', pre: [{ tab: 'Paie' }], targets: { livre: T('Livre de paie', '.card'), charges: T('Charges du mois', '.card') } },
  { key: 'cpt_rapports', user: 'cpt', hash: '#/rapports', targets: { premier: { sel: 'main .card' }, rentabilite: T('Rentabilité par hub', '.card'), delais: T('Délai moyen de dédouanement par corridor', '.card') } },
  { key: 'cpt_direction', user: 'cpt', hash: '#/direction', targets: { titre: T('Documents de l’entreprise', 'div'), arbre: T('Tous les documents', '.card') } },

  // ── Responsable RH
  { key: 'rh_personnel', user: 'rh', hash: '#/rh', targets: { menu: { sel: 'aside nav' }, kpis: T('Effectif', '.grid'), tableau: { sel: 'main table' } } },
  { key: 'rh_dossier', user: 'rh', hash: '#/rh', pre: [{ click: { t: 'Joël Mbuyi', sel: 'td div' } }], targets: { tiroir: { sel: '.fixed.inset-0 > div' } } },
  { key: 'rh_conges', user: 'rh', hash: '#/rh', pre: [{ tab: 'Congés' }], targets: { tableau: T('Demandes de congé', '.card'), approuver: { t: 'Approuver', within: T('Esther Kalala', 'tr') }, calendrier: T('Calendrier de décembre', '.card') } },
  { key: 'rh_conges_apres', user: 'rh', hash: '#/rh', pre: [{ tab: 'Congés' }, { click: { t: 'Approuver', within: T('Esther Kalala', 'tr') } }], targets: { ligne: T('Esther Kalala', 'tr'), tableau: T('Demandes de congé', '.card'), toast: { sel: '.fixed.bottom-5' } } },
  { key: 'rh_presences', user: 'rh', hash: '#/rh', pre: [{ tab: 'Présences' }], targets: { grille: T('Pointage de la semaine', '.card') } },
  { key: 'rh_recrutement', user: 'rh', hash: '#/rh', pre: [{ tab: 'Recrutement' }], targets: { kanban: { sel: 'main .flex.gap-4.overflow-x-auto' } } },
  { key: 'rh_biens', user: 'rh', hash: '#/biens', targets: { tableau: { sel: 'main table' }, kpis: T('Biens enregistrés', '.grid') } },

  // ── Client
  { key: 'cl_portail', user: 'cl', hash: '#/portail', targets: { liste: T('BT-IMP-26-0418', '.space-y-2'), etapes: { sel: 'main ol' }, docs: T('B/L', '.flex-wrap'), factures: T('Mes factures', '.card'), cotation: T('Demander une cotation', 'button'), titre: T('Expéditions de', 'h2') } },
  { key: 'cl_cotation', user: 'cl', hash: '#/portail', pre: [{ click: { t: 'Demander une cotation' } }], targets: { cotation: T('Demander une cotation', 'button'), toast: { sel: '.fixed.bottom-5' } } },
  { key: 'cl_refus', user: 'cl', hash: '#/facturation', targets: { bloc: T('Accès réservé', '.mx-auto') } },

  // ── Accueil par rôle pour la vue d'ensemble
  { key: 'cpt_home', user: 'cpt', hash: '#/facturation', targets: { menu: { sel: 'aside nav' } } },
];

const FIND = `
window.__norm = (e) => (e.textContent || '').replace(/\\s+/g, ' ').trim();
window.__find = (q, root) => {
  root = root || document;
  const cands = [...root.querySelectorAll(q.s || '*')].filter((e) => {
    const t = __norm(e);
    return q.exact ? t === q.t : t.startsWith(q.t);
  });
  let best = null, ba = Infinity;
  for (const e of cands) { const r = e.getBoundingClientRect(); const a = r.width * r.height; if (a > 0 && a < ba) { ba = a; best = e; } }
  return best;
};
window.__resolve = (q) => {
  if (q.sel && !q.t) return document.querySelector(q.sel);
  let root = document;
  if (q.within) { root = __resolve(q.within); if (!root) return null; }
  const el = __find({ t: q.t, s: q.sel || q.s, exact: q.exact }, root);
  if (!el) return null;
  return q.c ? el.closest(q.c) : el;
};
`;

(async () => {
  const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' });
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(BASE, { waitUntil: 'networkidle0' });
  const meta = {};
  const only = process.argv[3] ? process.argv[3].split(',') : null;
  for (const s of SHOTS) {
    if (only && !only.includes(s.key)) continue;
    await p.evaluate((k, u) => {
      localStorage.removeItem(k);
      if (u) localStorage.setItem(k + '-user', JSON.stringify(u)); else localStorage.removeItem(k + '-user');
    }, KEY, s.user ? U[s.user] : null);
    await p.evaluate((h) => { location.hash = h; }, s.hash || '#/');
    await p.reload({ waitUntil: 'networkidle0' });
    await p.addScriptTag({ content: FIND });
    await p.addStyleTag({ content: '*{scrollbar-width:none!important} ::-webkit-scrollbar{display:none} *{animation-duration:0s!important;transition-duration:0s!important}' });
    await p.evaluate(() => window.scrollTo(0, 0));
    await new Promise((r) => setTimeout(r, 500));
    for (const a of s.pre || []) {
      if (a.tab) {
        await p.evaluate((t) => { const el = [...document.querySelectorAll('main button')].find((e) => __norm(e).startsWith(t)); el && el.click(); }, a.tab);
      } else if (a.click) {
        const ok = await p.evaluate((q) => { const el = __resolve(q); const btn = el && (el.closest('button') || el); if (btn) btn.click(); return !!btn; }, a.click);
        if (!ok) console.log('  ! click introuvable', s.key, JSON.stringify(a.click));
      } else if (a.clickSel) {
        await p.click(a.clickSel);
      } else if (a.type) {
        await p.click(a.type.sel, { clickCount: 3 });
        await p.type(a.type.sel, a.type.text);
      }
      await new Promise((r) => setTimeout(r, 350));
    }
    if (s.scroll) await p.evaluate((q) => { const el = __resolve(q); el && el.scrollIntoView({ block: 'center' }); }, s.scroll);
    await new Promise((r) => setTimeout(r, 300));
    const boxes = {};
    for (const [name, q] of Object.entries(s.targets || {})) {
      const r = await p.evaluate((q) => { const el = __resolve(q); if (!el) return null; const r = el.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; }, q);
      if (!r) console.log('  ! cible introuvable', s.key, name);
      else boxes[name] = r;
    }
    await p.screenshot({ path: path.join(OUT, s.key + '.png') });
    meta[s.key] = { file: s.key + '.png', w: 1440, h: 900, boxes };
    console.log(s.key, JSON.stringify(boxes));
  }
  const prev = fs.existsSync(path.join(OUT, 'captures.json')) ? JSON.parse(fs.readFileSync(path.join(OUT, 'captures.json'), 'utf8')) : {};
  fs.writeFileSync(path.join(OUT, 'captures.json'), JSON.stringify({ ...prev, ...meta }, null, 1));
  console.log('errors:', JSON.stringify(errs));
  await b.close();
})();
