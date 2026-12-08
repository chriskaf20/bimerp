import {
  AlertTriangle, ArrowLeft, Calculator, Check, CheckCircle2, Circle, FileCheck2, FileText, MessageCircle, Paperclip, Printer, Receipt, Send, Truck, Upload,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { VEHICULES, VOYAGES } from '../data/mock';
import { ETAPES, ETAPES_IMMAT } from '../data/types';
import { useStore } from '../lib/store';
import { cn, date, daysFromToday, money, num } from '../lib/format';
import { Avatar, Badge, Card, CardHeader, Progress, StatusBadge } from '../components/ui';
import { ModeIcon } from './Dossiers';

export default function DossierDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { dossiers, advanceDossier, toggleDoc, notify } = useStore();
  const d = dossiers.find((x) => x.id === id);

  if (!d) {
    return (
      <div className="card m-nolift p-12 text-center">
        <p className="text-slate-500">Dossier introuvable.</p>
        <Link to="/dossiers" className="btn-primary mt-4">Retour aux dossiers</Link>
      </div>
    );
  }

  const docsOk = d.documents.filter((x) => x.ok).length;
  const vehicules = VEHICULES.filter((v) => v.dossier === d.id);
  const voyages = VOYAGES.filter((v) => v.dossier === d.id);
  const closed = d.statut === 'Clôturé';
  const franchiseJ = d.franchiseFin ? daysFromToday(d.franchiseFin) : null;

  const dd = Math.round(d.droitsEstimes * 0.38);
  const tva = Math.round(d.droitsEstimes * 0.52);
  const occ = Math.round(d.droitsEstimes * 0.04);
  const autres = d.droitsEstimes - dd - tva - occ;

  return (
    <div className="animate-in">
      <button onClick={() => navigate(-1)} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-ink"><ArrowLeft size={16} /> Retour</button>

      {/* Header */}
      <div className="card m-nolift p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-mono text-2xl font-bold text-ink">{d.id}</h1>
              <StatusBadge status={d.statut} />
              <StatusBadge status={d.type} />
              <Badge tone="slate"><ModeIcon mode={d.mode} size={12} /> {d.mode}</Badge>
            </div>
            <div className="mt-2 text-lg font-semibold">{d.client}</div>
            <div className="text-sm text-slate-500">{d.marchandise}</div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn-ghost" onClick={() => notify('Bordereau de suivi envoyé au client', 'info')}><Send size={16} /> Informer le client</button>
            <button className="btn-ghost" onClick={() => window.print()}><Printer size={16} /> Imprimer</button>
            <button className="btn-ghost" onClick={() => notify('Facture proforma générée (PDF)', 'info')}><Receipt size={16} /> Facturer</button>
            {!closed && <button className="btn-primary" onClick={() => advanceDossier(d.id)}><Check size={16} /> Valider : {ETAPES[d.etape + 1]}</button>}
          </div>
        </div>

        {d.alerte && (
          <div className={cn('mt-5 flex items-start gap-3 rounded-lg p-3.5 text-sm', d.statut === 'Bloqué' ? 'bg-red-50 text-red-800' : 'bg-amber-50 text-amber-800')}>
            <AlertTriangle size={18} className="shrink-0 mt-0.5" /> <div><b>{d.statut === 'Bloqué' ? 'Dossier bloqué' : 'Attention'} — </b>{d.alerte}</div>
          </div>
        )}

        {/* Stepper */}
        <div className="mt-6 overflow-x-auto scrollbar-thin pb-2">
          <div className="flex min-w-[900px]">
            {ETAPES.map((e, i) => {
              const done = i < d.etape || closed;
              const current = i === d.etape && !closed;
              return (
                <div key={e} className="flex-1 flex flex-col items-center text-center relative">
                  {i > 0 && <div className={cn('absolute top-[13px] right-1/2 w-full h-0.5', i <= d.etape ? 'bg-cobalt' : 'bg-slate-200')} />}
                  <div className={cn('relative z-10 h-7 w-7 rounded-full grid place-items-center text-xs font-bold ring-4 ring-white',
                    done ? 'bg-cobalt text-white' : current ? (d.statut === 'Bloqué' ? 'bg-red-500 text-white' : 'bg-terracotta text-white') : 'bg-slate-200 text-slate-500')}>
                    {done ? <Check size={14} strokeWidth={3} /> : i + 1}
                  </div>
                  <div className={cn('mt-2 text-[11px] leading-tight px-1', current ? 'font-bold text-ink' : done ? 'text-slate-600' : 'text-slate-400')}>{e}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          {/* Infos */}
          <Card>
            <CardHeader title="Informations du dossier" />
            <div className="grid sm:grid-cols-3 gap-x-6 gap-y-4 px-5 pb-5 text-sm">
              {[
                ['Corridor', d.corridor], ['Hub responsable', d.hub], ['Déclarant', d.declarant],
                ['Date d’ouverture', date(d.ouverture)], ['ETA', date(d.eta)], ['Poids brut', `${num(d.poids)} kg`],
                ['Valeur CAF', money(d.valeurCAF)], ['Régime', d.type === 'Admission temporaire' ? 'AT — 18 mois' : d.type === 'Transit' ? 'Transit T1 / COMESA' : 'Mise à la consommation (IM4)'],
                ['Fin de franchise', d.franchiseFin ? `${date(d.franchiseFin)}` : '—'],
              ].map(([k, v]) => (
                <div key={k}>
                  <div className="text-xs text-slate-500">{k}</div>
                  <div className="font-semibold mt-0.5 flex items-center gap-2">{v}
                    {k === 'Fin de franchise' && franchiseJ !== null && !closed && <Badge tone={franchiseJ <= 2 ? 'red' : franchiseJ <= 5 ? 'amber' : 'green'}>J-{franchiseJ}</Badge>}
                  </div>
                </div>
              ))}
              <div className="sm:col-span-3">
                <div className="text-xs text-slate-500 mb-1.5">Conteneurs / unités</div>
                <div className="flex flex-wrap gap-2">{d.conteneurs.map((c) => <span key={c} className="font-mono text-xs rounded-md bg-slate-100 px-2 py-1 font-semibold">{c}</span>)}</div>
              </div>
            </div>
          </Card>

          {/* Documents */}
          <Card>
            <CardHeader title="Documents du dossier" subtitle={`${docsOk} / ${d.documents.length} pièces reçues — cliquez pour cocher`}
              action={<button className="btn-ghost text-xs py-1.5" onClick={() => notify('Document téléversé et rattaché au dossier', 'info')}><Upload size={14} /> Téléverser</button>} />
            <div className="px-5"><Progress value={(docsOk / d.documents.length) * 100} tone={docsOk === d.documents.length ? 'green' : 'blue'} /></div>
            <div className="grid sm:grid-cols-2 gap-2 p-5">
              {d.documents.map((doc) => (
                <button key={doc.name} onClick={() => toggleDoc(d.id, doc.name)}
                  className={cn('flex items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors',
                    doc.ok ? 'border-emerald-200 bg-emerald-50/50' : 'border-slate-200 hover:border-slate-300')}>
                  {doc.ok ? <CheckCircle2 size={18} className="text-emerald-600 shrink-0" /> : <Circle size={18} className="text-slate-300 shrink-0" />}
                  <span className={cn('flex-1', doc.ok ? 'font-medium' : 'text-slate-500')}>{doc.name}</span>
                  {doc.ok ? <Paperclip size={14} className="text-slate-400" /> : <span className="text-[11px] font-semibold text-amber-600">manquant</span>}
                </button>
              ))}
            </div>
          </Card>

          {vehicules.length > 0 && (
            <Card className="overflow-hidden">
              <CardHeader title="Véhicules du dossier" subtitle="Suivi de l’immatriculation clé en main" action={<Link to="/vehicules" className="text-xs font-semibold text-cobalt m-link">Module véhicules</Link>} />
              <table className="w-full">
                <thead><tr><th className="th">VIN</th><th className="th">Véhicule</th><th className="th">Étape immatriculation</th><th className="th">Plaque</th></tr></thead>
                <tbody>
                  {vehicules.map((v) => (
                    <tr key={v.vin}>
                      <td className="td font-mono text-xs">{v.vin}</td>
                      <td className="td font-medium">{v.marque} {v.modele}</td>
                      <td className="td w-56"><div className="text-xs mb-1">{ETAPES_IMMAT[v.etape]}</div><Progress value={((v.etape + 1) / ETAPES_IMMAT.length) * 100} /></td>
                      <td className="td font-mono text-xs">{v.plaque ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}

          {voyages.length > 0 && (
            <Card>
              <CardHeader title="Transport routier associé" subtitle={`${voyages.length} voyage(s) BIM TRANS`} />
              <div className="px-5 pb-5 space-y-3">
                {voyages.map((v) => (
                  <div key={v.id} className="rounded-lg border border-slate-200 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-semibold"><Truck size={16} className="text-cobalt" /> {v.id} · {v.camion} · {v.chauffeur}</div>
                      <StatusBadge status={v.statut} />
                    </div>
                    <div className="mt-3 flex items-center">
                      {v.checkpoints.map((c, i) => (
                        <div key={c.lieu} className="flex-1 flex items-center">
                          <div className="flex flex-col items-center">
                            <div className={cn('h-3 w-3 rounded-full', c.done ? 'bg-cobalt' : 'bg-slate-200')} />
                            <div className={cn('mt-1.5 text-[10.5px] whitespace-nowrap', c.done ? 'text-slate-700 font-medium' : 'text-slate-400')}>{c.lieu}</div>
                          </div>
                          {i < v.checkpoints.length - 1 && <div className={cn('flex-1 h-0.5 mx-1 -mt-4', v.checkpoints[i + 1].done ? 'bg-cobalt' : 'bg-slate-200')} />}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          {/* Finance */}
          <Card>
            <CardHeader title="Synthèse financière" subtitle="Honoraires et débours séparés" />
            <div className="px-5 pb-5 text-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-400">Droits & taxes (estimation)</span>
                {d.type !== 'Export' && !closed && <Link to={`/simulateur?dossier=${d.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-cobalt m-link"><Calculator size={13} /> Recalculer au simulateur</Link>}
              </div>
              {[['Droit de douane', dd], ['TVA à l’import (16 %)', tva], ['Redevance OCC', occ], ['DGRAD / Seguce / divers', autres]].map(([k, v]) => (
                <div key={k as string} className="flex justify-between py-1.5"><span className="text-slate-600">{k}</span><span className="font-medium">{money(v as number)}</span></div>
              ))}
              <div className="flex justify-between py-2 border-t border-slate-100 mt-1 font-semibold"><span>Total droits</span><span>{money(d.droitsEstimes)}</span></div>

              <div className="mt-4 space-y-2">
                <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2.5"><span>Débours payés</span><span className="font-semibold">{money(d.debours)}</span></div>
                <div className="flex justify-between rounded-lg bg-cobalt-50 px-3 py-2.5 text-cobalt"><span className="font-medium">Honoraires BIM TRANS</span><span className="font-bold">{money(d.honoraires)}</span></div>
                <div className="flex justify-between rounded-lg bg-emerald-50 px-3 py-2.5 text-emerald-700"><span className="font-medium">Marge estimée</span><span className="font-bold">{money(Math.round(d.honoraires * 0.62))}</span></div>
              </div>
              <div className="mt-4">
                <div className="flex justify-between text-xs text-slate-500 mb-1"><span>Provision client utilisée</span><span>{Math.min(100, Math.round((d.debours / Math.max(d.droitsEstimes, 1)) * 100))} %</span></div>
                <Progress value={(d.debours / Math.max(d.droitsEstimes, 1)) * 100} tone="orange" />
              </div>
            </div>
          </Card>

          {/* Équipe */}
          <Card>
            <CardHeader title="Équipe & échanges" />
            <div className="px-5 pb-5 space-y-3">
              <div className="flex items-center gap-3"><Avatar name={d.declarant} /><div><div className="text-sm font-semibold">{d.declarant}</div><div className="text-xs text-slate-500">Déclarant assigné · {d.hub}</div></div></div>
              <div className="flex items-center gap-3"><Avatar name="Rose Kanku" /><div><div className="text-sm font-semibold">Rose Kanku</div><div className="text-xs text-slate-500">Chargée de clientèle</div></div></div>
              <div className="flex gap-2 pt-1">
                <button className="btn-ghost flex-1 text-xs" onClick={() => notify('Message WhatsApp envoyé au client', 'info')}><MessageCircle size={14} /> WhatsApp</button>
                <button className="btn-ghost flex-1 text-xs" onClick={() => notify('Rapport PDF généré', 'info')}><FileText size={14} /> Rapport</button>
              </div>
            </div>
          </Card>

          {/* Historique */}
          <Card>
            <CardHeader title="Journal d’activité" subtitle="Traçabilité complète (audit)" />
            <div className="px-5 pb-5">
              <ol className="relative border-l border-slate-200 ml-2 space-y-4">
                {d.historique.slice(0, 8).map((h, i) => (
                  <li key={i} className="ml-4">
                    <span className={cn('absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full ring-2 ring-white', i === 0 ? 'bg-terracotta' : 'bg-cobalt')} />
                    <div className="text-[13px] font-medium">{h.action}</div>
                    <div className="text-[11px] text-slate-400">{date(h.date, true)} · {h.user}</div>
                  </li>
                ))}
              </ol>
              <div className="mt-4 flex items-center gap-2 text-[11px] text-slate-400"><FileCheck2 size={13} /> Toutes les actions sont horodatées et signées.</div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
