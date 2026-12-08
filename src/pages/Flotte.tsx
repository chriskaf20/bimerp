import { AlertTriangle, Clock, Fuel, Gauge, MapPin, Phone, Plus, Route, Satellite, Send, Truck, Wrench } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CAMIONS, VOYAGES } from '../data/mock';
import { useStore } from '../lib/store';
import { cn, date, daysFromToday, money, num } from '../lib/format';
import { Badge, Card, CardHeader, Kpi, PageHeader, Progress, StatusBadge, Tabs } from '../components/ui';
import { CorridorMap, VUES, vuePour, type Vue } from '../components/CorridorMap';
import { FRONTIERES, suivre } from '../lib/corridors';

type T = 'carte' | 'voyages' | 'parc' | 'conformite';

export default function Flotte() {
  const { hub, notify } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState<T>('carte');
  const camions = CAMIONS.filter((c) => hub === 'Tous' || c.hub === hub);

  const echeances = camions.flatMap((c) => ([
    ['Assurance', c.assurance], ['Carte jaune COMESA', c.carteJaune], ['Contrôle technique', c.controleTechnique],
  ] as const).filter(([, d]) => d !== '—').map(([doc, d]) => ({ camion: c.plaque, modele: c.modele, doc, d, j: daysFromToday(d) })))
    .sort((a, b) => a.j - b.j);
  const urgent = echeances.filter((e) => e.j <= 30);

  return (
    <div>
      <PageHeader
        eyebrow="Transport routier"
        title="Flotte & voyages"
        subtitle="Camions, chauffeurs, ordres de mission et suivi des corridors Sud (Durban / Dar) et Ouest (Matadi)."
        actions={<button className="btn-primary" onClick={() => notify('Ordre de mission créé et envoyé au chauffeur', 'info')}><Plus size={16} /> Nouvel ordre de mission</button>}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <Kpi label="Camions en voyage" value={`${camions.filter((c) => c.statut === 'En voyage').length}`} hint={`sur ${camions.length} unités`} icon={<Truck size={20} />} />
        <Kpi label="Taux d’utilisation" value="78 %" hint="Objectif 80 %" icon={<Gauge size={20} />} tone="green" trend={{ v: '4 pts', up: true }} />
        <Kpi label="Consommation moyenne" value="38,5 L" hint="aux 100 km" icon={<Fuel size={20} />} tone="amber" />
        <Kpi label="Échéances < 30 jours" value={String(urgent.length)} hint="Assurances, CT, cartes jaunes" icon={<AlertTriangle size={20} />} tone="red" />
      </div>

      <Tabs<T> value={tab} onChange={setTab} tabs={[
        { id: 'carte', label: 'Carte en direct' },
        { id: 'voyages', label: 'Voyages en cours', count: VOYAGES.length },
        { id: 'parc', label: 'Parc de camions', count: camions.length },
        { id: 'conformite', label: 'Conformité & maintenance', count: urgent.length },
      ]} />

      {tab === 'carte' && <CarteDirect />}

      {tab === 'voyages' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {VOYAGES.map((v) => (
            <Card key={v.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2"><span className="font-mono text-xs font-semibold text-slate-500">{v.id}</span><StatusBadge status={v.statut} /></div>
                  <div className="mt-1.5 flex items-center gap-2 text-lg font-bold"><Route size={18} className="text-terracotta" /> {v.origine} → {v.destination}</div>
                  <div className="text-xs text-slate-500 mt-0.5">Camion {v.camion} · {v.chauffeur} · {v.conteneur}</div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-cobalt">{v.progression}%</div>
                  <div className="text-[11px] text-slate-400">ETA {date(v.etaArrivee)}</div>
                </div>
              </div>
              <div className="mt-4 flex items-center rounded-lg bg-slate-50 px-3 py-2 text-xs"><MapPin size={14} className="text-terracotta mr-1.5" /> Position actuelle : <b className="ml-1">{v.position}</b></div>
              <div className="mt-5 flex items-start">
                {v.checkpoints.map((c, i) => (
                  <div key={c.lieu} className="flex-1 flex items-start">
                    <div className="flex flex-col items-center min-w-[54px]">
                      <div className={cn('h-3.5 w-3.5 rounded-full ring-4', c.done ? 'bg-cobalt ring-cobalt-100' : 'bg-white border-2 border-slate-300 ring-transparent')} />
                      <div className={cn('mt-1.5 text-[10.5px] text-center leading-tight', c.done ? 'font-semibold text-slate-700' : 'text-slate-400')}>{c.lieu}</div>
                      {c.date && <div className="text-[10px] text-slate-400">{new Date(c.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })}</div>}
                    </div>
                    {i < v.checkpoints.length - 1 && <div className={cn('flex-1 h-0.5 mt-[6px]', v.checkpoints[i + 1].done ? 'bg-cobalt' : 'bg-slate-200 border-dashed')} />}
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <span className="text-slate-500">Frais de route engagés : <b className="text-ink">{money(v.fraisRoute)}</b></span>
                <button className="font-semibold text-cobalt m-link" onClick={() => navigate(`/dossiers/${v.dossier}`)}>Dossier {v.dossier} →</button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'parc' && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr><th className="th">Camion</th><th className="th">Type</th><th className="th">Statut</th><th className="th">Chauffeur</th><th className="th">Hub</th><th className="th">Kilométrage</th><th className="th">Prochaine révision</th><th className="th text-right">Conso. L/100</th></tr></thead>
              <tbody>
                {camions.map((c) => {
                  const reste = c.prochaineRevision - c.km;
                  return (
                    <tr key={c.plaque} className="hover:bg-slate-50/60">
                      <td className="td">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-lg bg-cobalt-50 text-cobalt grid place-items-center"><Truck size={18} /></div>
                          <div><div className="font-mono text-sm font-bold">{c.plaque}</div><div className="text-xs text-slate-500">{c.modele}</div></div>
                        </div>
                      </td>
                      <td className="td text-sm">{c.type}</td>
                      <td className="td"><StatusBadge status={c.statut} /></td>
                      <td className="td text-sm">{c.chauffeur}</td>
                      <td className="td text-sm">{c.hub}</td>
                      <td className="td text-sm font-medium">{num(c.km)} km</td>
                      <td className="td w-48">
                        <div className={cn('text-xs mb-1', reste < 0 ? 'text-red-600 font-semibold' : reste < 3000 ? 'text-amber-600 font-semibold' : 'text-slate-500')}>
                          {reste < 0 ? `Dépassée de ${num(-reste)} km` : `dans ${num(reste)} km`}
                        </div>
                        <Progress value={100 - Math.max(0, reste) / 150} tone={reste < 0 ? 'red' : reste < 3000 ? 'amber' : 'green'} />
                      </td>
                      <td className="td text-right font-semibold">{c.consommation.toLocaleString('fr-FR')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'conformite' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Card className="xl:col-span-2 overflow-hidden">
            <CardHeader title="Échéances documentaires" subtitle="Alertes automatiques 30 jours avant expiration" />
            <table className="w-full">
              <thead><tr><th className="th">Camion</th><th className="th">Document</th><th className="th">Expiration</th><th className="th">Délai</th></tr></thead>
              <tbody>
                {echeances.slice(0, 14).map((e) => (
                  <tr key={e.camion + e.doc}>
                    <td className="td"><span className="font-mono text-sm font-semibold">{e.camion}</span> <span className="text-xs text-slate-400 ml-1">{e.modele}</span></td>
                    <td className="td text-sm">{e.doc}</td>
                    <td className="td text-sm">{date(e.d)}</td>
                    <td className="td"><Badge tone={e.j <= 7 ? 'red' : e.j <= 30 ? 'amber' : 'green'}>{e.j <= 0 ? 'Expiré' : `${e.j} jours`}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Card>
            <CardHeader title="Atelier — en maintenance" subtitle="Ordres de travail ouverts" />
            <div className="px-5 pb-5 space-y-3">
              {[
                { p: '7712 BK 01', t: 'Révision 400 000 km + embrayage', c: 3850, av: 60 },
                { p: '4461 AC 22', t: 'Remplacement 6 pneus + parallélisme', c: 2940, av: 30 },
              ].map((w) => (
                <div key={w.p} className="rounded-lg border border-slate-200 p-3.5">
                  <div className="flex items-center gap-2 text-sm font-semibold"><Wrench size={15} className="text-amber-600" /> {w.p}</div>
                  <div className="text-xs text-slate-500 mt-1">{w.t}</div>
                  <div className="flex justify-between text-xs mt-3 mb-1"><span>Avancement</span><span className="font-semibold">{w.av}%</span></div>
                  <Progress value={w.av} tone="amber" />
                  <div className="text-xs text-slate-500 mt-2">Coût estimé : <b className="text-ink">{money(w.c)}</b></div>
                </div>
              ))}
              <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">Coût de maintenance moyen : <b className="text-ink">0,21 $/km</b> sur les 12 derniers mois.</div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

const PING = [6, 6, 14, 3, 9, 2]; // minutes depuis la dernière position GPS

function CarteDirect() {
  const { notify } = useStore();
  const navigate = useNavigate();
  const suivis = useMemo(() => VOYAGES.map(suivre), []);
  const [sel, setSelId] = useState(suivis[0].v.id);
  const [vue, setVue] = useState<Vue>('ensemble');
  const setSel = (id: string) => { setSelId(id); const x = suivis.find((y) => y.v.id === id)!; setVue(vuePour(x.pos[0], x.pos[1])); };
  const s = suivis.find((x) => x.v.id === sel)!;
  const i = suivis.indexOf(s);
  const jour = (d: Date) => d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
  const retards = suivis.filter((x) => x.retardJours > 0.5).length;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-6">
      <Card className="overflow-hidden self-start xl:sticky xl:top-24">
        <CardHeader title="Corridors Sud, Dar es Salaam et Ouest" subtitle="Position GPS des camions, attente moyenne aux frontières sur 7 jours"
          action={<span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" /> En direct</span>} />
        <div className="px-4 pb-3">
          <div className="mb-3 inline-flex rounded-lg bg-slate-100 p-1">
            {VUES.map((x) => <button key={x.id} onClick={() => setVue(x.id)} className={cn('rounded-md px-3 py-1.5 text-xs font-semibold', vue === x.id ? 'bg-white text-cobalt shadow-sm' : 'text-slate-500 hover:text-slate-800')}>{x.label}</button>)}
          </div>
          <CorridorMap suivis={suivis} selected={sel} onSelect={setSel} vue={vue} className="rounded-lg" />
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-1.5 border-t border-slate-100 px-5 py-3 text-[11px] text-slate-500">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-cobalt" /> À l’heure</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-terracotta" /> Retard probable</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-600" /> À la frontière</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rotate-45 border-2 border-slate-500 bg-white" /> Poste frontière · attente moyenne</span>
        </div>
      </Card>

      <div className="space-y-5 min-w-0">
        <Card className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2"><span className="font-mono text-xs font-semibold text-slate-500">{s.v.id}</span><StatusBadge status={s.v.statut} /></div>
              <div className="mt-1.5 flex items-center gap-2 text-lg font-bold"><Route size={18} className="text-terracotta shrink-0" /> <span className="truncate">{s.v.origine} → {s.v.destination}</span></div>
              <div className="text-xs text-slate-500 mt-0.5">Camion <b className="text-ink">{s.v.camion}</b> · {s.v.chauffeur} · {s.v.conteneur}</div>
            </div>
            <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] text-slate-400"><Satellite size={13} /> il y a {PING[i] ?? 5} min</span>
          </div>
          <div className="mt-4 flex items-center rounded-lg bg-slate-50 px-3 py-2 text-xs"><MapPin size={14} className="text-terracotta mr-1.5 shrink-0" /> Position : <b className="ml-1">{s.v.position}</b></div>

          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="rounded-lg border border-slate-200 p-3"><div className="text-[11px] text-slate-500">Distance restante</div><div className="mt-1 text-xl font-bold">{num(s.kmRestants)} km</div></div>
            <div className="rounded-lg border border-slate-200 p-3"><div className="text-[11px] text-slate-500">Frontières à passer</div><div className="mt-1 text-xl font-bold">{s.frontieresRestantes.length}</div><div className="text-[11px] text-slate-400 truncate">{s.frontieresRestantes.join(', ') || 'aucune'}</div></div>
            <div className="rounded-lg border border-slate-200 p-3"><div className="text-[11px] text-slate-500">Temps restant</div><div className="mt-1 text-xl font-bold">{s.joursRestants < 1 ? `${Math.max(1, Math.round(s.joursRestants * 24))} h` : `${s.joursRestants.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} j`}</div></div>
          </div>

          <div className={cn('mt-4 rounded-lg p-3.5 text-sm', s.retardJours > 0.5 ? 'bg-terracotta-50' : 'bg-emerald-50')}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold text-slate-500">Arrivée promise au client</div>
                <div className="font-bold">{jour(new Date(s.v.etaArrivee))}</div>
              </div>
              <div className="text-right">
                <div className="text-[11px] font-semibold text-slate-500">Arrivée recalculée</div>
                <div className={cn('font-bold', s.retardJours > 0.5 ? 'text-terracotta' : 'text-emerald-700')}>{jour(s.etaCalculee)}</div>
              </div>
            </div>
            <div className="mt-2 text-xs text-slate-600">
              {s.retardJours > 0.5
                ? <>Retard probable de <b>{Math.ceil(s.retardJours)} jour{Math.ceil(s.retardJours) > 1 ? 's' : ''}</b>, surtout à cause de l’attente {s.frontieresRestantes.includes('Kasumbalesa') ? 'à Kasumbalesa' : 'aux frontières'}.</>
                : <>Le camion tient le délai promis.</>}
              <span className="block text-[11px] text-slate-400 mt-0.5">Calcul : distance par la route à {num(420)} km par jour, plus l’attente moyenne de chaque frontière restante.</span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {s.retardJours > 0.5 && <button className="btn-accent text-xs" onClick={() => notify(`Client prévenu du nouveau délai (${jour(s.etaCalculee)}) par WhatsApp et e-mail`)}><Send size={14} /> Prévenir le client du retard</button>}
            <button className="btn-ghost text-xs" onClick={() => notify(`Appel vers ${s.v.chauffeur}…`, 'info')}><Phone size={14} /> Appeler le chauffeur</button>
            <button className="btn-ghost text-xs" onClick={() => navigate(`/dossiers/${s.v.dossier}`)}>Dossier {s.v.dossier} →</button>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader title="Camions sur la route" subtitle={`${suivis.length} voyages · ${retards} retard${retards > 1 ? 's' : ''} probable${retards > 1 ? 's' : ''}`} />
          <div>
            {suivis.map((x) => (
              <button key={x.v.id} onClick={() => setSel(x.v.id)} className={cn('flex w-full items-center gap-3 border-t border-slate-100 px-5 py-2.5 text-left hover:bg-slate-50', x.v.id === sel && 'bg-cobalt-50/60')}>
                <span className={cn('h-2.5 w-2.5 rounded-full shrink-0', x.aLaFrontiere ? 'bg-amber-600' : x.retardJours > 0.5 ? 'bg-terracotta' : 'bg-cobalt')} />
                <span className="font-mono text-xs font-bold w-[78px] shrink-0">{x.v.camion}</span>
                <span className="min-w-0 flex-1 truncate text-sm">{x.v.origine} → {x.v.destination}</span>
                <span className="text-xs text-slate-500 whitespace-nowrap">{num(x.kmRestants)} km</span>
                {x.retardJours > 0.5 ? <Badge tone="orange">+{Math.ceil(x.retardJours)} j</Badge> : <Badge tone="green">à l’heure</Badge>}
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2 text-sm font-bold"><Clock size={16} className="text-cobalt" /> Attente aux frontières · moyenne 7 jours</div>
          <div className="mt-4 space-y-3">
            {FRONTIERES.map((f) => (
              <div key={f.nom}>
                <div className="flex items-baseline justify-between text-sm"><span><b>{f.nom}</b> <span className="text-xs text-slate-400">{f.pays}</span></span>
                  <span className={cn('font-bold', f.attente >= 2 && 'text-terracotta')}>{f.attente.toLocaleString('fr-FR')} j <span className={cn('text-[11px] font-semibold', f.tendance > 0 ? 'text-red-600' : f.tendance < 0 ? 'text-emerald-600' : 'text-slate-400')}>{f.tendance > 0 ? '▲' : f.tendance < 0 ? '▼' : '='} {Math.abs(f.tendance).toLocaleString('fr-FR')}</span></span></div>
                <Progress className="mt-1.5" value={(f.attente / 3) * 100} tone={f.attente >= 2 ? 'orange' : f.attente >= 1 ? 'amber' : 'green'} />
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-slate-400">Relevés horodatés par les chauffeurs à l’arrivée et à la sortie de chaque poste.</p>
        </Card>
      </div>
    </div>
  );
}
