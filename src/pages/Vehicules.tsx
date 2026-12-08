import { Car, Check, Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { VEHICULES } from '../data/mock';
import { ETAPES_IMMAT } from '../data/types';
import { useStore } from '../lib/store';
import { cn, money } from '../lib/format';
import { Badge, Card, PageHeader } from '../components/ui';

export default function Vehicules() {
  const { hub, notify } = useStore();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('Toutes');
  const [stage, setStage] = useState<number | null>(null);

  const base = VEHICULES.filter((v) => hub === 'Tous' || v.hub === hub);
  const list = base.filter((v) =>
    (cat === 'Toutes' || v.categorie === cat) &&
    (stage === null || v.etape === stage) &&
    (!q || [v.vin, v.marque, v.modele, v.client, v.plaque ?? ''].some((x) => x.toLowerCase().includes(q.toLowerCase()))));

  return (
    <div>
      <PageHeader
        eyebrow="Assistance administrative"
        title="Véhicules & immatriculation"
        subtitle="Dédouanement de véhicules et d’engins lourds, puis immatriculation clé en main (DGI) jusqu’à la remise au client."
        actions={<button className="btn-primary" onClick={() => notify('Formulaire d’enregistrement véhicule — disponible en production', 'info')}><Plus size={16} /> Enregistrer un véhicule</button>}
      />

      {/* Pipeline */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3 mb-6">
        {ETAPES_IMMAT.map((e, i) => {
          const n = base.filter((v) => v.etape === i).length;
          return (
            <button key={e} onClick={() => setStage(stage === i ? null : i)}
              className={cn('card p-4 text-left transition-all', stage === i ? 'ring-2 ring-cobalt border-cobalt' : 'hover:border-slate-300')}>
              <div className="flex items-center justify-between">
                <span className={cn('h-6 w-6 rounded-full grid place-items-center text-[11px] font-bold', i === 6 ? 'bg-emerald-500 text-white' : 'bg-cobalt-50 text-cobalt')}>{i === 6 ? <Check size={13} /> : i + 1}</span>
                <span className="text-2xl font-bold">{n}</span>
              </div>
              <div className="mt-2 text-xs font-semibold text-slate-600">{e}</div>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="m-input input pl-9" placeholder="VIN, marque, client, plaque…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="m-input input w-auto" value={cat} onChange={(e) => setCat(e.target.value)}>
          {['Toutes', 'Véhicule léger', 'Camion', 'Engin lourd', 'Bus'].map((c) => <option key={c}>{c}</option>)}
        </select>
        {stage !== null && <button className="btn-ghost" onClick={() => setStage(null)}>Filtre : {ETAPES_IMMAT[stage]} ✕</button>}
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr><th className="th">Véhicule</th><th className="th">VIN / châssis</th><th className="th">Catégorie</th><th className="th">Client</th><th className="th">Dossier</th><th className="th">Parcours d’immatriculation</th><th className="th">Plaque</th><th className="th text-right">Valeur</th></tr></thead>
            <tbody>
              {list.map((v) => (
                <tr key={v.vin} className="hover:bg-slate-50/60">
                  <td className="td">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-slate-100 grid place-items-center text-slate-500"><Car size={18} /></div>
                      <div><div className="font-semibold">{v.marque} {v.modele}</div><div className="text-xs text-slate-500">{v.annee} · {v.hub}</div></div>
                    </div>
                  </td>
                  <td className="td font-mono text-xs">{v.vin}</td>
                  <td className="td"><Badge tone={v.categorie === 'Engin lourd' ? 'orange' : v.categorie === 'Camion' ? 'teal' : 'blue'}>{v.categorie}</Badge></td>
                  <td className="td text-sm">{v.client}</td>
                  <td className="td"><button onClick={() => navigate(`/dossiers/${v.dossier}`)} className="font-mono text-xs font-semibold text-cobalt m-link">{v.dossier}</button></td>
                  <td className="td">
                    <div className="flex items-center gap-1">
                      {ETAPES_IMMAT.map((e, i) => (
                        <div key={e} title={e} className={cn('h-2 w-6 rounded-full', i <= v.etape ? (v.etape === 6 ? 'bg-emerald-500' : 'bg-cobalt') : 'bg-slate-200')} />
                      ))}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">{ETAPES_IMMAT[v.etape]}</div>
                  </td>
                  <td className="td">{v.plaque ? <span className="font-mono text-xs font-bold rounded border-2 border-ink px-1.5 py-0.5 bg-white">{v.plaque}</span> : <span className="text-slate-400 text-xs">en attente</span>}</td>
                  <td className="td text-right font-semibold">{money(v.valeur)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
