import { ArrowDownLeft, ArrowUpRight, Banknote, Building, Check, Clock, Landmark, Plus, Smartphone } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { COMPTES } from '../data/mock';
import { useStore } from '../lib/store';
import { cn, date, money, TAUX_CDF } from '../lib/format';
import { Badge, Card, CardHeader, PageHeader } from '../components/ui';

const ICON = { Banque: Landmark, Caisse: Banknote, 'Mobile Money': Smartphone };
const COLORS = ['#0042BD', '#3B6FD8', '#7FA3E8', '#D94E2A', '#F08A6B', '#F4B8A3', '#94A3B8', '#CBD5E1'];

export default function Tresorerie() {
  const { mouvements, validerMouvement, hub, notify } = useStore();
  const comptes = COMPTES.filter((c) => hub === 'Tous' || c.hub === hub);
  const totalUsd = comptes.reduce((a, c) => a + (c.devise === 'USD' ? c.solde : c.solde / TAUX_CDF), 0);
  const pie = comptes.map((c) => ({ name: c.nom, value: Math.round(c.devise === 'USD' ? c.solde : c.solde / TAUX_CDF) }));
  const enAttente = mouvements.filter((m) => !m.valide);

  return (
    <div>
      <PageHeader
        eyebrow="Finance"
        title="Trésorerie & caisses"
        subtitle="Banques, caisses de hub et mobile money en temps réel, en USD et en CDF, avec circuit de validation des dépenses."
        actions={<>
          <button className="btn-ghost" onClick={() => notify('Rapprochement bancaire lancé — 42 opérations rapprochées', 'info')}><Check size={16} /> Rapprochement bancaire</button>
          <button className="btn-primary" onClick={() => notify('Formulaire de mouvement de caisse — disponible en production', 'info')}><Plus size={16} /> Nouveau mouvement</button>
        </>}
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2 p-6 bg-ink text-white border-0 relative overflow-hidden">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cobalt/40 blur-3xl" />
          <div className="relative">
            <div className="text-xs font-bold text-slate-400">Trésorerie disponible consolidée</div>
            <div className="mt-2 font-display text-6xl font-bold">{money(Math.round(totalUsd))}</div>
            <div className="mt-1 text-sm text-slate-400">équivalent USD · {comptes.length} comptes · taux BCC {TAUX_CDF.toLocaleString('fr-FR')} FC</div>
            <div className="mt-6 grid grid-cols-3 gap-4">
              <div className="rounded-xl bg-white/5 p-4 ring-1 ring-white/10"><div className="text-xs text-slate-400">Encaissements (7 j)</div><div className="mt-1 text-xl font-bold text-emerald-400">+{money(132388, 'USD', true)}</div></div>
              <div className="rounded-xl bg-white/5 p-4 ring-1 ring-white/10"><div className="text-xs text-slate-400">Décaissements (7 j)</div><div className="mt-1 text-xl font-bold text-orange-300">−{money(93190, 'USD', true)}</div></div>
              <div className="rounded-xl bg-white/5 p-4 ring-1 ring-white/10"><div className="text-xs text-slate-400">Provisions clients détenues</div><div className="mt-1 text-xl font-bold">{money(184500, 'USD', true)}</div></div>
            </div>
          </div>
        </Card>
        <Card>
          <CardHeader title="Répartition des fonds" />
          <div className="h-[220px]">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={pie} dataKey="value" innerRadius={58} outerRadius={90} paddingAngle={2} stroke="none">
                  {pie.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v: number) => money(v)} contentStyle={{ borderRadius: 10, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {comptes.map((c) => {
          const Icon = ICON[c.type];
          return (
            <Card key={c.id} className="p-4">
              <div className="flex items-center justify-between">
                <div className={cn('h-9 w-9 rounded-lg grid place-items-center', c.type === 'Banque' ? 'bg-cobalt-50 text-cobalt' : c.type === 'Caisse' ? 'bg-terracotta-50 text-terracotta' : 'bg-emerald-50 text-emerald-600')}><Icon size={18} /></div>
                <Badge tone="slate">{c.devise}</Badge>
              </div>
              <div className="mt-3 text-xs text-slate-500">{c.nom}</div>
              <div className="text-xl font-bold mt-0.5">{money(c.solde, c.devise)}</div>
              <div className="mt-1 flex items-center gap-1 text-[11px] text-slate-400"><Building size={11} /> {c.hub}</div>
            </Card>
          );
        })}
      </div>

      <div className="mt-6 grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2 overflow-hidden">
          <CardHeader title="Derniers mouvements" subtitle="Toutes les opérations sont rattachées à un dossier quand c’est possible" />
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr><th className="th">Date</th><th className="th">Libellé</th><th className="th">Compte</th><th className="th">Catégorie</th><th className="th text-right">Montant</th></tr></thead>
              <tbody>
                {mouvements.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/60">
                    <td className="td text-xs whitespace-nowrap">{date(m.date, true)}</td>
                    <td className="td">
                      <div className="flex items-center gap-2.5">
                        <div className={cn('h-7 w-7 rounded-full grid place-items-center shrink-0', m.montant > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500')}>
                          {m.montant > 0 ? <ArrowDownLeft size={14} /> : <ArrowUpRight size={14} />}
                        </div>
                        <div><div className="text-sm font-medium">{m.libelle}</div>{m.dossier && <div className="font-mono text-[11px] text-slate-400">{m.dossier}</div>}</div>
                      </div>
                    </td>
                    <td className="td text-xs text-slate-600">{m.compte}</td>
                    <td className="td"><Badge tone="slate">{m.categorie}</Badge></td>
                    <td className={cn('td text-right font-bold whitespace-nowrap', m.montant > 0 ? 'text-emerald-600' : 'text-ink')}>{m.montant > 0 ? '+' : '−'}{money(Math.abs(m.montant), m.devise)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card>
          <CardHeader title="Dépenses à valider" subtitle="Circuit d’approbation (chef de hub → finance)" action={<Badge tone="amber">{enAttente.length}</Badge>} />
          <div className="px-5 pb-5 space-y-3">
            {enAttente.length === 0 && <div className="rounded-lg bg-emerald-50 p-4 text-sm text-emerald-700 flex items-center gap-2"><Check size={16} /> Toutes les dépenses sont validées.</div>}
            {enAttente.map((m) => (
              <div key={m.id} className="rounded-lg border border-amber-200 bg-amber-50/40 p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-700"><Clock size={12} /> En attente de validation</div>
                <div className="mt-1 text-sm font-semibold">{m.libelle}</div>
                <div className="text-xs text-slate-500">{m.compte} · {m.dossier}</div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-lg font-bold">{money(Math.abs(m.montant), m.devise)}</span>
                  <div className="flex gap-1.5">
                    <button className="btn-ghost text-xs py-1.5" onClick={() => notify('Dépense rejetée — demandeur notifié', 'danger')}>Rejeter</button>
                    <button className="btn-primary text-xs py-1.5" onClick={() => validerMouvement(m.id)}>Valider</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
