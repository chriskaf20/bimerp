import { AlertTriangle, ArrowDownToLine, Boxes, CalendarClock, Container, Handshake, PackageCheck, Plus, Star, Truck, Warehouse } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CONTENEURS, PLANNING, SOUS_TRAITANTS, STOCK, ZONES } from '../data/mock2';
import type { ConteneurSuivi, Livraison } from '../data/mock2';
import { Surestaries } from '../components/Surestaries';
import { exposition } from '../lib/surestaries';
import { useStore } from '../lib/store';
import { cn, date, daysFromToday, money, num } from '../lib/format';
import { Badge, Card, CardHeader, Kpi, PageHeader, Progress, StatusBadge, Tabs } from '../components/ui';

type T = 'entrepot' | 'conteneurs' | 'planning' | 'sous-traitants';

export default function Logistique() {
  const { notify } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState<T>('entrepot');
  const [planning, setPlanning] = useState<Livraison[]>(PLANNING);
  const [conteneurs, setConteneurs] = useState<ConteneurSuivi[]>(CONTENEURS);

  const actifs = conteneurs.filter((c) => c.statut !== 'Restitué');
  const ex = actifs.map(exposition);
  const engage = ex.reduce((a, e) => a + e.engage, 0);
  const projete = ex.reduce((a, e) => a + e.projete, 0);
  const capa = ZONES.reduce((a, z) => a + z.capacite, 0);
  const occ = ZONES.reduce((a, z) => a + z.occupe, 0);
  const jours = Array.from(new Set(planning.map((p) => p.date)));

  const avancer = (id: string) => {
    setPlanning((ps) => ps.map((p) => p.id !== id ? p : { ...p, statut: p.statut === 'Planifiée' ? 'En cours' : 'Faite' }));
    notify('Statut mis à jour, le client a reçu la notification');
  };

  return (
    <div>
      <PageHeader
        eyebrow="Logistique"
        title="Entrepôts, conteneurs et livraisons"
        subtitle="Stock sous douane par emplacement, franchises des conteneurs, planning des enlèvements et transporteurs partenaires."
        actions={<>
          <button className="btn-ghost" onClick={() => notify('Bon d’entrée en magasin ouvert', 'info')}><ArrowDownToLine size={16} /> Réceptionner une marchandise</button>
          <button className="btn-primary" onClick={() => notify('Enlèvement ajouté au planning', 'info')}><Plus size={16} /> Planifier un enlèvement</button>
        </>}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <Kpi label="Occupation des entrepôts" value={`${Math.round((occ / capa) * 100)} %`} hint={`${num(occ)} emplacements sur ${num(capa)}`} icon={<Warehouse size={20} />} />
        <Kpi label="Conteneurs suivis" value={String(actifs.length)} hint={`${ex.filter((e) => e.depasse > 0).length} hors franchise aujourd’hui`} icon={<Container size={20} />} tone="amber" />
        <Kpi label="Surestaries prévues" value={money(projete)} hint={`dont ${money(engage)} déjà dus aux armateurs`} icon={<AlertTriangle size={20} />} tone="red" />
        <Kpi label="Opérations aujourd’hui" value={String(planning.filter((p) => p.date === '2026-12-07').length)} hint="Enlèvements, livraisons, vides" icon={<CalendarClock size={20} />} tone="green" />
      </div>

      <Tabs<T> value={tab} onChange={setTab} tabs={[
        { id: 'entrepot', label: 'Entrepôts', count: STOCK.length },
        { id: 'conteneurs', label: 'Conteneurs & surestaries', count: actifs.length },
        { id: 'planning', label: 'Planning', count: planning.filter((p) => p.statut !== 'Faite').length },
        { id: 'sous-traitants', label: 'Sous-traitants', count: SOUS_TRAITANTS.length },
      ]} />

      {tab === 'entrepot' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Card className="xl:col-span-2 overflow-hidden">
            <CardHeader title="Marchandises en magasin" subtitle="Chaque lot est rattaché à son dossier de transit" />
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead><tr><th className="th">Lot</th><th className="th">Marchandise</th><th className="th">Emplacement</th><th className="th text-right">Colis</th><th className="th text-right">Poids</th><th className="th">Durée</th><th className="th">État</th></tr></thead>
                <tbody>
                  {STOCK.map((s) => (
                    <tr key={s.id} className="tr-hover" onClick={() => navigate(`/dossiers/${s.dossier}`)}>
                      <td className="td"><div className="font-mono text-xs font-semibold text-cobalt">{s.id}</div><div className="text-[11px] text-slate-400">{s.dossier}</div></td>
                      <td className="td max-w-[240px]"><div className="text-sm font-semibold truncate">{s.designation}</div><div className="text-xs text-slate-500 truncate">{s.client}</div></td>
                      <td className="td text-xs">{s.emplacement}</td>
                      <td className="td text-right text-sm">{num(s.colis)}</td>
                      <td className="td text-right text-sm">{num(s.poids)} kg</td>
                      <td className="td"><Badge tone={s.jours > 14 ? 'red' : s.jours > 7 ? 'amber' : 'slate'}>{s.jours} j</Badge></td>
                      <td className="td"><StatusBadge status={s.etat} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          <Card>
            <CardHeader title="Capacité par zone" subtitle="Emplacements occupés" />
            <div className="px-5 pb-5 space-y-4">
              {ZONES.map((z) => {
                const p = (z.occupe / z.capacite) * 100;
                return (
                  <div key={z.zone}>
                    <div className="flex justify-between text-sm mb-1.5"><span className="font-medium">{z.zone}</span><span className={cn('font-semibold', p > 85 && 'text-red-600')}>{Math.round(p)} %</span></div>
                    <Progress value={p} tone={p > 85 ? 'red' : p > 65 ? 'amber' : 'green'} />
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {tab === 'conteneurs' && <Surestaries conteneurs={conteneurs} onChange={(n, p) => setConteneurs((cs) => cs.map((c) => c.numero === n ? { ...c, ...p } : c))} />}

      {tab === 'planning' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {jours.map((j) => (
            <div key={j}>
              <div className="mb-3 flex items-baseline gap-2"><span className="text-sm font-bold">{new Date(j).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>{j === '2026-12-07' && <Badge tone="orange">Aujourd’hui</Badge>}</div>
              <div className="space-y-3">
                {planning.filter((p) => p.date === j).map((p) => (
                  <Card key={p.id} className={cn('p-4 border-l-4', p.statut === 'Faite' ? 'border-l-emerald-500' : p.statut === 'En cours' ? 'border-l-cobalt' : 'border-l-slate-300')}>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-bold">{p.heure}</span>
                      <StatusBadge status={p.statut} />
                    </div>
                    <div className="mt-1.5 flex items-center gap-2 text-sm font-semibold">
                      {p.type === 'Livraison' ? <PackageCheck size={15} className="text-emerald-600" /> : p.type === 'Enlèvement' ? <Truck size={15} className="text-cobalt" /> : <Boxes size={15} className="text-terracotta" />}
                      {p.type} · {p.client}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">{p.lieu}</div>
                    <div className="text-xs text-slate-500">{p.vehicule} · {p.chauffeur} · <span className="font-mono">{p.dossier}</span></div>
                    {p.statut !== 'Faite' && <button className="btn-ghost w-full mt-3 text-xs py-1.5" onClick={() => avancer(p.id)}>{p.statut === 'Planifiée' ? 'Démarrer' : 'Confirmer la livraison'}</button>}
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'sous-traitants' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {SOUS_TRAITANTS.map((s) => (
            <Card key={s.nom} className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-cobalt-50 text-cobalt grid place-items-center"><Handshake size={19} /></div>
                  <div><div className="font-bold">{s.nom}</div><div className="text-xs text-slate-500">{s.service} · {s.corridor}</div></div>
                </div>
                <span className="flex items-center gap-1 text-sm font-bold"><Star size={14} className="fill-amber-400 text-amber-400" />{s.note.toLocaleString('fr-FR')}</span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
                <div><div className="text-xs text-slate-500">Tarif</div><div className="font-semibold">{s.tarif}</div></div>
                <div><div className="text-xs text-slate-500">Voyages 2026</div><div className="font-semibold">{s.voyages}</div></div>
                <div><div className="text-xs text-slate-500">Camions</div><div className="font-semibold">{s.camions || '—'}</div></div>
              </div>
              <div className="mt-4">
                <div className="flex justify-between text-xs mb-1"><span className="text-slate-500">Livraisons en retard</span><span className={cn('font-semibold', s.retard > 10 && 'text-red-600')}>{s.retard} %</span></div>
                <Progress value={s.retard * 4} tone={s.retard > 10 ? 'red' : s.retard > 5 ? 'amber' : 'green'} />
              </div>
              <div className="mt-4 text-xs text-slate-500">Contrat jusqu’au <b className="text-ink">{date(s.contrat)}</b></div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
