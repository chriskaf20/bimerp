import { Calculator, ChevronDown, FileText, FolderInput, Info, Printer, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../lib/store';
import { useAccess } from '../lib/access';
import { BAREME_DEFAUT, calculer, CATEGORIES, depuisDossier, ENTREES, REGIMES, type Bareme, type Saisie } from '../lib/douane';
import { cn, money, num, TAUX_CDF } from '../lib/format';
import { Badge, Card, CardHeader, Field, PageHeader } from '../components/ui';

const VIDE: Saisie = { fob: 185000, fret: 14800, assurance: 925, categorie: 'equipement', regime: 'droit-commun', entree: 'kasumbalesa', unites: 2 };

const PART_COULEUR: Record<string, string> = { dd: 'bg-cobalt', tva: 'bg-cobalt/60', occ: 'bg-teal-500', dgda: 'bg-teal-400', feri: 'bg-teal-300', seguce: 'bg-teal-200', port: 'bg-terracotta' };

export default function Simulateur() {
  const { dossiers, estimerDroits } = useStore();
  const { canSee } = useAccess();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initDossier = params.get('dossier') ?? '';
  const [dossierId, setDossierId] = useState(initDossier);
  const [s, setS] = useState<Saisie>(() => {
    const d = dossiers.find((x) => x.id === initDossier);
    return d ? depuisDossier(d) : VIDE;
  });
  const [b, setB] = useState<Bareme>(BAREME_DEFAUT);
  const [bareme, setBareme] = useState(false);
  const r = useMemo(() => calculer(s, b), [s, b]);
  const dossier = dossiers.find((x) => x.id === dossierId);
  const cat = CATEGORIES.find((c) => c.id === s.categorie)!;
  const entree = ENTREES.find((e) => e.id === s.entree)!;
  const set = <K extends keyof Saisie>(k: K, v: Saisie[K]) => setS((x) => ({ ...x, [k]: v }));

  const choisirDossier = (id: string) => {
    setDossierId(id);
    const d = dossiers.find((x) => x.id === id);
    if (d) setS(depuisDossier(d));
  };

  const total = r.aPayer + r.debours;
  const parts = r.lignes.filter((l) => !l.suspendu && l.montant > 0);

  return (
    <div>
      <PageHeader
        eyebrow="Douane"
        title="Simulateur droits et taxes"
        subtitle="Calculez ce que coûtera le dédouanement avant même l’arrivée de la marchandise : droit de douane, TVA, redevances et frais de passage."
        actions={<>
          <div className="relative">
            <FolderInput size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-cobalt pointer-events-none" />
            <select className="m-input input pl-9 pr-8 w-auto appearance-none font-semibold" value={dossierId} onChange={(e) => choisirDossier(e.target.value)}>
              <option value="">Partir d’un dossier…</option>
              {dossiers.filter((d) => d.statut !== 'Clôturé' && d.type !== 'Export').map((d) => <option key={d.id} value={d.id}>{d.id} · {d.client}</option>)}
            </select>
            <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
          <button className="btn-ghost" onClick={() => { setDossierId(''); setS(VIDE); setB(BAREME_DEFAUT); }}><RotateCcw size={15} /> Nouvelle simulation</button>
        </>}
      />

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-6">
        {/* Saisie */}
        <div className="space-y-5">
          {dossier && <div className="rounded-xl border border-cobalt/20 bg-cobalt-50/60 px-4 py-3 text-sm">
            <div className="font-semibold text-ink">{dossier.marchandise}</div>
            <div className="text-xs text-slate-600 mt-0.5">{dossier.client} · {dossier.corridor} · valeur déclarée {money(dossier.valeurCAF)}</div>
          </div>}

          <Card className="p-5">
            <div className="text-sm font-bold">1. La marchandise</div>
            <div className="mt-3 space-y-2">
              {CATEGORIES.map((c) => (
                <label key={c.id} className={cn('flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors', s.categorie === c.id ? 'border-cobalt bg-cobalt-50/50' : 'border-slate-200 hover:bg-slate-50')}>
                  <input type="radio" name="cat" className="accent-cobalt" checked={s.categorie === c.id} onChange={() => set('categorie', c.id)} />
                  <span className="flex-1 text-sm">{c.label}</span>
                  <span className="font-mono text-[11px] text-slate-400">SH {c.sh}</span>
                  <Badge tone={c.dd >= 20 ? 'orange' : c.dd >= 10 ? 'amber' : 'blue'}>DD {c.dd} %</Badge>
                </label>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <div className="text-sm font-bold">2. Le régime douanier</div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {REGIMES.map((x) => (
                <button key={x.id} onClick={() => set('regime', x.id)} className={cn('rounded-lg border px-3 py-2.5 text-left transition-colors', s.regime === x.id ? 'border-cobalt bg-cobalt-50/50' : 'border-slate-200 hover:bg-slate-50')}>
                  <div className={cn('text-sm font-semibold', s.regime === x.id && 'text-cobalt')}>{x.label}</div>
                  <div className="text-[11px] text-slate-500 leading-snug mt-0.5">{x.aide}</div>
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <div className="text-sm font-bold">3. Les valeurs (USD) et le passage</div>
            <div className="mt-3 grid grid-cols-3 gap-3">
              <Field label="Valeur FOB"><input type="number" min={0} className="m-input input" value={s.fob} onChange={(e) => set('fob', Number(e.target.value))} /></Field>
              <Field label="Fret"><input type="number" min={0} className="m-input input" value={s.fret} onChange={(e) => set('fret', Number(e.target.value))} /></Field>
              <Field label="Assurance"><input type="number" min={0} className="m-input input" value={s.assurance} onChange={(e) => set('assurance', Number(e.target.value))} /></Field>
            </div>
            <button className="mt-2 text-xs font-semibold text-cobalt m-link" onClick={() => set('assurance', Math.round(s.fob * 0.005))}>Assurance forfaitaire : 0,5 % du FOB</button>
            <div className="mt-4 grid grid-cols-[1fr_140px] gap-3">
              <Field label="Point d’entrée en RDC">
                <select className="m-input input" value={s.entree} onChange={(e) => set('entree', e.target.value as Saisie['entree'])}>{ENTREES.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}</select>
              </Field>
              <Field label={entree.unite === 'kg' ? 'Poids (kg)' : `Nombre de ${entree.unite}s`}><input type="number" min={0} className="m-input input" value={s.unites} onChange={(e) => set('unites', Number(e.target.value))} /></Field>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <button className="flex w-full items-center justify-between px-5 py-4 text-left" onClick={() => setBareme((o) => !o)}>
              <span><span className="text-sm font-bold">Barème utilisé</span><span className="block text-xs text-slate-500">Taux de démonstration, modifiables ; à valider avec le service déclaration</span></span>
              <ChevronDown size={16} className={cn('text-slate-400 transition-transform', bareme && 'rotate-180')} />
            </button>
            {bareme && <div className="grid grid-cols-3 gap-3 border-t border-slate-100 px-5 py-4">
              {([['tva', 'TVA (%)'], ['ddMinier', 'DD Code minier (%)'], ['occ', 'OCC (% FOB)'], ['dgda', 'DGDA (% CAF)'], ['feri', 'FERI ($/dossier)'], ['seguce', 'SEGUCE ($)'], ['portuaire', 'Port ($/conteneur)'], ['frontiere', 'Frontière ($/camion)'], ['aerien', 'Aérien ($/kg)']] as [keyof Bareme, string][]).map(([k, l]) => (
                <Field key={k} label={l}><input type="number" step="0.01" min={0} className="m-input input py-1.5" value={b[k]} onChange={(e) => setB((x) => ({ ...x, [k]: Number(e.target.value) }))} /></Field>
              ))}
            </div>}
          </Card>
        </div>

        {/* Résultat */}
        <div className="space-y-5 xl:sticky xl:top-24 self-start">
          <div className="card m-nolift overflow-hidden">
            <div className="bg-ink px-6 py-5 text-white">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-300"><Calculator size={14} /> Provision à demander au client</div>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="text-[44px] font-bold leading-none tracking-tight">{money(r.provision)}</span>
                <span className="text-sm text-slate-400">≈ {money(r.provision * TAUX_CDF, 'CDF')}</span>
              </div>
              <div className="mt-3 text-xs text-slate-400">
                Valeur CAF {money(r.caf)} · {cat.label.split(' — ')[0]} · {REGIMES.find((x) => x.id === s.regime)!.label}
                {r.ddTaux !== cat.dd && <> · DD ramené à {r.ddTaux} %</>}
              </div>
              {/* Composition */}
              <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-white/10">
                {parts.map((l) => <div key={l.id} className={PART_COULEUR[l.id]} style={{ width: `${(l.montant / Math.max(total, 1)) * 100}%` }} title={`${l.label} : ${money(l.montant)}`} />)}
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-400">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-cobalt" /> Droit de douane et TVA</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-teal-400" /> Redevances</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-terracotta" /> Frais de passage</span>
              </div>
            </div>

            <table className="w-full">
              <thead><tr><th className="th">Poste</th><th className="th">Base de calcul</th><th className="th text-right w-28">Montant</th></tr></thead>
              <tbody>
                {(['droits', 'redevances', 'debours'] as const).map((g) => (
                  <GroupRows key={g} titre={g === 'droits' ? 'Droits et taxes' : g === 'redevances' ? 'Redevances et frais administratifs' : 'Frais de passage (débours)'} lignes={r.lignes.filter((l) => l.groupe === g)} />
                ))}
                <tr><td className="td font-bold" colSpan={2}>Total à payer</td><td className="td text-right text-base font-bold">{money(Math.round(total))}</td></tr>
              </tbody>
            </table>

            {r.caution > 0 && <div className="mx-5 my-4 flex gap-3 rounded-lg bg-amber-50 p-3.5 text-sm">
              <Info size={18} className="text-amber-600 shrink-0 mt-0.5" />
              <div><b>Caution à constituer : {money(Math.round(r.caution))}</b><div className="text-xs text-slate-600 mt-0.5">Droit de douane et TVA suspendus. La caution est libérée à la réexportation du bien.</div></div>
            </div>}

            <div className="grid grid-cols-3 border-t border-slate-100">
              <div className="px-5 py-4"><div className="text-[11px] text-slate-500">Droits et taxes / valeur CAF</div><div className="text-lg font-bold">{r.pression.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %</div></div>
              <div className="px-5 py-4 border-x border-slate-100"><div className="text-[11px] text-slate-500">Coût de revient rendu RDC</div><div className="text-lg font-bold">{money(Math.round(r.caf + total))}</div></div>
              <div className="px-5 py-4"><div className="text-[11px] text-slate-500">Taux de change utilisé</div><div className="text-lg font-bold">{num(TAUX_CDF)} FC</div></div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {dossier && canSee('dossiers') && <button className="btn-primary" onClick={() => estimerDroits(dossier.id, Math.round(r.aPayer + r.caution), `${money(r.aPayer + r.caution)} (${cat.label.split(' — ')[0]}, ${REGIMES.find((x) => x.id === s.regime)!.label})`)}><FolderInput size={16} /> Enregistrer dans {dossier.id}</button>}
            {canSee('cotations') && <button className={dossier && canSee('dossiers') ? 'btn-ghost' : 'btn-primary'} onClick={() => navigate('/cotations', { state: { provision: { montant: r.provision, client: dossier?.client, libelle: `${cat.label.split(' — ')[0]} · ${REGIMES.find((x) => x.id === s.regime)!.label} · CAF ${money(r.caf)}` } } })}><FileText size={16} /> Créer une cotation avec cette provision</button>}
            <button className="btn-ghost" onClick={() => window.print()}><Printer size={16} /> Imprimer la note de calcul</button>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-400">
            Estimation indicative. Le montant définitif est celui de la liquidation DGDA dans SYDONIA, après vérification de la position tarifaire et de la valeur par le service des douanes.
          </p>
        </div>
      </div>
    </div>
  );
}

function GroupRows({ titre, lignes }: { titre: string; lignes: ReturnType<typeof calculer>['lignes'] }) {
  return <>
    <tr><td colSpan={3} className="bg-slate-50/70 px-3.5 py-1.5 text-[11px] font-bold text-slate-500">{titre}</td></tr>
    {lignes.map((l) => (
      <tr key={l.id}>
        <td className="td text-sm whitespace-normal">{l.label}</td>
        <td className="td text-xs text-slate-500 whitespace-normal">{l.base}</td>
        <td className={cn('td text-right font-semibold', l.suspendu && 'text-slate-400 line-through')}>{money(Math.round(l.montant))}{l.suspendu && <span className="ml-1.5 no-underline text-[10px] font-bold text-amber-600">suspendu</span>}</td>
      </tr>
    ))}
  </>;
}
