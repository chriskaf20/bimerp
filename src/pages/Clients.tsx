import { Building2, Mail, MapPin, Phone, Plus, Search, X } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CLIENTS } from '../data/mock';
import type { Client } from '../data/types';
import { useStore } from '../lib/store';
import { cn, date, money } from '../lib/format';
import { Avatar, Badge, Card, PageHeader, Progress, StatusBadge } from '../components/ui';

export default function Clients() {
  const { dossiers, factures, notify } = useStore();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<Client | null>(null);
  const list = CLIENTS.filter((c) => !q || [c.nom, c.secteur, c.ville, c.contact].some((x) => x.toLowerCase().includes(q.toLowerCase())));

  return (
    <div>
      <PageHeader
        eyebrow="Commercial"
        title="Clients"
        subtitle="Fiches clients, conditions de crédit, historique des dossiers et des paiements."
        actions={<button className="btn-primary" onClick={() => notify('Formulaire nouveau client — disponible en production', 'info')}><Plus size={16} /> Nouveau client</button>}
      />
      <div className="relative max-w-md mb-4">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input className="m-input input pl-9" placeholder="Nom, secteur, ville, contact…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {list.map((c) => {
          const nb = dossiers.filter((d) => d.client === c.nom && d.statut !== 'Clôturé').length;
          const pct = (c.encours / c.plafond) * 100;
          return (
            <button key={c.id} onClick={() => setSel(c)} className="card p-5 text-left hover:shadow-pop hover:border-slate-300 transition-all">
              <div className="flex items-start gap-3">
                <Avatar name={c.nom} size={42} />
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-ink truncate">{c.nom}</div>
                  <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5"><MapPin size={11} /> {c.ville} · {c.secteur}</div>
                </div>
                <Badge tone={c.segment === 'Grand compte' ? 'blue' : c.segment === 'PME' ? 'teal' : 'slate'}>{c.segment}</Badge>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div><div className="text-xs text-slate-500">Dossiers actifs</div><div className="font-bold">{nb}</div></div>
                <div><div className="text-xs text-slate-500">Encours</div><div className="font-bold">{money(c.encours)}</div></div>
              </div>
              <div className="mt-3">
                <div className="flex justify-between text-[11px] text-slate-500 mb-1"><span>Plafond de crédit {money(c.plafond, 'USD', true)}</span><span className={cn(pct > 75 && 'text-red-600 font-semibold')}>{Math.round(pct)} %</span></div>
                <Progress value={pct} tone={pct > 75 ? 'red' : pct > 50 ? 'amber' : 'green'} />
              </div>
            </button>
          );
        })}
      </div>

      {sel && (
        <div className="fixed inset-0 z-50 flex justify-end bg-ink/30 backdrop-blur-[1px]" onClick={() => setSel(null)}>
          <div className="h-full w-full max-w-xl overflow-y-auto bg-white shadow-pop animate-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between border-b border-slate-100 p-6">
              <div className="flex items-center gap-3">
                <Avatar name={sel.nom} size={48} />
                <div><div className="text-lg font-bold">{sel.nom}</div><div className="text-xs text-slate-500">{sel.id} · client depuis {date(sel.depuis)}</div></div>
              </div>
              <button onClick={() => setSel(null)} className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2"><Building2 size={15} className="text-slate-400" /> {sel.contact}</div>
                <div className="flex items-center gap-2"><Phone size={15} className="text-slate-400" /> {sel.telephone}</div>
                <div className="flex items-center gap-2 col-span-2"><Mail size={15} className="text-slate-400" /> {sel.email}</div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-lg bg-slate-50 p-3"><div className="text-xs text-slate-500">Plafond</div><div className="font-bold">{money(sel.plafond)}</div></div>
                <div className="rounded-lg bg-slate-50 p-3"><div className="text-xs text-slate-500">Encours</div><div className="font-bold">{money(sel.encours)}</div></div>
                <div className="rounded-lg bg-slate-50 p-3"><div className="text-xs text-slate-500">Délai paiement</div><div className="font-bold">30 jours</div></div>
              </div>
              <div>
                <div className="text-xs font-bold text-slate-400 mb-2">Dossiers</div>
                <div className="space-y-2">
                  {dossiers.filter((d) => d.client === sel.nom).map((d) => (
                    <button key={d.id} onClick={() => navigate(`/dossiers/${d.id}`)} className="w-full flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2.5 text-left hover:bg-slate-50">
                      <div><div className="font-mono text-xs font-semibold text-cobalt">{d.id}</div><div className="text-xs text-slate-500">{d.marchandise}</div></div>
                      <StatusBadge status={d.statut} />
                    </button>
                  ))}
                  {dossiers.filter((d) => d.client === sel.nom).length === 0 && <div className="text-sm text-slate-400">Aucun dossier.</div>}
                </div>
              </div>
              <div>
                <div className="text-xs font-bold text-slate-400 mb-2">Factures</div>
                <div className="space-y-2">
                  {factures.filter((f) => f.client === sel.nom).map((f) => (
                    <div key={f.id} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2.5">
                      <div><div className="font-mono text-xs font-semibold">{f.id}</div><div className="text-xs text-slate-500">échéance {date(f.echeance)}</div></div>
                      <div className="text-right"><div className="text-sm font-bold">{money(f.honoraires + f.debours + f.tva, f.devise)}</div><StatusBadge status={f.statut} /></div>
                    </div>
                  ))}
                  {factures.filter((f) => f.client === sel.nom).length === 0 && <div className="text-sm text-slate-400">Aucune facture.</div>}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
