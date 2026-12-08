import { Download, Filter, LayoutList, Plane, Plus, Search, Ship, Truck, Columns3 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CLIENTS } from '../data/mock';
import type { Dossier, DossierType, Hub, Mode } from '../data/types';
import { ETAPES, HUBS } from '../data/types';
import { useStore } from '../lib/store';
import { cn, date, money, TODAY } from '../lib/format';
import { Card, Field, Modal, PageHeader, Progress, StatusBadge, Tabs } from '../components/ui';

export const ModeIcon = ({ mode, size = 15 }: { mode: Mode; size?: number }) =>
  mode === 'Maritime' ? <Ship size={size} /> : mode === 'Aérien' ? <Plane size={size} /> : <Truck size={size} />;

const shortCorridor = (c: string) => { const p = c.split(' → '); return p.length > 2 ? `${p[0]} → ${p[p.length - 1]}` : c; };

type TabId = 'tous' | 'actifs' | 'alerte' | 'clotures';

export default function Dossiers() {
  const { dossiers, hub, addDossier } = useStore();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useState<TabId>('actifs');
  const [q, setQ] = useState(params.get('q') ?? '');
  const [type, setType] = useState<'Tous' | DossierType>('Tous');
  const [view, setView] = useState<'liste' | 'kanban'>('liste');
  const [open, setOpen] = useState(params.get('new') === '1');

  useEffect(() => { if (params.get('new') === '1') { setOpen(true); params.delete('new'); setParams(params, { replace: true }); } }, [params, setParams]);

  const base = hub === 'Tous' ? dossiers : dossiers.filter((d) => d.hub === hub);
  const filtered = useMemo(() => base.filter((d) => {
    if (tab === 'actifs' && d.statut === 'Clôturé') return false;
    if (tab === 'alerte' && !(d.statut === 'Alerte' || d.statut === 'Bloqué')) return false;
    if (tab === 'clotures' && d.statut !== 'Clôturé') return false;
    if (type !== 'Tous' && d.type !== type) return false;
    if (q) {
      const s = q.toLowerCase();
      return [d.id, d.client, d.marchandise, d.corridor, ...d.conteneurs].some((x) => x.toLowerCase().includes(s));
    }
    return true;
  }), [base, tab, type, q]);

  return (
    <div>
      <PageHeader
        eyebrow="Opérations"
        title="Dossiers de transit"
        subtitle="Import, export, transit et admission temporaire — du pré-alerte à la livraison."
        actions={<>
          <button className="btn-ghost"><Download size={16} /> Exporter Excel</button>
          <button className="btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> Nouveau dossier</button>
        </>}
      />

      <Tabs<TabId>
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'actifs', label: 'Actifs', count: base.filter((d) => d.statut !== 'Clôturé').length },
          { id: 'alerte', label: 'Alertes & blocages', count: base.filter((d) => d.statut === 'Alerte' || d.statut === 'Bloqué').length },
          { id: 'clotures', label: 'Clôturés', count: base.filter((d) => d.statut === 'Clôturé').length },
          { id: 'tous', label: 'Tous', count: base.length },
        ]}
      />

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="m-input input pl-9" placeholder="Rechercher : n° dossier, client, conteneur, marchandise…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="relative">
          <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <select className="m-input input pl-8 w-auto" value={type} onChange={(e) => setType(e.target.value as typeof type)}>
            <option value="Tous">Tous les types</option>
            <option>Import</option><option>Export</option><option>Transit</option><option>Admission temporaire</option>
          </select>
        </div>
        <div className="ml-auto inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
          <button onClick={() => setView('liste')} className={cn('rounded-md px-2.5 py-1.5', view === 'liste' ? 'bg-cobalt text-white' : 'text-slate-500')}><LayoutList size={16} /></button>
          <button onClick={() => setView('kanban')} className={cn('rounded-md px-2.5 py-1.5', view === 'kanban' ? 'bg-cobalt text-white' : 'text-slate-500')}><Columns3 size={16} /></button>
        </div>
      </div>

      {view === 'liste' ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr><th className="th">Dossier</th><th className="th">Client / marchandise</th><th className="th">Corridor / hub</th><th className="th">Avancement</th><th className="th">ETA</th><th className="th">Statut</th><th className="th text-right">Droits</th></tr>
              </thead>
              <tbody>
                {filtered.map((d) => (
                  <tr key={d.id} className="tr-hover" onClick={() => navigate(`/dossiers/${d.id}`)}>
                    <td className="td">
                      <div className="font-mono text-xs font-semibold text-cobalt">{d.id}</div>
                      <div className="mt-1"><StatusBadge status={d.type} /></div>
                    </td>
                    <td className="td max-w-[190px]">
                      <div className="font-semibold truncate">{d.client}</div>
                      <div className="text-xs text-slate-500 truncate">{d.marchandise}</div>
                    </td>
                    <td className="td text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1.5"><span className="text-slate-400"><ModeIcon mode={d.mode} /></span>{shortCorridor(d.corridor)}</span>
                      <div className="text-[11px] text-slate-400 mt-0.5 pl-5">Hub {d.hub}</div>
                    </td>
                    <td className="td w-40">
                      <div className="flex justify-between text-[11px] text-slate-500 mb-1"><span className="truncate">{ETAPES[d.etape]}</span><span>{d.etape + 1}/10</span></div>
                      <Progress value={((d.etape + 1) / 10) * 100} tone={d.statut === 'Clôturé' ? 'green' : d.statut === 'Bloqué' ? 'red' : d.statut === 'Alerte' ? 'amber' : 'blue'} />
                    </td>
                    <td className="td text-xs">{date(d.eta)}<div className="text-[11px] text-slate-400">ouvert le {date(d.ouverture)}</div></td>
                    <td className="td"><StatusBadge status={d.statut} /></td>
                    <td className="td text-right font-semibold whitespace-nowrap">{money(d.droitsEstimes)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <div className="py-14 text-center text-sm text-slate-400">Aucun dossier ne correspond à ces critères.</div>}
          </div>
          <div className="flex items-center justify-between px-4 py-3 text-xs text-slate-500 border-t border-slate-100">
            <span>{filtered.length} dossier(s)</span>
            <span>Valeur CAF totale : <b className="text-ink">{money(filtered.reduce((a, d) => a + d.valeurCAF, 0))}</b></span>
          </div>
        </Card>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin">
          {ETAPES.map((e, i) => {
            const col = filtered.filter((d) => d.etape === i);
            return (
              <div key={e} className="w-[270px] shrink-0">
                <div className="flex items-center justify-between mb-2 px-1">
                  <span className="text-xs font-bold text-slate-500">{i + 1}. {e}</span>
                  <span className="rounded-full bg-slate-200 px-2 text-[11px] font-bold">{col.length}</span>
                </div>
                <div className="space-y-2.5 rounded-xl bg-slate-100/70 p-2 min-h-[120px]">
                  {col.map((d) => (
                    <button key={d.id} onClick={() => navigate(`/dossiers/${d.id}`)} className={cn('w-full text-left card p-3 hover:shadow-pop transition-shadow border-l-4',
                      d.statut === 'Bloqué' ? 'border-l-red-500' : d.statut === 'Alerte' ? 'border-l-amber-500' : d.statut === 'Clôturé' ? 'border-l-emerald-500' : 'border-l-cobalt')}>
                      <div className="flex items-center justify-between"><span className="font-mono text-[11px] font-semibold text-cobalt">{d.id}</span><span className="text-slate-400"><ModeIcon mode={d.mode} size={14} /></span></div>
                      <div className="text-[13px] font-semibold mt-1 leading-snug">{d.client}</div>
                      <div className="text-xs text-slate-500 mt-0.5 line-clamp-2">{d.marchandise}</div>
                      <div className="flex items-center justify-between mt-2"><span className="text-[11px] text-slate-400">{d.hub}</span><StatusBadge status={d.statut} /></div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <NewDossierModal open={open} onClose={() => setOpen(false)} onCreate={(d) => { addDossier(d); setOpen(false); navigate(`/dossiers/${d.id}`); }} count={dossiers.length} />
    </div>
  );
}

function NewDossierModal({ open, onClose, onCreate, count }: { open: boolean; onClose: () => void; onCreate: (d: Dossier) => void; count: number }) {
  const [client, setClient] = useState(CLIENTS[0].nom);
  const [type, setType] = useState<DossierType>('Import');
  const [mode, setMode] = useState<Mode>('Maritime');
  const [hub, setHub] = useState<Hub>('Matadi');
  const [corridor, setCorridor] = useState('Matadi → Kinshasa');
  const [marchandise, setMarchandise] = useState('');
  const [conteneurs, setConteneurs] = useState('');
  const [valeur, setValeur] = useState('50000');
  const [poids, setPoids] = useState('20000');
  const [eta, setEta] = useState('2026-12-28');

  const v = Number(valeur) || 0;
  const droits = Math.round(v * 0.1 + v * 1.1 * 0.16 + v * 0.02);
  const honoraires = Math.max(650, Math.round(v * 0.012 / 50) * 50);

  const submit = () => {
    const prefix = type === 'Export' ? 'EXP' : type === 'Transit' ? 'TRA' : type === 'Admission temporaire' ? 'AT' : 'IMP';
    const id = `BT-${prefix}-26-0${450 + count}`;
    onCreate({
      id, client, type, mode, corridor, hub,
      marchandise: marchandise || 'Marchandises diverses',
      conteneurs: conteneurs ? conteneurs.split(',').map((s) => s.trim()) : ['À préciser'],
      poids: Number(poids) || 0, valeurCAF: v, etape: 0, statut: 'En cours',
      ouverture: TODAY.toISOString().slice(0, 10), eta, declarant: 'Joël Mbuyi',
      honoraires, debours: 0, droitsEstimes: droits,
      documents: ['B/L / LTA / CMR', 'Facture commerciale', 'Packing list', 'FERI', 'Licence BCC', 'Certificat d\'origine', 'Attestation de vérification (AV)', 'Police d\'assurance', 'Quittance DGDA', 'Rapport OCC'].map((name) => ({ name, ok: false })),
      historique: [{ date: TODAY.toISOString(), user: 'Service commercial', action: 'Dossier ouvert et affecté' }],
    });
  };

  return (
    <Modal open={open} onClose={onClose} wide title="Ouvrir un nouveau dossier" subtitle="Le numéro est attribué automatiquement et le client reçoit un accusé d’ouverture."
      footer={<><button className="btn-ghost" onClick={onClose}>Annuler</button><button className="btn-primary" onClick={submit}><Plus size={16} /> Créer le dossier</button></>}>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Client"><select className="m-input input" value={client} onChange={(e) => setClient(e.target.value)}>{CLIENTS.map((c) => <option key={c.id}>{c.nom}</option>)}</select></Field>
        <Field label="Type d’opération"><select className="m-input input" value={type} onChange={(e) => setType(e.target.value as DossierType)}><option>Import</option><option>Export</option><option>Transit</option><option>Admission temporaire</option></select></Field>
        <Field label="Mode de transport"><select className="m-input input" value={mode} onChange={(e) => setMode(e.target.value as Mode)}><option>Maritime</option><option>Routier</option><option>Aérien</option></select></Field>
        <Field label="Hub responsable"><select className="m-input input" value={hub} onChange={(e) => setHub(e.target.value as Hub)}>{HUBS.map((h) => <option key={h}>{h}</option>)}</select></Field>
        <Field label="Corridor"><select className="m-input input" value={corridor} onChange={(e) => setCorridor(e.target.value)}>
          {['Matadi → Kinshasa', 'Durban → Kasumbalesa → Lubumbashi', 'Dar es Salaam → Kasumbalesa → Lubumbashi', 'Durban → Kasumbalesa → Kolwezi', 'Kolwezi → Kasumbalesa → Ndola', 'Bruxelles → Kinshasa N\'Djili'].map((c) => <option key={c}>{c}</option>)}
        </select></Field>
        <Field label="ETA prévue"><input type="date" className="m-input input" value={eta} onChange={(e) => setEta(e.target.value)} /></Field>
        <div className="sm:col-span-2"><Field label="Description de la marchandise"><input className="m-input input" placeholder="Ex. : Groupes électrogènes 500 kVA" value={marchandise} onChange={(e) => setMarchandise(e.target.value)} /></Field></div>
        <Field label="N° conteneurs / LTA (séparés par des virgules)"><input className="m-input input" placeholder="MSCU 123456-7, …" value={conteneurs} onChange={(e) => setConteneurs(e.target.value)} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Valeur CAF (USD)"><input className="m-input input" type="number" value={valeur} onChange={(e) => setValeur(e.target.value)} /></Field>
          <Field label="Poids (kg)"><input className="m-input input" type="number" value={poids} onChange={(e) => setPoids(e.target.value)} /></Field>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-cobalt-50/60 p-4 ring-1 ring-cobalt/10">
        <div><div className="text-xs text-slate-500">Droits & taxes estimés (DD 10 % + TVA 16 % + redevances)</div><div className="text-lg font-bold text-ink">{money(droits)}</div></div>
        <div><div className="text-xs text-slate-500">Honoraires BIM TRANS proposés</div><div className="text-lg font-bold text-cobalt">{money(honoraires)}</div></div>
      </div>
    </Modal>
  );
}
