import { AlertCircle, BellRing, CircleDollarSign, Download, Plus, Receipt, Wallet } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Facture } from '../data/types';
import { useStore } from '../lib/store';
import { daysFromToday, date, money, TAUX_CDF } from '../lib/format';
import { Card, CardHeader, Field, Kpi, Modal, PageHeader, StatusBadge, Tabs } from '../components/ui';

type T = 'toutes' | 'impayees' | 'retard' | 'payees';
const total = (f: Facture) => f.honoraires + f.debours + f.tva;
const toUsd = (f: Facture, v: number) => (f.devise === 'CDF' ? v / TAUX_CDF : v);

export default function Facturation() {
  const { factures, encaisser, notify } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState<T>('toutes');
  const [pay, setPay] = useState<Facture | null>(null);
  const [montant, setMontant] = useState('');

  const list = factures.filter((f) =>
    tab === 'toutes' ? true : tab === 'payees' ? f.statut === 'Payée' : tab === 'retard' ? f.statut === 'En retard' : f.statut !== 'Payée');

  const honoraires = factures.reduce((a, f) => a + toUsd(f, f.honoraires), 0);
  const debours = factures.reduce((a, f) => a + toUsd(f, f.debours), 0);
  const reste = factures.reduce((a, f) => a + toUsd(f, total(f) - f.paye), 0);
  const retard = factures.filter((f) => f.statut === 'En retard').reduce((a, f) => a + toUsd(f, total(f) - f.paye), 0);

  const aging = [
    { t: 'Non échu', v: 0 }, { t: '0–30 j', v: 0 }, { t: '31–60 j', v: 0 }, { t: '> 60 j', v: 0 },
  ];
  factures.filter((f) => f.statut !== 'Payée').forEach((f) => {
    const j = -daysFromToday(f.echeance);
    const r = toUsd(f, total(f) - f.paye);
    aging[j <= 0 ? 0 : j <= 30 ? 1 : j <= 60 ? 2 : 3].v += r;
  });

  return (
    <div>
      <PageHeader
        eyebrow="Finance"
        title="Facturation"
        subtitle="Honoraires et débours séparés, multi-devises (USD / CDF), relances automatiques."
        actions={<>
          <button className="btn-ghost" onClick={() => notify('Relances envoyées à 3 clients (e-mail + WhatsApp)', 'info')}><BellRing size={16} /> Relancer les retards</button>
          <button className="btn-primary" onClick={() => notify('Sélectionnez un dossier pour générer la facture', 'info')}><Plus size={16} /> Nouvelle facture</button>
        </>}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <Kpi label="Honoraires facturés" value={money(honoraires, 'USD', true)} hint="Chiffre d’affaires propre" icon={<Receipt size={20} />} />
        <Kpi label="Débours refacturés" value={money(debours, 'USD', true)} hint="Droits & frais payés pour le client" icon={<Wallet size={20} />} tone="amber" />
        <Kpi label="Reste à encaisser" value={money(reste, 'USD', true)} hint="Toutes devises, converti en USD" icon={<CircleDollarSign size={20} />} tone="orange" />
        <Kpi label="Montant en retard" value={money(retard, 'USD', true)} hint={`${factures.filter((f) => f.statut === 'En retard').length} factures échues`} icon={<AlertCircle size={20} />} tone="red" />
      </div>

      <div className="space-y-6">
        <div>
          <Tabs<T> value={tab} onChange={setTab} tabs={[
            { id: 'toutes', label: 'Toutes', count: factures.length },
            { id: 'impayees', label: 'Non soldées', count: factures.filter((f) => f.statut !== 'Payée').length },
            { id: 'retard', label: 'En retard', count: factures.filter((f) => f.statut === 'En retard').length },
            { id: 'payees', label: 'Payées', count: factures.filter((f) => f.statut === 'Payée').length },
          ]} />
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead><tr><th className="th">Facture</th><th className="th">Client</th><th className="th">Échéance</th><th className="th text-right">Honoraires</th><th className="th text-right">Débours</th><th className="th text-right">Total TTC</th><th className="th">Statut</th><th className="th" /></tr></thead>
                <tbody>
                  {list.map((f) => {
                    const j = daysFromToday(f.echeance);
                    return (
                      <tr key={f.id} className="hover:bg-slate-50/60">
                        <td className="td"><div className="font-mono text-xs font-semibold text-cobalt">{f.id}</div>
                          <button onClick={() => navigate(`/dossiers/${f.dossier}`)} className="text-[11px] text-slate-400 hover:text-cobalt">{f.dossier}</button></td>
                        <td className="td text-sm font-medium max-w-[240px] truncate">{f.client}</td>
                        <td className="td text-xs"><div>{date(f.echeance)}</div>{f.statut !== 'Payée' && <div className={j < 0 ? 'text-red-600 font-semibold' : 'text-slate-400'}>{j < 0 ? `${-j} j de retard` : `dans ${j} j`}</div>}</td>
                        <td className="td text-right text-sm">{money(f.honoraires, f.devise)}</td>
                        <td className="td text-right text-sm text-slate-500">{money(f.debours, f.devise)}</td>
                        <td className="td text-right">
                          <div className="font-bold text-sm">{money(total(f), f.devise)}</div>
                          {f.statut === 'Partielle' && <div className="text-[11px] text-amber-600">payé {money(f.paye, f.devise)}</div>}
                        </td>
                        <td className="td"><StatusBadge status={f.statut} /></td>
                        <td className="td text-right whitespace-nowrap">
                          {f.statut !== 'Payée'
                            ? <button className="rounded-md bg-cobalt-50 px-2.5 py-1 text-xs font-semibold text-cobalt hover:bg-cobalt-100" onClick={() => { setPay(f); setMontant(String(total(f) - f.paye)); }}>Encaisser</button>
                            : <button className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100" onClick={() => notify(`${f.id}.pdf téléchargé`, 'info')}><Download size={15} /></button>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Card className="xl:col-span-2">
            <CardHeader title="Balance âgée" subtitle="Créances par ancienneté (USD)" />
            <div className="h-[220px] px-2 pb-4">
              <ResponsiveContainer>
                <BarChart data={aging} margin={{ left: 0, right: 12 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF2F6" />
                  <XAxis dataKey="t" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748B' }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                  <Tooltip formatter={(v: number) => money(Math.round(v))} contentStyle={{ borderRadius: 10, fontSize: 12 }} cursor={{ fill: '#F1F5F9' }} />
                  <Bar dataKey="v" fill="#D94E2A" radius={[6, 6, 0, 0]} barSize={34} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card className="p-5">
            <div className="text-xs font-bold text-slate-400">Taux de change du jour</div>
            <div className="mt-2 text-2xl font-bold">1 USD = {TAUX_CDF.toLocaleString('fr-FR')} FC</div>
            <div className="text-xs text-slate-500 mt-1">Source : Banque Centrale du Congo · mis à jour à 08:00</div>
          </Card>
        </div>
      </div>

      <Modal open={!!pay} onClose={() => setPay(null)} title={`Encaisser ${pay?.id ?? ''}`} subtitle={pay?.client}
        footer={<><button className="btn-ghost" onClick={() => setPay(null)}>Annuler</button><button className="btn-primary" onClick={() => { if (pay) encaisser(pay.id, Number(montant) || 0); setPay(null); }}>Enregistrer l’encaissement</button></>}>
        {pay && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-sm">
              <div><div className="text-xs text-slate-500">Total facture</div><div className="font-bold">{money(total(pay), pay.devise)}</div></div>
              <div><div className="text-xs text-slate-500">Reste dû</div><div className="font-bold text-terracotta">{money(total(pay) - pay.paye, pay.devise)}</div></div>
            </div>
            <Field label={`Montant reçu (${pay.devise})`}><input className="m-input input" type="number" value={montant} onChange={(e) => setMontant(e.target.value)} /></Field>
            <Field label="Mode de paiement"><select className="m-input input"><option>Virement bancaire — Rawbank</option><option>Virement bancaire — Equity BCDC</option><option>Espèces — caisse</option><option>M-Pesa / Orange Money</option><option>Chèque</option></select></Field>
            <Field label="Référence"><input className="m-input input" placeholder="Ex. : VIR-2026-12-0847" /></Field>
          </div>
        )}
      </Modal>
    </div>
  );
}
