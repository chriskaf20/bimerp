import { AirVent, Armchair, Car, Check, Laptop, Monitor, PackagePlus, Printer, Search, Smartphone, Tag, Wifi, Wrench, X, Zap, HardHat, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { BIENS, DEMANDES_MATERIEL } from '../data/mock2';
import type { Bien, CategorieBien, DemandeMateriel } from '../data/mock2';
import { useStore } from '../lib/store';
import { useAccess } from '../lib/access';
import { TODAY, cn, date, daysFromToday, money } from '../lib/format';
import { Badge, BrandIcon, Card, CardHeader, Kpi, PageHeader, Progress, StatusBadge } from '../components/ui';

const CAT_ICON: Record<CategorieBien, typeof Laptop> = {
  'Ordinateur portable': Laptop, 'Ordinateur fixe': Monitor, Téléphone: Smartphone, Imprimante: Printer, Réseau: Wifi,
  Mobilier: Armchair, 'Véhicule de service': Car, 'Groupe électrogène': Zap, Climatisation: AirVent, 'Équipement terrain': HardHat,
};
const FAMILLES = ['Tous', 'Informatique', 'Téléphonie', 'Énergie & bâtiment', 'Véhicules', 'Terrain'] as const;
const FAMILLE: Record<CategorieBien, (typeof FAMILLES)[number]> = {
  'Ordinateur portable': 'Informatique', 'Ordinateur fixe': 'Informatique', Imprimante: 'Informatique', Réseau: 'Informatique',
  Téléphone: 'Téléphonie', 'Groupe électrogène': 'Énergie & bâtiment', Climatisation: 'Énergie & bâtiment', Mobilier: 'Énergie & bâtiment',
  'Véhicule de service': 'Véhicules', 'Équipement terrain': 'Terrain',
};

function vnc(b: Bien) {
  const ans = (TODAY.getTime() - new Date(b.achat).getTime()) / (365.25 * 86400000);
  return Math.max(0, Math.round(b.valeur * (1 - ans / b.dureeAmort)));
}

export default function Biens() {
  const { hub, notify, user } = useStore();
  const full = useAccess().can('biens.full');
  const nom = user?.nom ?? '';
  const [fam, setFam] = useState<(typeof FAMILLES)[number]>('Tous');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<Bien | null>(null);
  const [demandes, setDemandes] = useState<DemandeMateriel[]>(DEMANDES_MATERIEL);

  const base = BIENS.filter((b) => (full ? hub === 'Tous' || b.hub === hub : b.affecte === nom));
  const mesDemandes = demandes.filter((d) => full || d.demandeur === nom);
  const list = base.filter((b) => (fam === 'Tous' || FAMILLE[b.categorie] === fam) && (!q || [b.code, b.designation, b.marque, b.affecte, b.serie].some((x) => x.toLowerCase().includes(q.toLowerCase()))));
  const valeur = base.reduce((a, b) => a + b.valeur, 0);
  const net = base.reduce((a, b) => a + vnc(b), 0);
  const garanties = base.filter((b) => b.garantie && daysFromToday(b.garantie) <= 180);

  return (
    <div>
      <PageHeader
        eyebrow="Patrimoine"
        title={full ? 'Biens et équipements de l’entreprise' : 'Mon matériel'}
        subtitle={full ? 'Ordinateurs, téléphones, imprimantes, groupes électrogènes, véhicules de service et mobilier : qui les a, où, dans quel état, et ce qu’ils valent.' : 'Le matériel qui vous est confié. Signalez une panne ou demandez un équipement ; la direction valide avant achat.'}
        actions={!full ? <button className="btn-primary" onClick={() => { setDemandes((ds) => [{ id: `DM-0${70 + ds.length}`, demandeur: nom, objet: 'Écran 24 pouces', motif: 'Travail sur deux écrans (SYDONIA + documents)', date: '2026-12-07', statut: 'En attente' }, ...ds]); notify('Demande envoyée à la direction pour validation'); }}><PackagePlus size={16} /> Demander du matériel</button> : <>
          <button className="btn-ghost" onClick={() => notify('Inventaire annuel lancé : chaque hub reçoit sa liste à scanner', 'info')}><Tag size={16} /> Lancer l’inventaire</button>
          <button className="btn-primary" onClick={() => notify('Fiche nouveau bien ouverte', 'info')}><PackagePlus size={16} /> Enregistrer un bien</button>
        </>}
      />

      {full && <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <Kpi label="Biens enregistrés" value={String(base.length)} hint={`${base.filter((b) => FAMILLE[b.categorie] === 'Informatique').length} équipements informatiques`} icon={<Laptop size={20} />} />
        <Kpi label="Valeur d’achat" value={money(valeur, 'USD', true)} hint={`Valeur nette comptable ${money(net, 'USD', true)}`} icon={<Tag size={20} />} tone="green" />
        <Kpi label="À réparer ou hors service" value={String(base.filter((b) => b.etat === 'À réparer' || b.etat === 'Hors service').length)} hint="Tickets atelier et prestataire IT" icon={<Wrench size={20} />} tone="amber" />
        <Kpi label="Garanties à moins de 6 mois" value={String(garanties.length)} hint="À renouveler ou remplacer" icon={<ShieldAlert size={20} />} tone="red" />
      </div>}

      <div className="grid grid-cols-1 2xl:grid-cols-[1fr_340px] gap-6">
        <div className="min-w-0">
          {full && <div className="flex flex-wrap items-center gap-2 mb-4">
            {FAMILLES.map((f) => (
              <button key={f} onClick={() => setFam(f)} className={cn('rounded-full px-3.5 py-1.5 text-sm font-medium border', fam === f ? 'bg-ink text-white border-ink' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400')} style={{ transition: 'background-color 150ms var(--ease), border-color 150ms var(--ease), color 150ms var(--ease)' }}>{f}</button>
            ))}
            <div className="relative ml-auto w-full sm:w-64">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input className="m-input input pl-9" placeholder="Code, marque, n° de série…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          </div>}
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead><tr><th className="th">Bien</th><th className="th">Affecté à</th><th className="th">Hub</th><th className="th">Achat</th><th className="th">Amortissement</th><th className="th">État</th><th className="th text-right">Valeur nette</th></tr></thead>
                <tbody>
                  {list.map((b) => {
                    const Icon = CAT_ICON[b.categorie];
                    const pct = 100 - (vnc(b) / b.valeur) * 100;
                    return (
                      <tr key={b.code} className="tr-hover" onClick={() => setSel(b)}>
                        <td className="td">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-lg bg-slate-100 text-slate-600 grid place-items-center"><Icon size={17} /></div>
                            <div>
                              <div className="flex items-center gap-1.5 text-sm font-semibold">{b.marque}{b.os === 'Windows' && <BrandIcon name="windows" size={12} />}{(b.os === 'macOS' || b.os === 'iOS') && <BrandIcon name="apple" size={13} />}</div>
                              <div className="text-xs text-slate-500"><span className="font-mono">{b.code}</span> · {b.designation}</div>
                            </div>
                          </div>
                        </td>
                        <td className="td text-sm">{b.affecte}</td>
                        <td className="td text-sm">{b.hub}</td>
                        <td className="td text-xs">{date(b.achat)}</td>
                        <td className="td w-36"><div className="text-[11px] text-slate-500 mb-1">{Math.round(pct)} % sur {b.dureeAmort} ans</div><Progress value={pct} tone={pct >= 100 ? 'red' : 'blue'} /></td>
                        <td className="td"><StatusBadge status={b.etat} /></td>
                        <td className="td text-right font-semibold">{money(vnc(b))}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-1 gap-6 content-start">
          <Card>
            <CardHeader title={full ? 'Demandes de matériel' : 'Mes demandes'} subtitle="Validées par la direction avant achat" />
            <div className="px-5 pb-5 space-y-3">
              {mesDemandes.length === 0 && <div className="py-4 text-center text-sm text-slate-400">Aucune demande en cours.</div>}
              {mesDemandes.map((d) => (
                <div key={d.id} className="rounded-lg border border-slate-200 p-3.5">
                  <div className="flex items-center justify-between"><span className="text-sm font-semibold">{d.objet}</span><StatusBadge status={d.statut} /></div>
                  <div className="text-xs text-slate-500 mt-0.5">{d.demandeur} · {date(d.date)}</div>
                  <div className="text-xs text-slate-600 mt-1">{d.motif}</div>
                  {full && d.statut === 'En attente' && <div className="mt-3 flex gap-1.5">
                    <button className="btn-ghost flex-1 text-xs py-1.5" onClick={() => { setDemandes((ds) => ds.filter((x) => x.id !== d.id)); notify('Demande refusée', 'danger'); }}><X size={13} /> Refuser</button>
                    <button className="btn-primary flex-1 text-xs py-1.5" onClick={() => { setDemandes((ds) => ds.map((x) => x.id === d.id ? { ...x, statut: 'Approuvée' } : x)); notify('Demande approuvée, bon de commande envoyé au parapheur'); }}><Check size={13} /> Approuver</button>
                  </div>}
                </div>
              ))}
            </div>
          </Card>
          {full && <Card>
            <CardHeader title="Garanties qui expirent" />
            <div className="px-5 pb-5 space-y-2.5">
              {garanties.map((b) => (
                <div key={b.code} className="flex items-center justify-between text-sm">
                  <div><div className="font-medium">{b.marque}</div><div className="text-xs text-slate-500">{b.affecte}</div></div>
                  <Badge tone={daysFromToday(b.garantie!) < 0 ? 'red' : 'amber'}>{daysFromToday(b.garantie!) < 0 ? 'Expirée' : date(b.garantie!)}</Badge>
                </div>
              ))}
            </div>
          </Card>}
        </div>
      </div>

      {sel && (
        <div className="fixed inset-0 z-50 flex justify-end bg-ink/30" onClick={() => setSel(null)}>
          <div className="h-full w-full max-w-md overflow-y-auto bg-white shadow-pop animate-in" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between border-b border-slate-100 p-6">
              <div><div className="font-mono text-xs text-slate-500">{sel.code}</div><div className="text-lg font-bold">{sel.marque}</div><div className="text-sm text-slate-500">{sel.designation}</div></div>
              <button onClick={() => setSel(null)} aria-label="Fermer" className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
            </div>
            <div className="p-6 space-y-5 text-sm">
              <div className="grid grid-cols-2 gap-4">
                {[['N° de série', sel.serie], ['Catégorie', sel.categorie], ['Affecté à', sel.affecte], ['Hub', sel.hub], ['Date d’achat', date(sel.achat)], ['Garantie', sel.garantie ? date(sel.garantie) : '—'], ['Valeur d’achat', money(sel.valeur)], ['Valeur nette', money(vnc(sel))]].map(([k, v]) => (
                  <div key={k}><div className="text-xs text-slate-500">{k}</div><div className="font-semibold mt-0.5">{v}</div></div>
                ))}
              </div>
              <div>
                <div className="text-xs text-slate-500 mb-1.5">Historique</div>
                <ol className="relative border-l border-slate-200 ml-1.5 space-y-3">
                  <li className="ml-4"><span className="absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full bg-cobalt" /><div className="font-medium">Affecté à {sel.affecte}</div><div className="text-xs text-slate-400">{date(sel.achat)}</div></li>
                  <li className="ml-4"><span className="absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full bg-slate-300" /><div className="font-medium">Entré dans l’inventaire</div><div className="text-xs text-slate-400">{date(sel.achat)} · bon de commande signé</div></li>
                </ol>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {full && <button className="btn-ghost" onClick={() => notify(`Formulaire de réaffectation de ${sel.code} ouvert`, 'info')}>Réaffecter</button>}
                <button className="btn-ghost" onClick={() => notify(`Panne déclarée sur ${sel.code}, ticket envoyé`, 'info')}>Déclarer une panne</button>
                {full && <button className="btn-ghost" onClick={() => notify(`Étiquette ${sel.code} envoyée à l’imprimante`, 'info')}>Imprimer l’étiquette</button>}
                {full && <button className="btn-ghost" onClick={() => notify('Demande de mise au rebut envoyée au parapheur', 'info')}>Mettre au rebut</button>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
