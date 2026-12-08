import { AlertTriangle, ArrowRight, Clock, FolderKanban, Plus, Receipt, Timer, Truck, TrendingUp } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CA_MENSUEL, CAMIONS, VOYAGES } from '../data/mock';
import { ETAPES, HUBS } from '../data/types';
import { useStore } from '../lib/store';
import { useAccess } from '../lib/access';
import { daysFromToday, money } from '../lib/format';
import { Badge, Card, CardHeader, Kpi, PageHeader, Progress, StatusBadge } from '../components/ui';

const tooltipStyle = { borderRadius: 10, border: '1px solid #E2E8F0', boxShadow: '0 8px 24px -8px rgba(16,24,40,.18)', fontSize: 12 };

export default function Dashboard() {
  const { dossiers, factures, hub, user } = useStore();
  const nav = useNavigate();
  const { can, canSee } = useAccess();
  const finance = can('finance');
  const navigate = (to: string) => { if (canSee(to.split('/')[1])) nav(to); };
  const ds = hub === 'Tous' ? dossiers : dossiers.filter((d) => d.hub === hub);
  const actifs = ds.filter((d) => d.statut !== 'Clôturé');
  const alertes = ds.filter((d) => d.statut === 'Alerte' || d.statut === 'Bloqué');
  const creances = factures.filter((f) => f.devise === 'USD' && f.statut !== 'Payée').reduce((a, f) => a + f.honoraires + f.debours + f.tva - f.paye, 0);
  const retard = factures.filter((f) => f.statut === 'En retard').length;
  const enRoute = CAMIONS.filter((c) => c.statut === 'En voyage' && (hub === 'Tous' || c.hub === hub)).length;
  const flotte = CAMIONS.filter((c) => hub === 'Tous' || c.hub === hub).length;

  const parEtape = ETAPES.slice(0, 9).map((e, i) => ({ etape: e.split(' ')[0] + (e.includes('/') ? '' : ''), full: e, n: actifs.filter((d) => d.etape === i).length }));
  const franchises = ds.filter((d) => d.franchiseFin && d.statut !== 'Clôturé').map((d) => ({ ...d, j: daysFromToday(d.franchiseFin!) })).sort((a, b) => a.j - b.j);

  const parHub = HUBS.map((h) => ({ hub: h, n: dossiers.filter((d) => d.hub === h && d.statut !== 'Clôturé').length }));
  const maxHub = Math.max(...parHub.map((h) => h.n), 1);

  return (
    <div>
      <PageHeader
        eyebrow={hub === 'Tous' ? 'Vue consolidée · 5 hubs' : `Hub ${hub}`}
        title="Tableau de bord des opérations"
        subtitle={`Lundi 7 décembre 2026 · dossiers, alertes, camions${finance ? ' et chiffre d’affaires' : ''} des 5 hubs.`}
        actions={<>
          {canSee('cotations') && <Link to="/cotations" className="btn-ghost"><Receipt size={16} /> Nouvelle cotation</Link>}
          {canSee('dossiers') && <Link to="/dossiers?new=1" className="btn-primary"><Plus size={16} /> Nouveau dossier</Link>}
        </>}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Kpi label="Dossiers actifs" value={String(actifs.length)} hint={`${alertes.length} en alerte ou bloqués`} icon={<FolderKanban size={20} />} trend={{ v: '12 %', up: true }} />
        {finance ? <>
          <Kpi label="Honoraires — novembre" value={money(97600, 'USD', true)} hint="Hors débours · +7 % vs octobre" icon={<TrendingUp size={20} />} tone="green" trend={{ v: '7 %', up: true }} />
          <Kpi label="Créances clients (USD)" value={money(creances, 'USD', true)} hint={`${retard} factures en retard`} icon={<Receipt size={20} />} tone="orange" />
        </> : <>
          <Kpi label="Franchises sous 5 jours" value={String(franchises.filter((f) => f.j <= 5).length)} hint="Conteneurs à sortir du port" icon={<Timer size={20} />} tone="red" />
          <Kpi label="Délai moyen de dédouanement" value="9,4 j" hint="Objectif Matadi : 8 jours" icon={<Clock size={20} />} tone="green" trend={{ v: '0,8 j', up: true }} />
        </>}
        <Kpi label="Camions en route" value={`${enRoute} / ${flotte}`} hint="Corridors Sud & Ouest" icon={<Truck size={20} />} tone="amber" />
      </div>

      <div className="mt-6 grid grid-cols-1 xl:grid-cols-3 gap-6">
        {!finance && (
          <Card className="xl:col-span-2 overflow-hidden">
            <CardHeader title="Franchises des conteneurs" subtitle="Date limite avant surestaries, dossiers actifs" />
            <table className="w-full">
              <thead><tr><th className="th">Dossier</th><th className="th">Client</th><th className="th">Hub</th><th className="th">Fin de franchise</th></tr></thead>
              <tbody>
                {franchises.slice(0, 6).map((d) => (
                  <tr key={d.id} className="tr-hover" onClick={() => navigate(`/dossiers/${d.id}`)}>
                    <td className="td font-mono text-xs font-semibold text-cobalt">{d.id}</td>
                    <td className="td text-sm">{d.client}</td>
                    <td className="td text-sm">{d.hub}</td>
                    <td className="td"><Badge tone={d.j <= 2 ? 'red' : d.j <= 5 ? 'amber' : 'slate'}>{d.j < 0 ? `Dépassée de ${-d.j} j` : `Dans ${d.j} j`}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
        {finance && <Card className="xl:col-span-2">
          <CardHeader title="Chiffre d’affaires 2026 (janv. – nov.)" subtitle="Honoraires facturés (USD) — les débours sont refacturés à l’identique" action={<Badge tone="green">+59 % sur 11 mois</Badge>} />
          <div className="h-[280px] px-2 pb-4">
            <ResponsiveContainer>
              <AreaChart data={CA_MENSUEL.slice(0, 11)} margin={{ left: 8, right: 16, top: 8 }}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0042BD" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#0042BD" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF2F6" />
                <XAxis dataKey="mois" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#64748B' }} tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [money(v), 'Honoraires']} />
                <Area type="monotone" dataKey="honoraires" stroke="#0042BD" strokeWidth={2.5} fill="url(#g1)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>}

        <Card>
          <CardHeader title="Alertes prioritaires" subtitle="À traiter aujourd’hui" action={<Badge tone="red">{alertes.length + franchises.filter((f) => f.j <= 10 && !alertes.some((a) => a.id === f.id)).slice(0, 3).length}</Badge>} />
          <div className="px-5 pb-5 space-y-2.5">
            {alertes.map((d) => (
              <button key={d.id} onClick={() => navigate(`/dossiers/${d.id}`)} className="w-full text-left flex gap-3 rounded-lg border border-slate-100 p-3 hover:border-red-200 hover:bg-red-50/40 transition-colors">
                <div className={d.statut === 'Bloqué' ? 'text-red-500' : 'text-amber-500'}><AlertTriangle size={18} /></div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2"><span className="font-mono text-xs font-semibold">{d.id}</span><StatusBadge status={d.statut} /></div>
                  <div className="text-xs text-slate-600 mt-1">{d.alerte}</div>
                </div>
              </button>
            ))}
            {franchises.filter((f) => f.j <= 10 && !alertes.some((a) => a.id === f.id)).slice(0, 3).map((d) => (
              <button key={d.id + 'f'} onClick={() => navigate(`/dossiers/${d.id}`)} className="w-full text-left flex gap-3 rounded-lg border border-slate-100 p-3 hover:bg-slate-50">
                <div className="text-cobalt"><Timer size={18} /></div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between"><span className="font-mono text-xs font-semibold">{d.id}</span>
                    <Badge tone={d.j <= 2 ? 'red' : d.j <= 5 ? 'amber' : 'slate'}>J{d.j >= 0 ? '-' : '+'}{Math.abs(d.j)}</Badge></div>
                  <div className="text-xs text-slate-600 mt-1">Fin de franchise conteneurs · {d.client}</div>
                </div>
              </button>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card>
          <CardHeader title="Pipeline des dossiers" subtitle="Dossiers actifs par étape" />
          <div className="h-[260px] px-2 pb-4">
            <ResponsiveContainer>
              <BarChart data={parEtape} layout="vertical" margin={{ left: 10, right: 20 }}>
                <XAxis type="number" hide allowDecimals={false} />
                <YAxis type="category" dataKey="full" width={150} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [v, 'Dossiers']} cursor={{ fill: '#F1F5F9' }} />
                <Bar dataKey="n" radius={[0, 6, 6, 0]} barSize={14}>
                  {parEtape.map((_, i) => <Cell key={i} fill={i < 3 ? '#94A3B8' : i < 7 ? '#0042BD' : '#D94E2A'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Voyages en cours" subtitle="Suivi des camions sur les corridors" action={canSee('flotte') ? <Link to="/flotte" className="text-xs font-semibold text-cobalt m-link">Tout voir</Link> : undefined} />
          <div className="px-5 pb-5 space-y-4">
            {VOYAGES.slice(0, 4).map((v) => (
              <div key={v.id}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold">{v.origine} <ArrowRight size={12} className="inline mx-0.5 text-slate-400" /> {v.destination}</span>
                  <StatusBadge status={v.statut} />
                </div>
                <div className="text-xs text-slate-500 mt-0.5 mb-2">{v.camion} · {v.chauffeur} · <span className="text-slate-700">{v.position}</span></div>
                <Progress value={v.progression} tone={v.statut === 'Attente frontière' ? 'amber' : 'blue'} />
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Activité par hub" subtitle="Dossiers actifs" />
          <div className="px-5 pb-5 space-y-3.5">
            {parHub.map((h) => (
              <div key={h.hub}>
                <div className="flex justify-between text-sm mb-1.5"><span className="font-medium">{h.hub}</span><span className="font-semibold">{h.n}</span></div>
                <Progress value={(h.n / maxHub) * 100} tone={h.hub === 'Kasumbalesa' ? 'orange' : 'blue'} />
              </div>
            ))}
            <div className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-600 flex gap-2">
              <Clock size={14} className="shrink-0 mt-0.5 text-cobalt" /> Délai moyen de dédouanement : <b className="text-ink">9,4 j</b> (objectif 8 j)
            </div>
          </div>
        </Card>
      </div>

      <Card className="mt-6 overflow-hidden">
        <CardHeader title="Derniers dossiers" subtitle="Mises à jour récentes" action={canSee('dossiers') ? <Link to="/dossiers" className="btn-ghost text-xs py-1.5">Voir tous les dossiers</Link> : undefined} />
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr><th className="th">Dossier</th><th className="th">Client</th><th className="th">Corridor</th><th className="th">Étape</th><th className="th">Statut</th><th className="th text-right">Valeur CAF</th></tr></thead>
            <tbody>
              {ds.slice(0, 7).map((d) => (
                <tr key={d.id} className="tr-hover" onClick={() => navigate(`/dossiers/${d.id}`)}>
                  <td className="td font-mono text-xs font-semibold text-cobalt">{d.id}</td>
                  <td className="td font-medium">{d.client}</td>
                  <td className="td text-slate-500">{d.corridor}</td>
                  <td className="td w-56">
                    <div className="text-xs text-slate-600 mb-1">{ETAPES[d.etape]}</div>
                    <Progress value={((d.etape + 1) / ETAPES.length) * 100} tone={d.statut === 'Clôturé' ? 'green' : 'blue'} />
                  </td>
                  <td className="td"><StatusBadge status={d.statut} /></td>
                  <td className="td text-right font-semibold">{money(d.valeurCAF)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
