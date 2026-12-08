import { Bell, Check, Download, FileText, Lock, MessageCircle, Package, Plus, Smartphone } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CorridorMap, vuePour } from '../components/CorridorMap';
import { CONTENEURS } from '../data/mock2';
import { VOYAGES } from '../data/mock';
import { suivre } from '../lib/corridors';
import { exposition } from '../lib/surestaries';
import { CLIENTS } from '../data/mock';
import { ETAPES } from '../data/types';
import { useStore } from '../lib/store';
import { useAccess } from '../lib/access';
import { cn, date, money } from '../lib/format';
import { PageHeader, Progress, StatusBadge } from '../components/ui';

export default function Portail() {
  const { dossiers, factures, notify } = useStore();
  const { profile } = useAccess();
  const isClient = profile.id === 'client';
  const [choix, setClient] = useState('Lualaba Copper Holdings SA');
  // Un client connecté ne peut voir que sa propre société.
  const client = isClient ? profile.client! : choix;
  const ds = dossiers.filter((d) => d.client === client);
  const fs = factures.filter((f) => f.client === client);
  const [sel, setSel] = useState<string | null>(null);
  const d = ds.find((x) => x.id === sel) ?? ds[0];
  const c = CLIENTS.find((x) => x.nom === client)!;

  return (
    <div>
      {!isClient && <PageHeader
        eyebrow="Expérience client"
        title="Portail client"
        subtitle="Aperçu de l’espace sécurisé que voient vos clients : suivi en temps réel, documents et factures, 24h/24."
        actions={
          <select className="m-input input w-auto" value={client} onChange={(e) => { setClient(e.target.value); setSel(null); }}>
            {CLIENTS.map((x) => <option key={x.id}>{x.nom}</option>)}
          </select>
        }
      />}

      <div className={cn('grid grid-cols-1 gap-6', !isClient && '2xl:grid-cols-[1fr_320px]')}>
        {/* Browser frame */}
        <div className={cn(isClient ? '' : 'rounded-2xl border border-slate-300 bg-white shadow-pop overflow-hidden')}>
          {!isClient && <div className="flex items-center gap-2 bg-slate-100 px-4 py-2.5 border-b border-slate-200">
            <span className="h-3 w-3 rounded-full bg-red-400" /><span className="h-3 w-3 rounded-full bg-amber-400" /><span className="h-3 w-3 rounded-full bg-emerald-400" />
            <div className="ml-4 flex-1 max-w-md flex items-center gap-2 rounded-md bg-white px-3 py-1 text-xs text-slate-500"><Lock size={11} className="text-emerald-600" /> clients.bimtrans-sarl.cd</div>
          </div>}
          <div className={isClient ? '' : 'bg-canvas'}>
            {!isClient && <div className="flex items-center justify-between bg-white px-6 py-3 border-b border-slate-200">
              <img src="/images/bim-trans-logo.png" alt="BIM TRANS" className="h-10" />
              <div className="flex items-center gap-4 text-sm">
                <Bell size={18} className="text-slate-400" />
                <div className="text-right leading-tight"><div className="font-semibold">{c.contact}</div><div className="text-[11px] text-slate-500">{c.nom}</div></div>
              </div>
            </div>}
            <div className={isClient ? '' : 'p-6'}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className={isClient ? 'font-display text-4xl font-bold text-ink' : 'text-xl font-bold'}>Expéditions de {c.nom}</h2>
                  <p className="text-sm text-slate-500">Vous avez {ds.filter((x) => x.statut !== 'Clôturé').length} expédition(s) en cours.</p>
                </div>
                <button className="btn-accent" onClick={() => isClient && notify('Demande de cotation envoyée à votre gestionnaire BIM TRANS', 'info')}><Plus size={16} /> Demander une cotation</button>
              </div>

              {ds.length === 0 ? <div className="mt-6 card p-10 text-center text-sm text-slate-400">Aucune expédition pour ce client.</div> : (
                <div className="mt-6 grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-5">
                  <div className="space-y-2">
                    {ds.map((x) => (
                      <button key={x.id} onClick={() => setSel(x.id)} className={cn('w-full card p-3.5 text-left transition-all', d?.id === x.id ? 'ring-2 ring-cobalt border-cobalt' : 'hover:border-slate-300')}>
                        <div className="flex items-center justify-between"><span className="font-mono text-[11px] font-semibold text-cobalt">{x.id}</span><StatusBadge status={x.statut === 'Alerte' || x.statut === 'Bloqué' ? 'En cours' : x.statut} /></div>
                        <div className="text-sm font-semibold mt-1 line-clamp-1">{x.marchandise}</div>
                        <Progress className="mt-2.5" value={((x.etape + 1) / 10) * 100} tone={x.statut === 'Clôturé' ? 'green' : 'blue'} />
                      </button>
                    ))}
                  </div>
                  {d && (
                    <div className="card m-nolift p-5">
                      <div className="flex items-start justify-between">
                        <div><div className="flex items-center gap-2 text-sm text-slate-500"><Package size={15} /> {d.id}</div><div className="text-lg font-bold mt-1">{d.marchandise}</div><div className="text-xs text-slate-500">{d.corridor}</div></div>
                        <div className="text-right"><div className="text-xs text-slate-500">Livraison estimée</div><div className="font-bold">{date(d.eta)}</div></div>
                      </div>
                      <ol className="mt-5 space-y-0">
                        {ETAPES.map((e, i) => {
                          const done = i < d.etape || d.statut === 'Clôturé';
                          const cur = i === d.etape && d.statut !== 'Clôturé';
                          return (
                            <li key={e} className="flex gap-3">
                              <div className="flex flex-col items-center">
                                <div className={cn('h-5 w-5 rounded-full grid place-items-center', done ? 'bg-emerald-500 text-white' : cur ? 'bg-cobalt text-white ring-4 ring-cobalt-100' : 'bg-slate-200')}>{done && <Check size={11} strokeWidth={3} />}</div>
                                {i < ETAPES.length - 1 && <div className={cn('w-0.5 h-5', done ? 'bg-emerald-500' : 'bg-slate-200')} />}
                              </div>
                              <div className={cn('text-[13px] -mt-0.5', cur ? 'font-bold text-cobalt' : done ? 'text-slate-700' : 'text-slate-400')}>{e}{cur && <span className="ml-2 text-[11px] font-medium text-slate-500">— en cours</span>}</div>
                            </li>
                          );
                        })}
                      </ol>
                      <SuiviClient dossierId={d.id} />
                      <div className="mt-5 flex flex-wrap gap-2">
                        {d.documents.filter((x) => x.ok).slice(0, 4).map((x) => (
                          <span key={x.name} className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs"><FileText size={13} className="text-cobalt" />{x.name}<Download size={12} className="text-slate-400" /></span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {fs.length > 0 && (
                <div className="mt-6 card overflow-hidden">
                  <div className="px-5 py-3 font-semibold text-sm border-b border-slate-100">Mes factures</div>
                  {fs.map((f) => (
                    <div key={f.id} className="flex items-center justify-between px-5 py-3 border-b border-slate-50 text-sm">
                      <span className="font-mono text-xs">{f.id}</span><span className="text-slate-500 text-xs">{date(f.emission)}</span>
                      <span className="font-semibold">{money(f.honoraires + f.debours + f.tva, f.devise)}</span><StatusBadge status={f.statut} />
                      {f.statut !== 'Payée' ? <button className="btn-primary text-xs py-1">Payer</button> : <Download size={15} className="text-slate-400" />}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Phone notification mock */}
        {!isClient && <div className="space-y-4">
          <div className="mx-auto w-[280px] rounded-[2.2rem] bg-ink p-3 shadow-pop">
            <div className="rounded-[1.7rem] bg-[#0B141A] p-4 min-h-[440px]">
              <div className="flex items-center gap-2 text-white/90 text-xs mb-4"><Smartphone size={13} /> WhatsApp · BIM TRANS</div>
              {d && [
                `📦 ${d.id} — Votre dossier a été ouvert. Déclarant : ${d.declarant}.`,
                `🚢 Arrivée confirmée : ${d.conteneurs[0]}. Déclaration en préparation.`,
                `✅ Étape franchie : ${ETAPES[d.etape]}. Suivi : clients.bimtrans-sarl.cd`,
              ].map((m, i) => (
                <div key={i} className="mb-2.5 max-w-[92%] rounded-lg rounded-tl-none bg-[#1F2C34] px-3 py-2 text-[12px] leading-snug text-white/90">
                  {m}<div className="text-right text-[10px] text-white/40 mt-1">{['08:12', '14:47', '09:03'][i]}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="card m-nolift p-4 text-sm">
            <div className="flex items-center gap-2 font-semibold"><MessageCircle size={16} className="text-emerald-600" /> Notifications automatiques</div>
            <p className="text-xs text-slate-500 mt-1">À chaque étape validée dans l’ERP, le client est prévenu par e-mail, SMS ou WhatsApp. Moins d’appels, plus de confiance.</p>
          </div>
        </div>}
      </div>
    </div>
  );
}

/** Ce que le client voit de plus : son camion sur la carte et les franchises de ses conteneurs. */
function SuiviClient({ dossierId }: { dossierId: string }) {
  const suivis = useMemo(() => VOYAGES.filter((v) => v.dossier === dossierId).map(suivre), [dossierId]);
  const conts = CONTENEURS.filter((c) => c.dossier === dossierId && c.statut !== 'Restitué').map(exposition);
  const [sel, setSel] = useState<string | undefined>(undefined);
  const s = suivis.find((x) => x.v.id === sel) ?? suivis[0];
  if (!s && conts.length === 0) return null;
  const jour = (x: Date) => x.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  return (
    <div className="mt-5 space-y-4">
      {s && <div className="rounded-xl border border-slate-200 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-100">
          <div className="text-sm font-bold">Où est ma marchandise</div>
          <div className="flex gap-1.5">{suivis.map((x) => <button key={x.v.id} onClick={() => setSel(x.v.id)} className={cn('rounded-md px-2 py-1 font-mono text-[11px] font-semibold', x.v.id === s.v.id ? 'bg-cobalt text-white' : 'bg-slate-100 text-slate-600')}>{x.v.conteneur}</button>)}</div>
        </div>
        <div className="grid sm:grid-cols-[1.3fr_1fr]">
          <div className="p-2"><CorridorMap suivis={[s]} selected={s.v.id} vue={vuePour(s.pos[0], s.pos[1])} className="rounded-lg" /></div>
          <div className="p-4 text-sm space-y-3">
            <div><div className="text-[11px] text-slate-500">Position</div><div className="font-semibold">{s.v.position}</div></div>
            <div><div className="text-[11px] text-slate-500">Reste à parcourir</div><div className="font-semibold">{s.kmRestants.toLocaleString('fr-FR')} km{s.frontieresRestantes.length > 0 && <> · frontière de {s.frontieresRestantes.join(', ')}</>}</div></div>
            <div><div className="text-[11px] text-slate-500">Arrivée estimée</div><div className="font-bold text-cobalt">{jour(s.etaCalculee)}</div>
              {s.frontieresRestantes.length > 0 && <div className="text-xs text-slate-500 mt-0.5">Attente moyenne comprise à {s.frontieresRestantes.join(', ')}.</div>}</div>
            <div className="text-[11px] text-slate-400">Position GPS mise à jour toutes les 15 minutes.</div>
          </div>
        </div>
      </div>}
      {conts.length > 0 && <div className="rounded-xl border border-slate-200 p-4">
        <div className="text-sm font-bold">Franchise de vos conteneurs</div>
        <div className="text-xs text-slate-500">Au-delà de la date, l’armateur facture des surestaries chaque jour.</div>
        <div className="mt-3 space-y-2">
          {conts.map((e) => (
            <div key={e.c.numero} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm">
              <span className="font-mono font-semibold">{e.c.numero}</span>
              <span className="text-xs text-slate-500">franchise jusqu’au {date(e.c.franchiseFin)} · ensuite {money(e.c.surestarieJour)} / jour</span>
              <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-bold', e.restant < 0 ? 'bg-red-50 text-red-700' : e.restant <= 3 ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700')}>{e.restant < 0 ? `dépassée de ${-e.restant} j` : `encore ${e.restant} j`}</span>
            </div>
          ))}
        </div>
        {conts.some((e) => e.joursPrevus > 0) && <div className="mt-3 text-xs text-slate-600">Avec le planning actuel, surestaries estimées : <b className="text-terracotta">{money(conts.reduce((a, e) => a + e.projete, 0))}</b>. Votre gestionnaire BIM TRANS vous propose une solution pour les éviter.</div>}
      </div>}
    </div>
  );
}
