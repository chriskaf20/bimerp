import { Download } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CA_MENSUEL, DELAI_CORRIDOR } from '../data/mock';
import { HUBS } from '../data/types';
import { useStore } from '../lib/store';
import { money } from '../lib/format';
import { Card, CardHeader, PageHeader, Progress } from '../components/ui';

const tt = { borderRadius: 10, border: '1px solid #E2E8F0', fontSize: 12 };

export default function Rapports() {
  const { dossiers, notify } = useStore();

  const parClient = Object.values(dossiers.reduce<Record<string, { client: string; honoraires: number }>>((a, d) => {
    a[d.client] = a[d.client] ?? { client: d.client, honoraires: 0 };
    a[d.client].honoraires += d.honoraires;
    return a;
  }, {})).sort((a, b) => b.honoraires - a.honoraires).slice(0, 6);
  const maxC = parClient[0]?.honoraires ?? 1;

  const rentaHub = HUBS.map((h) => {
    const hs = dossiers.filter((d) => d.hub === h);
    const ca = hs.reduce((a, d) => a + d.honoraires, 0);
    return { hub: h, ca, marge: Math.round(ca * (0.55 + (h.length % 4) * 0.04)) };
  });

  return (
    <div>
      <PageHeader
        eyebrow="Pilotage"
        title="Rapports & analyses"
        subtitle="Indicateurs de performance pour la direction : délais, rentabilité, clients et hubs."
        actions={<button className="btn-ghost" onClick={() => notify('Rapport mensuel exporté (PDF + Excel)', 'info')}><Download size={16} /> Exporter le rapport mensuel</button>}
      />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Délai moyen de dédouanement par corridor" subtitle="En jours — réalisé vs objectif" />
          <div className="h-[300px] px-2 pb-4">
            <ResponsiveContainer>
              <BarChart data={DELAI_CORRIDOR} margin={{ left: 0, right: 12 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF2F6" />
                <XAxis dataKey="corridor" tickLine={false} axisLine={false} tick={{ fontSize: 10.5, fill: '#64748B' }} interval={0} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip contentStyle={tt} cursor={{ fill: '#F1F5F9' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="jours" name="Réalisé" fill="#0042BD" radius={[5, 5, 0, 0]} barSize={22} />
                <Bar dataKey="objectif" name="Objectif" fill="#D94E2A" radius={[5, 5, 0, 0]} barSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Honoraires vs débours (janv. – nov.)" subtitle="Le volume de débours mesure l’activité, les honoraires mesurent la rentabilité (USD)" />
          <div className="h-[300px] px-2 pb-4">
            <ResponsiveContainer>
              <LineChart data={CA_MENSUEL.slice(0, 11)} margin={{ left: 8, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF2F6" />
                <XAxis dataKey="mois" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis yAxisId="l" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748B' }} tickFormatter={(v) => `${v / 1000}k`} />
                <YAxis yAxisId="r" orientation="right" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748B' }} tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip contentStyle={tt} formatter={(v: number) => money(v)} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Line yAxisId="l" type="monotone" dataKey="honoraires" name="Honoraires" stroke="#0042BD" strokeWidth={2.5} dot={false} />
                <Line yAxisId="r" type="monotone" dataKey="debours" name="Débours" stroke="#D94E2A" strokeWidth={2} strokeDasharray="5 4" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Top clients" subtitle="Honoraires générés sur les dossiers en cours" />
          <div className="px-5 pb-5 space-y-3.5">
            {parClient.map((c, i) => (
              <div key={c.client}>
                <div className="flex justify-between text-sm mb-1.5"><span className="font-medium"><span className="text-slate-400 mr-2">{i + 1}.</span>{c.client}</span><span className="font-bold">{money(c.honoraires)}</span></div>
                <Progress value={(c.honoraires / maxC) * 100} tone={i === 0 ? 'orange' : 'blue'} />
              </div>
            ))}
          </div>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader title="Rentabilité par hub" subtitle="Honoraires et marge estimée (USD)" />
          <table className="w-full">
            <thead><tr><th className="th">Hub</th><th className="th text-right">Honoraires</th><th className="th text-right">Marge</th><th className="th text-right">Taux</th></tr></thead>
            <tbody>
              {rentaHub.map((h) => (
                <tr key={h.hub}>
                  <td className="td font-semibold">{h.hub}</td>
                  <td className="td text-right">{money(h.ca)}</td>
                  <td className="td text-right font-semibold text-emerald-600">{money(h.marge)}</td>
                  <td className="td text-right">{h.ca ? Math.round((h.marge / h.ca) * 100) : 0} %</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="grid grid-cols-3 gap-3 p-5">
            <div className="rounded-lg bg-emerald-50 p-3"><div className="text-xs text-emerald-700">Surestaries évitées (2026)</div><div className="text-lg font-bold text-emerald-700">{money(48200)}</div></div>
            <div className="rounded-lg bg-red-50 p-3"><div className="text-xs text-red-700">Surestaries payées</div><div className="text-lg font-bold text-red-700">{money(6900)}</div></div>
            <div className="rounded-lg bg-cobalt-50 p-3"><div className="text-xs text-cobalt">Dossiers clôturés (2026)</div><div className="text-lg font-bold text-cobalt">412</div></div>
          </div>
        </Card>
      </div>
    </div>
  );
}
