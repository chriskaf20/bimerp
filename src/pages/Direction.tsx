import { CalendarClock, Check, Download, Eye, FileSignature, Folder, FolderOpen, Inbox, Lock, Mail, Search, Upload, X } from 'lucide-react';
import { useState } from 'react';
import { COURRIER, DOCUMENTS_DG, DOSSIERS_DG, PARAPHEUR } from '../data/mock2';
import type { Courrier, Parapheur } from '../data/mock2';
import { useStore } from '../lib/store';
import { useAccess } from '../lib/access';
import { cn, date, daysFromToday, money } from '../lib/format';
import { Badge, Card, CardHeader, FileIcon, Kpi, PageHeader, StatusBadge, Tabs } from '../components/ui';

type T = 'documents' | 'parapheur' | 'courrier' | 'echeances';

export default function Direction() {
  const { notify } = useStore();
  const full = useAccess().can('direction.full');
  const visibles = DOCUMENTS_DG.filter((d) => full || !d.confidentiel);
  const dossiersVisibles = DOSSIERS_DG.filter((x) => visibles.some((d) => d.dossier === x.id));
  const [tab, setTab] = useState<T>('documents');
  const [dossier, setDossier] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [para, setPara] = useState<Parapheur[]>(PARAPHEUR);
  const [courrier, setCourrier] = useState<Courrier[]>(COURRIER);

  const docs = visibles.filter((d) => (!dossier || d.dossier === dossier) && (!q || d.nom.toLowerCase().includes(q.toLowerCase())));
  const echeances = DOCUMENTS_DG.filter((d) => d.echeance).map((d) => ({ ...d, j: daysFromToday(d.echeance!) })).sort((a, b) => a.j - b.j);
  const aSigner = para.filter((p) => p.statut === 'À signer');

  const signer = (id: string, statut: Parapheur['statut']) => {
    setPara((ps) => ps.map((p) => p.id === id ? { ...p, statut } : p));
    notify(statut === 'Signé' ? 'Document signé et horodaté, le demandeur est prévenu' : 'Document rejeté, le demandeur est prévenu', statut === 'Signé' ? 'success' : 'danger');
  };

  return (
    <div>
      <PageHeader
        eyebrow="Direction générale"
        title={full ? 'Documents, signatures et courrier' : 'Documents de l’entreprise'}
        subtitle={full ? 'Statuts, agréments, contrats, assurances, PV et rapports classés au même endroit ; parapheur électronique et registre du courrier.' : 'Documents partagés par la direction. Les documents confidentiels, le parapheur et le courrier sont réservés au Directeur Général.'}
        actions={full && <>
          <button className="btn-ghost" onClick={() => notify('Courrier enregistré et numéroté', 'info')}><Mail size={16} /> Enregistrer un courrier</button>
          <button className="btn-primary" onClick={() => notify('Document téléversé, version 1 créée', 'info')}><Upload size={16} /> Téléverser un document</button>
        </>}
      />

      {full && <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <Kpi label="Documents classés" value={String(DOCUMENTS_DG.length)} hint={`${DOCUMENTS_DG.filter((d) => d.confidentiel).length} en accès direction seulement`} icon={<Folder size={20} />} />
        <Kpi label="À signer" value={String(aSigner.length)} hint={`${aSigner.filter((p) => p.urgence).length} urgents`} icon={<FileSignature size={20} />} tone="orange" />
        <Kpi label="Échéances sous 60 jours" value={String(echeances.filter((e) => e.j <= 60).length)} hint="Agréments, assurances, déclarations" icon={<CalendarClock size={20} />} tone="red" />
        <Kpi label="Courrier à traiter" value={String(courrier.filter((c) => c.statut === 'À traiter').length)} hint="Entrant, avec responsable" icon={<Inbox size={20} />} tone="amber" />
      </div>}

      {full && <Tabs<T> value={tab} onChange={setTab} tabs={[
        { id: 'documents', label: 'Documents', count: DOCUMENTS_DG.length },
        { id: 'parapheur', label: 'Parapheur', count: aSigner.length },
        { id: 'courrier', label: 'Courrier', count: courrier.length },
        { id: 'echeances', label: 'Échéances', count: echeances.length },
      ]} />}

      {tab === 'documents' && (
        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6">
          <Card className="p-2 h-fit">
            <button onClick={() => setDossier(null)} className={cn('flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm', !dossier ? 'bg-cobalt-50 text-cobalt font-semibold' : 'hover:bg-slate-50')}><FolderOpen size={16} className="shrink-0" /> Tous les documents <span className="ml-auto text-xs">{visibles.length}</span></button>
            {dossiersVisibles.map((d) => (
              <button key={d.id} onClick={() => setDossier(d.id)} className={cn('flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm', dossier === d.id ? 'bg-cobalt-50 text-cobalt font-semibold' : 'text-slate-700 hover:bg-slate-50')} style={{ transition: 'background-color 120ms var(--ease)' }}>
                {dossier === d.id ? <FolderOpen size={16} className="shrink-0" /> : <Folder size={16} className="shrink-0 text-amber-500" />} <span className="truncate text-left">{d.nom}</span>
                <span className="ml-auto shrink-0 pl-2 text-xs text-slate-400">{visibles.filter((x) => x.dossier === d.id).length}</span>
              </button>
            ))}
          </Card>
          <div className="min-w-0">
            <div className="relative max-w-md mb-4">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input className="m-input input pl-9" placeholder="Chercher un document par son nom…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <Card className="overflow-hidden"><div className="overflow-x-auto">
              <table className="w-full">
                <thead><tr><th className="th">Document</th><th className="th">Version</th><th className="th">Modifié</th><th className="th">Taille</th><th className="th" /></tr></thead>
                <tbody>
                  {docs.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50/60">
                      <td className="td">
                        <div className="flex items-center gap-3">
                          <FileIcon type={d.type} size={28} />
                          <div>
                            <div className="flex items-center gap-1.5 text-sm font-semibold">{d.nom}{d.confidentiel && <Lock size={12} className="text-terracotta" aria-label="Accès direction" />}</div>
                            <div className="text-[11px] text-slate-400">{DOSSIERS_DG.find((x) => x.id === d.dossier)?.nom}{d.echeance && <> · expire le {date(d.echeance)}</>}</div>
                          </div>
                        </div>
                      </td>
                      <td className="td"><Badge tone="slate">{d.version}</Badge></td>
                      <td className="td text-xs">{date(d.maj)}<div className="text-[11px] text-slate-400">{d.auteur}</div></td>
                      <td className="td text-xs text-slate-500">{d.taille}</td>
                      <td className="td text-right whitespace-nowrap">
                        <button className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Aperçu" onClick={() => notify(`Aperçu de « ${d.nom} »`, 'info')}><Eye size={16} /></button>
                        <button className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Télécharger" onClick={() => notify(`${d.nom} téléchargé`, 'info')}><Download size={16} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table></div>
              {docs.length === 0 && <div className="py-12 text-center text-sm text-slate-400">Aucun document ne correspond.</div>}
            </Card>
          </div>
        </div>
      )}

      {tab === 'parapheur' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {para.map((p) => (
            <Card key={p.id} className={cn('p-5', p.urgence && p.statut === 'À signer' && 'ring-1 ring-terracotta/40')}>
              <div className="flex items-start gap-3.5">
                <FileIcon type={p.type} size={36} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2"><span className="font-mono text-xs text-slate-400">{p.id}</span>{p.urgence && p.statut === 'À signer' && <Badge tone="red">Urgent</Badge>}<StatusBadge status={p.statut} /></div>
                  <div className="mt-1 font-semibold">{p.document}</div>
                  <div className="text-xs text-slate-500 mt-0.5">Demandé par {p.demandeur} le {date(p.date)}{p.montant ? <> · <b className="text-ink">{money(p.montant)}</b></> : null}</div>
                </div>
              </div>
              {p.statut === 'À signer' && (
                <div className="mt-4 flex gap-2">
                  <button className="btn-ghost" onClick={() => notify(`Aperçu de « ${p.document} »`, 'info')}><Eye size={15} /> Lire</button>
                  <button className="btn-ghost ml-auto" onClick={() => signer(p.id, 'Rejeté')}><X size={15} /> Rejeter</button>
                  <button className="btn-primary" onClick={() => signer(p.id, 'Signé')}><FileSignature size={15} /> Signer</button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {tab === 'courrier' && (
        <Card className="overflow-hidden">
          <CardHeader title="Registre du courrier" subtitle="Chaque courrier est numéroté, scanné et confié à un responsable" />
          <table className="w-full">
            <thead><tr><th className="th">N°</th><th className="th">Sens</th><th className="th">Date</th><th className="th">Correspondant</th><th className="th">Objet</th><th className="th">Responsable</th><th className="th">Statut</th><th className="th" /></tr></thead>
            <tbody>
              {courrier.map((c) => (
                <tr key={c.id}>
                  <td className="td font-mono text-xs font-semibold">{c.id}</td>
                  <td className="td"><Badge tone={c.sens === 'Entrant' ? 'blue' : 'teal'}>{c.sens}</Badge></td>
                  <td className="td text-xs">{date(c.date)}</td>
                  <td className="td text-sm">{c.correspondant}</td>
                  <td className="td text-sm max-w-[280px] truncate">{c.objet}</td>
                  <td className="td text-sm">{c.assigne}</td>
                  <td className="td"><StatusBadge status={c.statut} /></td>
                  <td className="td text-right">{c.statut === 'À traiter' && <button className="btn-ghost text-xs py-1 px-2.5" onClick={() => { setCourrier((cs) => cs.map((x) => x.id === c.id ? { ...x, statut: 'Traité' } : x)); notify('Courrier marqué comme traité'); }}><Check size={13} /> Marquer traité</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {tab === 'echeances' && (
        <Card className="overflow-hidden">
          <CardHeader title="Échéances réglementaires et contractuelles" subtitle="Rappel automatique 60, 30 et 7 jours avant la date" />
          <table className="w-full">
            <thead><tr><th className="th">Document</th><th className="th">Dossier</th><th className="th">Échéance</th><th className="th">Délai</th><th className="th" /></tr></thead>
            <tbody>
              {echeances.map((e) => (
                <tr key={e.id}>
                  <td className="td"><div className="flex items-center gap-3"><FileIcon type={e.type} size={24} /><span className="text-sm font-semibold">{e.nom}</span></div></td>
                  <td className="td text-sm text-slate-600">{DOSSIERS_DG.find((x) => x.id === e.dossier)?.nom}</td>
                  <td className="td text-sm">{date(e.echeance!)}</td>
                  <td className="td"><Badge tone={e.j <= 30 ? 'red' : e.j <= 60 ? 'amber' : 'green'}>{e.j < 0 ? 'Dépassée' : `${e.j} jours`}</Badge></td>
                  <td className="td text-right">{e.j <= 60 && <button className="btn-primary text-xs py-1 px-2.5" onClick={() => notify(`Renouvellement de « ${e.nom} » lancé et confié à la direction`)}>Lancer le renouvellement</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
