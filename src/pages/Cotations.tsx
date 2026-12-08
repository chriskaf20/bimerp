import { Eye, FileText, Globe, Mail, MessageCircle, Phone, Plus, Printer, Send, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CLIENTS } from '../data/mock';
import type { Cotation } from '../data/types';
import { useStore } from '../lib/store';
import { date, money, TODAY } from '../lib/format';
import { Card, Field, Kpi, Modal, PageHeader, StatusBadge } from '../components/ui';

const SOURCE_ICON = { 'Site web': Globe, Téléphone: Phone, 'E-mail': Mail, WhatsApp: MessageCircle };

const GRILLE: Record<string, { label: string; pu: number }[]> = {
  'Dédouanement maritime': [
    { label: 'Honoraires de dédouanement (par conteneur 20\')', pu: 650 },
    { label: 'Ouverture dossier & suivi FERI / licence', pu: 180 },
    { label: 'Manutention et passage portuaire Matadi', pu: 420 },
  ],
  'Dédouanement + transport': [
    { label: 'Honoraires de dédouanement (par conteneur)', pu: 650 },
    { label: 'Transport routier Durban → Lubumbashi (par conteneur 40\')', pu: 5200 },
    { label: 'Passage frontière Kasumbalesa & escorte', pu: 380 },
  ],
  'Transit international': [
    { label: 'Honoraires transit T1 / COMESA (par camion)', pu: 420 },
    { label: 'Transport routier corridor Sud (par camion)', pu: 3900 },
    { label: 'Caution transit & assurance marchandises', pu: 260 },
  ],
  'Dédouanement + immatriculation véhicule': [
    { label: 'Honoraires de dédouanement véhicule', pu: 450 },
    { label: 'Contrôle technique, assurance & vignette', pu: 280 },
    { label: 'Immatriculation DGI (plaque & carte rose)', pu: 320 },
  ],
  'Engins lourds clé en main': [
    { label: 'Honoraires de dédouanement engin lourd', pu: 1200 },
    { label: 'Transport porte-char convoi exceptionnel', pu: 6800 },
    { label: 'Escorte & autorisations de convoi', pu: 950 },
  ],
};

interface Line { label: string; qte: number; pu: number }
interface Provision { montant: number; client?: string; libelle: string }

export default function Cotations() {
  const { cotations, addCotation, updateCotation, notify, user } = useStore();
  const prov = (useLocation().state as { provision?: Provision } | null)?.provision;
  const [open, setOpen] = useState(!!prov);
  const [preview, setPreview] = useState<{ c: Cotation; lines: Line[] } | null>(null);

  const envoyees = cotations.filter((c) => c.statut !== 'Brouillon');
  const acceptees = cotations.filter((c) => c.statut === 'Acceptée');
  const taux = Math.round((acceptees.length / Math.max(envoyees.length, 1)) * 100);
  const pipeline = cotations.filter((c) => c.statut === 'Envoyée' || c.statut === 'Brouillon').reduce((a, c) => a + c.montant, 0);

  const linesFor = (c: Cotation): Line[] => {
    const g = GRILLE[c.service] ?? GRILLE['Dédouanement maritime'];
    const base = g.reduce((a, l) => a + l.pu, 0);
    const q = Math.max(1, Math.round(c.montant / base));
    return g.map((l) => ({ ...l, qte: q }));
  };

  return (
    <div>
      <PageHeader
        eyebrow="Commercial"
        title="Cotations"
        subtitle="Les demandes de devis du site web arrivent ici automatiquement. Grille tarifaire par service et par corridor."
        actions={<button className="btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> Nouvelle cotation</button>}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <Kpi label="Cotations ce mois" value={String(cotations.length)} hint="dont 3 issues du site web" icon={<FileText size={20} />} />
        <Kpi label="Taux de conversion" value={`${taux} %`} hint="Cotations envoyées → acceptées" icon={<Send size={20} />} tone="green" trend={{ v: '6 pts', up: true }} />
        <Kpi label="Pipeline en cours" value={money(pipeline, 'USD', true)} hint="Brouillons + envoyées" icon={<Eye size={20} />} tone="amber" />
        <Kpi label="Montant accepté" value={money(acceptees.reduce((a, c) => a + c.montant, 0), 'USD', true)} hint="Converti en dossiers" icon={<FileText size={20} />} tone="orange" />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr><th className="th">N°</th><th className="th">Client</th><th className="th">Service / trajet</th><th className="th">Source</th><th className="th">Statut</th><th className="th text-right">Montant</th><th className="th text-right">Actions</th></tr></thead>
            <tbody>
              {cotations.map((c) => {
                const Icon = SOURCE_ICON[c.source];
                return (
                  <tr key={c.id} className="hover:bg-slate-50/60">
                    <td className="td"><div className="font-mono text-xs font-semibold text-cobalt">{c.id}</div><div className="text-[11px] text-slate-400">{date(c.date)}</div></td>
                    <td className="td"><div className="font-semibold">{c.client}</div><div className="text-xs text-slate-400">{c.commercial}</div></td>
                    <td className="td"><div className="text-sm">{c.service}</div><div className="text-xs text-slate-500">{c.trajet}</div></td>
                    <td className="td"><span className="inline-flex items-center gap-1.5 text-xs text-slate-600"><Icon size={14} className="text-slate-400" />{c.source}</span></td>
                    <td className="td"><StatusBadge status={c.statut} /></td>
                    <td className="td text-right font-bold">{money(c.montant)}</td>
                    <td className="td text-right whitespace-nowrap">
                      <button className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-cobalt" title="Aperçu" onClick={() => setPreview({ c, lines: linesFor(c) })}><Eye size={16} /></button>
                      {c.statut === 'Brouillon' && <button className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-cobalt" title="Envoyer" onClick={() => { updateCotation(c.id, { statut: 'Envoyée' }); notify(`Cotation ${c.id} envoyée au client`); }}><Send size={16} /></button>}
                      {c.statut === 'Envoyée' && <button className="ml-1 rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100" onClick={() => { updateCotation(c.id, { statut: 'Acceptée' }); notify('Cotation acceptée — dossier prêt à être ouvert'); }}>Accepter</button>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <NewQuote open={open} provision={prov} onClose={() => setOpen(false)} commercial={user?.nom ?? 'Rose Kanku'} count={cotations.length}
        onSave={(c, lines, show) => { addCotation(c); setOpen(false); if (show) setPreview({ c, lines }); }} />

      {preview && <QuotePreview c={preview.c} lines={preview.lines} onClose={() => setPreview(null)} />}
    </div>
  );
}

function NewQuote({ open, onClose, onSave, commercial, count, provision }: { open: boolean; onClose: () => void; onSave: (c: Cotation, l: Line[], preview: boolean) => void; commercial: string; count: number; provision?: Provision }) {
  const [client, setClient] = useState(provision?.client && CLIENTS.some((c) => c.nom === provision.client) ? provision.client : CLIENTS[1].nom);
  const [prov, setProv] = useState(provision?.montant ?? 0);
  const [service, setService] = useState('Dédouanement + transport');
  const [trajet, setTrajet] = useState('Durban → Lubumbashi');
  const [lines, setLines] = useState<Line[]>(GRILLE['Dédouanement + transport'].map((l) => ({ ...l, qte: 2 })));

  const changeService = (s: string) => { setService(s); setLines(GRILLE[s].map((l) => ({ ...l, qte: 1 }))); };
  const ht = lines.reduce((a, l) => a + l.qte * l.pu, 0);
  const tva = Math.round(ht * 0.16);

  const build = (): Cotation => ({
    id: `CT-26-0${613 + count}`, client, service, trajet, date: TODAY.toISOString().slice(0, 10), montant: ht + tva + prov, statut: 'Brouillon', commercial, source: 'E-mail',
    ...(prov > 0 ? { provision: prov, provisionLibelle: provision?.libelle } : {}),
  });

  return (
    <Modal open={open} onClose={onClose} wide title="Nouvelle cotation" subtitle="Les tarifs proviennent de la grille validée par la direction ; vous pouvez les ajuster."
      footer={<>
        <button className="btn-ghost" onClick={onClose}>Annuler</button>
        <button className="btn-ghost" onClick={() => onSave(build(), lines, false)}>Enregistrer en brouillon</button>
        <button className="btn-primary" onClick={() => onSave(build(), lines, true)}><Eye size={16} /> Générer le devis</button>
      </>}>
      <div className="grid sm:grid-cols-3 gap-4">
        <Field label="Client"><select className="m-input input" value={client} onChange={(e) => setClient(e.target.value)}>{CLIENTS.map((c) => <option key={c.id}>{c.nom}</option>)}</select></Field>
        <Field label="Service"><select className="m-input input" value={service} onChange={(e) => changeService(e.target.value)}>{Object.keys(GRILLE).map((s) => <option key={s}>{s}</option>)}</select></Field>
        <Field label="Trajet"><input className="m-input input" value={trajet} onChange={(e) => setTrajet(e.target.value)} /></Field>
      </div>
      <div className="mt-5 rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead><tr><th className="th">Prestation</th><th className="th w-20">Qté</th><th className="th w-32">P.U. (USD)</th><th className="th w-28 text-right">Total</th><th className="th w-10" /></tr></thead>
          <tbody>
            {lines.map((l, i) => (
              <tr key={i}>
                <td className="td"><input className="m-input input py-1.5" value={l.label} onChange={(e) => setLines(lines.map((x, j) => j === i ? { ...x, label: e.target.value } : x))} /></td>
                <td className="td"><input type="number" min={1} className="m-input input py-1.5" value={l.qte} onChange={(e) => setLines(lines.map((x, j) => j === i ? { ...x, qte: Number(e.target.value) } : x))} /></td>
                <td className="td"><input type="number" className="m-input input py-1.5" value={l.pu} onChange={(e) => setLines(lines.map((x, j) => j === i ? { ...x, pu: Number(e.target.value) } : x))} /></td>
                <td className="td text-right font-semibold">{money(l.qte * l.pu)}</td>
                <td className="td"><button className="text-slate-400 hover:text-red-500" onClick={() => setLines(lines.filter((_, j) => j !== i))}><Trash2 size={15} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
        <button className="m-3 text-xs font-semibold text-cobalt m-link" onClick={() => setLines([...lines, { label: 'Prestation complémentaire', qte: 1, pu: 0 }])}>+ Ajouter une ligne</button>
      </div>
      {prov > 0 && <div className="mt-4 flex items-center gap-3 rounded-xl border border-cobalt/20 bg-cobalt-50/60 px-4 py-3">
        <div className="min-w-0 flex-1"><div className="text-sm font-semibold">Provision pour droits et taxes — issue du simulateur</div><div className="text-xs text-slate-500 truncate">{provision?.libelle} · hors TVA, refacturée au réel sur quittances</div></div>
        <input type="number" className="m-input input w-32 py-1.5" value={prov} onChange={(e) => setProv(Number(e.target.value))} />
        <button className="text-slate-400 hover:text-red-500" title="Retirer la provision" onClick={() => setProv(0)}><Trash2 size={15} /></button>
      </div>}
      <div className="mt-4 ml-auto w-72 space-y-1.5 text-sm">
        <div className="flex justify-between"><span className="text-slate-500">Total HT</span><span className="font-semibold">{money(ht)}</span></div>
        <div className="flex justify-between"><span className="text-slate-500">TVA 16 %</span><span className="font-semibold">{money(tva)}</span></div>
        {prov > 0 && <div className="flex justify-between"><span className="text-slate-500">Provision droits & taxes</span><span className="font-semibold">{money(prov)}</span></div>}
        <div className="flex justify-between border-t border-slate-200 pt-2 text-base"><span className="font-bold">{prov > 0 ? 'Total à prévoir' : 'Total TTC'}</span><span className="font-bold text-cobalt">{money(ht + tva + prov)}</span></div>
      </div>
    </Modal>
  );
}

function QuotePreview({ c, lines, onClose }: { c: Cotation; lines: Line[]; onClose: () => void }) {
  const { notify } = useStore();
  const ht = lines.reduce((a, l) => a + l.qte * l.pu, 0);
  const tva = Math.round(ht * 0.16);
  const client = CLIENTS.find((x) => x.nom === c.client);
  return (
    <Modal open onClose={onClose} wide title={`Aperçu — ${c.id}`} subtitle="Document généré automatiquement aux couleurs de BIM TRANS SARL"
      footer={<>
        <button className="btn-ghost" onClick={() => window.print()}><Printer size={16} /> Imprimer / PDF</button>
        <button className="btn-primary" onClick={() => { notify(`Devis ${c.id} envoyé à ${c.client}`); onClose(); }}><Send size={16} /> Envoyer au client</button>
      </>}>
      <div className="rounded-lg border border-slate-200 bg-white p-8 text-[13px] shadow-inner">
        <div className="flex items-start justify-between">
          <img src="/images/bim-trans-logo.png" alt="BIM TRANS" className="h-16" />
          <div className="text-right">
            <div className="font-display text-3xl font-bold text-cobalt">Devis</div>
            <div className="font-mono text-xs">{c.id}</div>
            <div className="text-xs text-slate-500">Émis le {date(c.date)} · valable 30 jours</div>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-6">
          <div><div className="text-[10px] font-bold text-slate-400">Émetteur</div><div className="font-semibold">BIM TRANS SARL</div><div className="text-xs text-slate-500">Commune de la Gombe, Kinshasa — RDC<br />contact@bimtrans-sarl.cd</div></div>
          <div><div className="text-[10px] font-bold text-slate-400">Client</div><div className="font-semibold">{c.client}</div><div className="text-xs text-slate-500">{client ? <>{client.contact} — {client.ville}<br />{client.email}</> : 'Prospect'}</div></div>
        </div>
        <div className="mt-5 rounded-md bg-slate-50 px-3 py-2 text-xs"><b>Objet :</b> {c.service} — {c.trajet}</div>
        <table className="mt-4 w-full">
          <thead><tr className="border-b-2 border-ink text-left text-[11px]"><th className="py-2">Désignation</th><th className="py-2 text-right">Qté</th><th className="py-2 text-right">P.U.</th><th className="py-2 text-right">Montant</th></tr></thead>
          <tbody>{lines.map((l, i) => <tr key={i} className="border-b border-slate-100"><td className="py-2">{l.label}</td><td className="py-2 text-right">{l.qte}</td><td className="py-2 text-right">{money(l.pu)}</td><td className="py-2 text-right font-medium">{money(l.qte * l.pu)}</td></tr>)}</tbody>
        </table>
        <div className="mt-4 ml-auto w-64 space-y-1">
          <div className="flex justify-between"><span>Total HT</span><span>{money(ht)}</span></div>
          <div className="flex justify-between"><span>TVA 16 %</span><span>{money(tva)}</span></div>
          {c.provision ? <>
            <div className="flex justify-between font-semibold"><span>Total TTC prestations</span><span>{money(ht + tva)}</span></div>
            <div className="flex justify-between"><span>Provision droits & taxes*</span><span>{money(c.provision)}</span></div>
            <div className="flex justify-between border-t-2 border-ink pt-1.5 font-bold text-base"><span>Total à prévoir</span><span className="text-cobalt">{money(ht + tva + c.provision)}</span></div>
          </> : <div className="flex justify-between border-t-2 border-ink pt-1.5 font-bold text-base"><span>Total TTC</span><span className="text-cobalt">{money(ht + tva)}</span></div>}
        </div>
        <p className="mt-6 text-[11px] text-slate-500 leading-relaxed">{c.provision ? <>* Estimation : {c.provisionLibelle}. </> : null}Les droits et taxes douaniers (DGDA, OCC, DGRAD) sont refacturés au réel en débours, sur présentation des quittances officielles. Une provision peut être demandée avant le paiement des droits.</p>
        <div className="mt-6 h-1 w-full bg-gradient-to-r from-cobalt via-cobalt to-terracotta rounded-full" />
      </div>
    </Modal>
  );
}
