import { CheckCircle2, Circle, Flag, MapPin, Plus, Target, TrendingDown, TrendingUp, Minus, Wallet, X, Briefcase } from 'lucide-react';
import { useState } from 'react';
import { MISSIONS, OBJECTIFS } from '../data/mock2';
import type { Mission } from '../data/mock2';
import { useStore } from '../lib/store';
import { useAccess } from '../lib/access';
import { cn, date, money } from '../lib/format';
import { Avatar, Badge, Card, CardHeader, Kpi, PageHeader, Progress, StatusBadge, Tabs } from '../components/ui';

type T = 'missions' | 'planning' | 'objectifs';
const prog = (m: Mission) => Math.round((m.taches.filter((t) => t.fait).length / m.taches.length) * 100);

export default function Missions() {
  const { notify, user } = useStore();
  const all = useAccess().can('missions.all');
  const nom = user?.nom ?? '';
  const [tab, setTab] = useState<T>('missions');
  const [toutes, setMissions] = useState<Mission[]>(MISSIONS);
  const missions = toutes.filter((x) => all || x.responsable === nom || x.equipe.includes(nom));
  const objectifs = OBJECTIFS.filter((o) => all || o.responsable === nom);
  const [filtre, setFiltre] = useState<'Toutes' | Mission['type']>('Toutes');
  const [sel, setSel] = useState<string | null>(null);

  const list = missions.filter((m) => filtre === 'Toutes' || m.type === filtre);
  const m = missions.find((x) => x.id === sel) ?? null;
  const actives = missions.filter((x) => x.statut === 'En cours' || x.statut === 'En retard');

  const toggle = (id: string, i: number) => {
    setMissions((ms) => ms.map((x) => {
      if (x.id !== id) return x;
      const taches = x.taches.map((t, j) => j === i ? { ...t, fait: !t.fait } : t);
      const done = taches.every((t) => t.fait);
      return { ...x, taches, statut: done ? 'Terminée' : x.statut === 'Terminée' ? 'En cours' : x.statut === 'À démarrer' ? 'En cours' : x.statut };
    }));
  };

  // Gantt: sept. 2026 → mars 2027
  const start = new Date('2026-09-01').getTime();
  const end = new Date('2027-04-01').getTime();
  const pos = (d: string) => ((new Date(d).getTime() - start) / (end - start)) * 100;
  const mois = ['Sept.', 'Oct.', 'Nov.', 'Déc.', 'Janv.', 'Févr.', 'Mars'];

  return (
    <div>
      <PageHeader
        eyebrow="Missions et progression"
        title={all ? 'Missions, projets et objectifs' : 'Mes missions et mes objectifs'}
        subtitle="Missions terrain avec frais, projets internes et missions chez le client : tâches, budget, équipe et avancement, puis les objectifs de chaque département."
        actions={all && <button className="btn-primary" onClick={() => notify('Formulaire de mission ouvert', 'info')}><Plus size={16} /> Créer une mission</button>}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <Kpi label="Missions actives" value={String(actives.length)} hint={`${missions.filter((x) => x.statut === 'À démarrer').length} à démarrer cette semaine`} icon={<Briefcase size={20} />} />
        <Kpi label="En retard" value={String(missions.filter((x) => x.statut === 'En retard').length)} hint={missions.some((x) => x.id === 'MS-26-033' && x.statut === 'En retard') ? 'Rapport d’audit Kasumbalesa attendu' : 'Aucune mission en retard'} icon={<Flag size={20} />} tone="red" />
        <Kpi label="Budget engagé" value={money(missions.reduce((a, x) => a + x.depense, 0), 'USD', true)} hint={`sur ${money(missions.reduce((a, x) => a + x.budget, 0), 'USD', true)} prévus`} icon={<Wallet size={20} />} tone="amber" />
        <Kpi label="Objectifs 2026 atteints" value={`${objectifs.filter((o) => o.actuel >= 90).length} / ${objectifs.length}`} hint={all ? 'Suivi mensuel en comité de direction' : 'Objectifs dont vous êtes responsable'} icon={<Target size={20} />} tone="green" />
      </div>

      <Tabs<T> value={tab} onChange={setTab} tabs={[
        { id: 'missions', label: all ? 'Missions' : 'Mes missions', count: missions.length },
        { id: 'planning', label: 'Planning' },
        { id: 'objectifs', label: all ? 'Objectifs' : 'Mes objectifs', count: objectifs.length },
      ]} />

      {tab === 'missions' && (
        <>
          <div className="flex flex-wrap gap-2 mb-4">
            {(['Toutes', 'Mission terrain', 'Projet interne', 'Mission client'] as const).map((f) => (
              <button key={f} onClick={() => setFiltre(f)} className={cn('rounded-full px-3.5 py-1.5 text-sm font-medium border', filtre === f ? 'bg-ink text-white border-ink' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400')} style={{ transition: 'background-color 150ms var(--ease), border-color 150ms var(--ease), color 150ms var(--ease)' }}>{f}</button>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-5">
            {list.map((x) => {
              const p = prog(x);
              const over = x.depense > x.budget;
              return (
                <button key={x.id} onClick={() => setSel(x.id)} className="card p-5 text-left">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-slate-400">{x.id}</span>
                    <div className="flex gap-1.5">{x.priorite === 'Haute' && <Badge tone="red">Priorité haute</Badge>}<StatusBadge status={x.statut} /></div>
                  </div>
                  <div className="mt-2 text-[15px] font-bold leading-snug">{x.titre}</div>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500"><MapPin size={12} /> {x.destination ?? `Hub ${x.hub}`} · {x.type}</div>
                  <div className="mt-4">
                    <div className="flex justify-between text-xs mb-1.5"><span className="text-slate-500">{x.taches.filter((t) => t.fait).length} sur {x.taches.length} tâches faites</span><span className="font-bold">{p} %</span></div>
                    <Progress value={p} tone={x.statut === 'En retard' ? 'red' : p === 100 ? 'green' : 'blue'} />
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex -space-x-2">{x.equipe.map((n) => <span key={n} className="ring-2 ring-white rounded-full"><Avatar name={n} size={26} /></span>)}</div>
                    <div className="text-right text-xs"><div className={cn('font-semibold', over && 'text-red-600')}>{money(x.depense)} / {money(x.budget)}</div><div className="text-slate-400">{date(x.debut)} → {date(x.fin)}</div></div>
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}

      {tab === 'planning' && (
        <Card className="overflow-hidden">
          <CardHeader title="Planning des missions et projets" subtitle="Septembre 2026 à mars 2027 ; le trait orange marque aujourd’hui" />
          <div className="overflow-x-auto px-5 pb-5">
            <div className="min-w-[880px]">
              <div className="grid grid-cols-[260px_1fr] border-b border-slate-200 pb-2 text-xs font-semibold text-slate-500">
                <span>Mission</span>
                <div className="grid grid-cols-7">{mois.map((x) => <span key={x}>{x}</span>)}</div>
              </div>
              {missions.map((x) => (
                <div key={x.id} className="grid grid-cols-[260px_1fr] items-center border-b border-slate-50 py-3">
                  <button className="text-left pr-4" onClick={() => setSel(x.id)}><div className="text-sm font-semibold truncate">{x.titre}</div><div className="text-[11px] text-slate-400">{x.responsable}</div></button>
                  <div className="relative h-7">
                    <div className="absolute inset-y-0 grid w-full grid-cols-7">{mois.map((k) => <span key={k} className="border-l border-slate-100" />)}</div>
                    <div className="absolute top-0 bottom-0 w-0.5 bg-terracotta" style={{ left: `${pos('2026-12-07')}%` }} />
                    <div className={cn('absolute top-1 h-5 rounded-md overflow-hidden', x.statut === 'En retard' ? 'bg-red-100' : x.statut === 'Terminée' ? 'bg-emerald-100' : 'bg-cobalt-100')}
                      style={{ left: `${Math.max(0, pos(x.debut))}%`, width: `${Math.max(1.2, pos(x.fin) - Math.max(0, pos(x.debut)))}%` }}>
                      <div className={cn('h-full', x.statut === 'En retard' ? 'bg-red-500' : x.statut === 'Terminée' ? 'bg-emerald-500' : 'bg-cobalt')} style={{ width: `${prog(x)}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}

      {tab === 'objectifs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {objectifs.map((o) => (
            <Card key={o.titre} className="p-5">
              <div className="flex items-center justify-between"><Badge tone="slate">{o.departement}</Badge>
                <span className={cn('flex items-center gap-1 text-xs font-semibold', o.tendance === 'up' ? 'text-emerald-600' : o.tendance === 'down' ? 'text-red-600' : 'text-slate-500')}>
                  {o.tendance === 'up' ? <TrendingUp size={14} /> : o.tendance === 'down' ? <TrendingDown size={14} /> : <Minus size={14} />}
                  {o.tendance === 'up' ? 'en progrès' : o.tendance === 'down' ? 'en recul' : 'stable'}
                </span>
              </div>
              <div className="mt-3 font-semibold leading-snug">{o.titre}</div>
              <div className="mt-4 flex items-end justify-between"><span className="font-display text-4xl font-bold">{o.actuel} %</span><span className="text-xs text-slate-500 mb-1">cible {o.cible}</span></div>
              <Progress className="mt-2" value={o.actuel} tone={o.actuel >= 90 ? 'green' : o.actuel >= 65 ? 'blue' : 'amber'} />
              <div className="mt-3 flex items-center gap-2 text-xs text-slate-500"><Avatar name={o.responsable} size={20} /> {o.responsable}</div>
            </Card>
          ))}
        </div>
      )}

      {m && (
        <div className="fixed inset-0 z-50 flex justify-end bg-ink/30" onClick={() => setSel(null)}>
          <div className="h-full w-full max-w-lg overflow-y-auto bg-white shadow-pop animate-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between border-b border-slate-100 p-6">
              <div>
                <div className="flex items-center gap-2"><span className="font-mono text-xs text-slate-400">{m.id}</span><StatusBadge status={m.statut} /></div>
                <div className="mt-1 text-lg font-bold leading-snug">{m.titre}</div>
                <div className="text-sm text-slate-500">{m.type} · {m.destination ?? `Hub ${m.hub}`}</div>
              </div>
              <button onClick={() => setSel(null)} aria-label="Fermer" className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <div className="flex justify-between text-sm mb-1.5"><span className="font-semibold">Avancement</span><span className="font-bold">{prog(m)} %</span></div>
                <Progress value={prog(m)} tone={prog(m) === 100 ? 'green' : 'blue'} />
              </div>
              <div>
                <div className="text-sm font-semibold mb-2">Tâches — cliquez pour cocher</div>
                <div className="space-y-1.5">
                  {m.taches.map((t, i) => (
                    <button key={t.titre} onClick={() => toggle(m.id, i)} className={cn('flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left text-sm', t.fait ? 'border-emerald-200 bg-emerald-50/50' : 'border-slate-200 hover:border-slate-300')} style={{ transition: 'background-color 120ms var(--ease), border-color 120ms var(--ease)' }}>
                      {t.fait ? <CheckCircle2 size={18} className="text-emerald-600" /> : <Circle size={18} className="text-slate-300" />}
                      <span className={t.fait ? 'text-slate-500 line-through' : 'font-medium'}>{t.titre}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-slate-50 p-3"><div className="text-xs text-slate-500">Budget</div><div className="font-bold">{money(m.budget)}</div></div>
                <div className={cn('rounded-lg p-3', m.depense > m.budget ? 'bg-red-50' : 'bg-slate-50')}><div className="text-xs text-slate-500">Dépensé</div><div className={cn('font-bold', m.depense > m.budget && 'text-red-600')}>{money(m.depense)}</div></div>
                {m.perDiem && <div className="rounded-lg bg-slate-50 p-3"><div className="text-xs text-slate-500">Frais de mission</div><div className="font-bold">{money(m.perDiem)} / jour / personne</div></div>}
                <div className="rounded-lg bg-slate-50 p-3"><div className="text-xs text-slate-500">Dates</div><div className="font-bold text-sm">{date(m.debut)} → {date(m.fin)}</div></div>
              </div>
              <div>
                <div className="text-sm font-semibold mb-2">Équipe</div>
                <div className="space-y-2">{m.equipe.map((n) => <div key={n} className="flex items-center gap-2.5 text-sm"><Avatar name={n} size={28} />{n}{n === m.responsable && <Badge tone="blue">Responsable</Badge>}</div>)}</div>
              </div>
              <div className="flex gap-2">
                <button className="btn-ghost flex-1" onClick={() => notify('Ordre de mission généré en PDF et envoyé au parapheur', 'info')}>Générer l’ordre de mission</button>
                <button className="btn-primary flex-1" onClick={() => notify('Rapport de mission demandé au responsable', 'info')}>Demander le rapport</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
