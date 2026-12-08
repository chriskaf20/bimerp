import { CalendarClock, Mail, Send, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { ConteneurSuivi } from '../data/mock2';
import { useStore } from '../lib/store';
import { cn, date, money, TODAY } from '../lib/format';
import { ajouterJours, courbe, coutCumule, exposition, palier, PALIERS, tarifDuJour } from '../lib/surestaries';
import { Badge, Card, CardHeader, Modal, StatusBadge } from './ui';

const PALIER_TONE = ['green', 'amber', 'orange', 'red'] as const;
const tooltipStyle = { borderRadius: 10, border: '1px solid #E2E8F0', boxShadow: '0 8px 24px -8px rgba(16,24,40,.18)', fontSize: 12 };
const AUJ = TODAY.toISOString().slice(0, 10);

export function Surestaries({ conteneurs, onChange }: { conteneurs: ConteneurSuivi[]; onChange: (numero: string, patch: Partial<ConteneurSuivi>) => void }) {
  const navigate = useNavigate();
  const { notify } = useStore();
  const [simu, setSimu] = useState<string | null>(null);

  const actifs = conteneurs.filter((c) => c.statut !== 'Restitué');
  const ex = useMemo(() => actifs.map(exposition).sort((a, b) => b.projete - a.projete || a.restant - b.restant), [actifs]);
  const pts = useMemo(() => courbe(conteneurs), [conteneurs]);
  const engage = ex.reduce((a, e) => a + e.engage, 0);
  const projete = ex.reduce((a, e) => a + e.projete, 0);
  const inaction = pts[pts.length - 1].inaction;
  const enDepassement = ex.filter((e) => e.depasse > 0).length;
  const restitues = conteneurs.filter((c) => c.statut === 'Restitué');
  const sel = conteneurs.find((c) => c.numero === simu);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card m-nolift p-5">
          <div className="text-[13px] font-medium text-slate-600">Déjà dû aux armateurs</div>
          <div className="mt-2 text-[30px] font-bold leading-none text-red-600">{money(engage)}</div>
          <div className="mt-2 text-xs text-slate-500">{enDepassement} conteneur{enDepassement > 1 ? 's' : ''} hors franchise aujourd’hui</div>
        </div>
        <div className="card m-nolift p-5">
          <div className="text-[13px] font-medium text-slate-600">Coût prévu si le plan actuel tient</div>
          <div className="mt-2 text-[30px] font-bold leading-none text-terracotta">{money(projete)}</div>
          <div className="mt-2 text-xs text-slate-500">D’après la date de restitution prévue de chaque conteneur</div>
        </div>
        <div className="card m-nolift p-5 bg-ink border-ink">
          <div className="text-[13px] font-medium text-slate-300">Si aucun conteneur ne bouge pendant 3 semaines</div>
          <div className="mt-2 text-[30px] font-bold leading-none text-white">{money(inaction)}</div>
          <div className="mt-2 text-xs text-slate-400">Le suivi évite <b className="text-emerald-400">{money(inaction - projete)}</b> sur cette période</div>
        </div>
      </div>

      <Card>
        <CardHeader title="Surestaries cumulées sur 21 jours" subtitle="Selon le plan de restitution, comparé à l’inaction"
          action={<div className="flex gap-3 text-[11px] text-slate-500"><span className="flex items-center gap-1.5"><span className="h-2 w-3 rounded-sm bg-cobalt" /> Plan actuel</span><span className="flex items-center gap-1.5"><span className="h-2 w-3 rounded-sm bg-terracotta/40" /> Sans action</span></div>} />
        <div className="h-[230px] px-2 pb-4">
          <ResponsiveContainer>
            <AreaChart data={pts} margin={{ left: 8, right: 30, top: 6 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF2F6" />
              <XAxis dataKey="jour" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748B' }} interval={2} />
              <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748B' }} tickFormatter={(v) => `$${(v / 1000).toLocaleString('fr-FR')}k`} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number, k: string) => [money(v), k === 'plan' ? 'Plan actuel' : 'Sans action']} />
              <Area type="monotone" dataKey="inaction" stroke="#D94E2A" strokeWidth={2} strokeDasharray="5 4" fill="#D94E2A" fillOpacity={0.08} />
              <Area type="monotone" dataKey="plan" stroke="#0042BD" strokeWidth={2.5} fill="#0042BD" fillOpacity={0.14} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader title="Conteneurs, du plus coûteux au moins coûteux" subtitle={`Paliers armateur : ${PALIERS.map((p) => `${p.label} × ${p.coef.toLocaleString('fr-FR')}`).join(' · ')}`} />
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr><th className="th">Conteneur</th><th className="th">Client / dossier</th><th className="th">Ce qui le retient</th><th className="th">Fin de franchise</th><th className="th">Restitution prévue</th><th className="th text-right">Déjà dû</th><th className="th text-right">Coût prévu</th><th className="th" /></tr></thead>
            <tbody>
              {ex.map((e) => (
                <tr key={e.c.numero} className="hover:bg-slate-50/60">
                  <td className="td"><div className="font-mono text-sm font-bold">{e.c.numero}</div><div className="text-[11px] text-slate-400">{e.c.type} · {e.c.armateur} · {money(e.c.surestarieJour)}/j</div><div className="mt-1"><StatusBadge status={e.c.statut} /></div></td>
                  <td className="td"><div className="text-sm font-medium max-w-[170px] truncate" title={e.c.client}>{e.c.client}</div><button className="m-link font-mono text-[11px] text-cobalt" onClick={() => navigate(`/dossiers/${e.c.dossier}`)}>{e.c.dossier}</button></td>
                  <td className="td"><div className="text-xs max-w-[150px] whitespace-normal leading-snug" title={e.c.cause}>{e.c.cause ?? '—'}</div></td>
                  <td className="td"><div className="text-xs">{date(e.c.franchiseFin)}</div>
                    <Badge tone={e.restant < 0 ? 'red' : e.restant <= 2 ? 'orange' : e.restant <= 7 ? 'amber' : 'green'}>{e.restant < 0 ? `dépassée de ${-e.restant} j` : e.restant === 0 ? 'aujourd’hui' : `J-${e.restant}`}</Badge></td>
                  <td className="td"><div className="text-xs">{date(e.c.sortiePrevue)}</div>
                    {e.joursPrevus > 0 ? <Badge tone={PALIER_TONE[palier(e.joursPrevus)]}>{e.joursPrevus} j hors franchise · palier {palier(e.joursPrevus)}</Badge> : <Badge tone="green">dans la franchise</Badge>}</td>
                  <td className={cn('td text-right font-semibold', e.engage > 0 ? 'text-red-600' : 'text-slate-400')}>{e.engage > 0 ? money(e.engage) : '—'}</td>
                  <td className={cn('td text-right font-bold', e.projete > 0 ? 'text-terracotta' : 'text-slate-400')}>{e.projete > 0 ? money(e.projete) : '—'}</td>
                  <td className="td text-right"><button className="btn-ghost text-xs py-1 px-2" onClick={() => setSimu(e.c.numero)} title="Simuler une autre date de restitution"><SlidersHorizontal size={14} /> Simuler</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {restitues.length > 0 && <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">Restitués ce mois : {restitues.map((c) => <span key={c.numero} className="font-mono font-semibold text-ink">{c.numero} </span>)}— rendus dans la franchise, 0 $ de surestaries.</div>}
      </Card>

      {sel && <Simulation c={sel} onClose={() => setSimu(null)}
        onSave={(d) => { onChange(sel.numero, { sortiePrevue: d }); notify(`Restitution de ${sel.numero} planifiée au ${date(d)}`); setSimu(null); }}
        onNotify={notify} />}
    </div>
  );
}

function Simulation({ c, onClose, onSave, onNotify }: { c: ConteneurSuivi; onClose: () => void; onSave: (d: string) => void; onNotify: (t: string, tone?: 'success' | 'info') => void }) {
  const debut = AUJ;
  const max = 30;
  const init = Math.max(0, Math.round((new Date(c.sortiePrevue).getTime() - new Date(debut).getTime()) / 86400000));
  const [j, setJ] = useState(Math.min(init, max));
  const d = ajouterJours(debut, j);
  const hors = Math.max(0, Math.round((new Date(d).getTime() - new Date(c.franchiseFin).getTime()) / 86400000));
  const cout = coutCumule(c.surestarieJour, hors);
  const plan = exposition(c).projete;
  const ecart = cout - plan;

  // Détail par palier
  const detail = PALIERS.map((p, i) => {
    const de = i === 0 ? 1 : PALIERS[i - 1].jusqua + 1;
    const a = Math.min(hors, p.jusqua);
    const n = Math.max(0, a - de + 1);
    return { label: p.label, n, tarif: tarifDuJour(c.surestarieJour, de), total: n * tarifDuJour(c.surestarieJour, de) };
  }).filter((x) => x.n > 0);

  return (
    <Modal open onClose={onClose} wide title={`Simulation — ${c.numero}`} subtitle={`${c.client} · ${c.armateur} · franchise jusqu’au ${date(c.franchiseFin)}`}
      footer={<>
        <button className="btn-ghost" onClick={() => onNotify(`Demande de prolongation de franchise envoyée à ${c.armateur}`, 'info')}><Mail size={16} /> Demander une prolongation</button>
        <button className="btn-ghost" onClick={() => onNotify(`Client prévenu : ${cout > 0 ? `${money(cout)} de surestaries si restitution le ${date(d)}` : 'restitution dans la franchise'}`)}><Send size={16} /> Prévenir le client</button>
        <button className="btn-primary" onClick={() => onSave(d)}><CalendarClock size={16} /> Enregistrer</button>
      </>}>
      <div className="grid sm:grid-cols-[1fr_220px] gap-6">
        <div>
          <label className="label">Date de restitution du conteneur vide</label>
          <div className="text-2xl font-bold">{new Date(d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
          <input type="range" min={0} max={max} value={j} onChange={(e) => setJ(Number(e.target.value))} className="mt-4 w-full accent-cobalt" aria-label="Jours avant restitution" />
          <div className="flex justify-between text-[11px] text-slate-400"><span>Aujourd’hui</span>{c.franchiseFin > AUJ ? <span>Fin de franchise {date(c.franchiseFin)}</span> : <span className="text-red-500">Franchise finie le {date(c.franchiseFin)}</span>}<span>+{max} j</span></div>

          <div className="mt-5 rounded-lg border border-slate-200 overflow-hidden">
            <table className="w-full">
              <thead><tr><th className="th">Palier</th><th className="th text-right">Jours</th><th className="th text-right">Tarif / jour</th><th className="th text-right">Montant</th></tr></thead>
              <tbody>
                {detail.length === 0
                  ? <tr><td colSpan={4} className="td text-center text-sm text-emerald-700">Restitution dans la franchise : aucun frais.</td></tr>
                  : detail.map((x) => <tr key={x.label}><td className="td text-sm">{x.label}</td><td className="td text-right text-sm">{x.n}</td><td className="td text-right text-sm">{money(x.tarif)}</td><td className="td text-right font-semibold">{money(x.total)}</td></tr>)}
              </tbody>
            </table>
          </div>
        </div>
        <div className="space-y-3">
          <div className={cn('rounded-xl p-4', cout > 0 ? 'bg-terracotta-50' : 'bg-emerald-50')}>
            <div className="text-xs font-semibold text-slate-500">Surestaries à cette date</div>
            <div className={cn('mt-1 text-3xl font-bold', cout > 0 ? 'text-terracotta' : 'text-emerald-700')}>{money(cout)}</div>
            <div className="mt-1 text-xs text-slate-500">{hors} jour{hors > 1 ? 's' : ''} hors franchise</div>
          </div>
          <div className="rounded-xl border border-slate-200 p-4">
            <div className="text-xs font-semibold text-slate-500">Par rapport au plan actuel ({date(c.sortiePrevue)})</div>
            <div className={cn('mt-1 text-xl font-bold', ecart < 0 ? 'text-emerald-700' : ecart > 0 ? 'text-red-600' : 'text-ink')}>{ecart === 0 ? 'identique' : `${ecart < 0 ? '−' : '+'}${money(Math.abs(ecart))}`}</div>
            <div className="mt-1 text-xs text-slate-500">{ecart < 0 ? 'Économie pour le client' : ecart > 0 ? 'Coût supplémentaire' : ''}</div>
          </div>
          {c.cause && <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600"><b className="text-ink">Ce qui le retient :</b> {c.cause}</div>}
        </div>
      </div>
    </Modal>
  );
}
