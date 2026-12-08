import { CalendarDays, Check, Download, FileText, GraduationCap, Plus, Search, Star, UserCheck, UserPlus, Users, Wallet, X } from 'lucide-react';
import { useState } from 'react';
import { EMPLOYES } from '../data/mock';
import { CANDIDATS, CONGES, CONTRATS, EVALUATIONS, FORMATIONS, PRESENCES, SOLDES_CONGES } from '../data/mock2';
import type { Conge } from '../data/mock2';
import type { Employe } from '../data/types';
import { useStore } from '../lib/store';
import { useAccess } from '../lib/access';
import { cn, date, money } from '../lib/format';
import { Avatar, Badge, Card, CardHeader, FileIcon, Kpi, PageHeader, Progress, StatusBadge, Tabs } from '../components/ui';

type T = 'moi' | 'personnel' | 'conges' | 'presences' | 'paie' | 'recrutement' | 'formations' | 'evaluations';
const JOURS = ['Lun 1', 'Mar 2', 'Mer 3', 'Jeu 4', 'Ven 5', 'Sam 6'];
const PRES: Record<string, { label: string; cls: string }> = {
  P: { label: 'Présent', cls: 'bg-emerald-100 text-emerald-700' },
  M: { label: 'Mission', cls: 'bg-cobalt-100 text-cobalt' },
  C: { label: 'Congé', cls: 'bg-amber-100 text-amber-700' },
  A: { label: 'Absent', cls: 'bg-red-100 text-red-700' },
  R: { label: 'Retard', cls: 'bg-orange-100 text-orange-700' },
};
const ETAPES_RC = ['Candidature', 'Présélection', 'Entretien', 'Test pratique', 'Offre'] as const;

export default function RH() {
  const { hub, notify, user } = useStore();
  const { can } = useAccess();
  const full = can('rh.full');
  const paie = can('rh.paie');
  const me = EMPLOYES.find((e) => e.nom === user?.nom);
  const [tab, setTab] = useState<T>(full ? 'personnel' : 'moi');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<Employe | null>(null);
  const [conges, setConges] = useState<Conge[]>(CONGES);

  const emps = EMPLOYES.filter((e) => (hub === 'Tous' || e.hub === hub) && (!q || [e.nom, e.poste, e.departement, e.matricule].some((x) => x.toLowerCase().includes(q.toLowerCase()))));
  const masse = EMPLOYES.reduce((a, e) => a + e.salaire, 0);
  const cnssS = masse * 0.05, cnssE = masse * 0.13, inpp = masse * 0.02, onem = masse * 0.002, ipr = masse * 0.12;
  const attente = conges.filter((c) => c.statut === 'En attente').length;

  const decide = (id: string, statut: Conge['statut']) => {
    setConges((cs) => cs.map((c) => (c.id === id ? { ...c, statut } : c)));
    notify(statut === 'Approuvé' ? 'Congé approuvé, l’employé est prévenu' : 'Demande refusée, l’employé est prévenu', statut === 'Approuvé' ? 'success' : 'danger');
  };

  return (
    <div>
      <PageHeader
        eyebrow="Ressources humaines"
        title={full ? 'Personnel, congés et paie' : paie ? 'Paie et espace employé' : 'Mon espace employé'}
        subtitle={full ? 'Dossiers des employés par hub, congés et présences, paie selon la réglementation congolaise, recrutement et formations.' : paie ? 'Livre de paie et charges sociales du mois ; vos congés et vos bulletins. Les dossiers du personnel restent aux RH.' : 'Vos congés, vos bulletins de paie et votre contrat. Les informations des autres employés ne sont visibles que par les RH.'}
        actions={!full ? <button className="btn-primary" onClick={() => setTab('moi')}><CalendarDays size={16} /> Demander un congé</button> : <>
          <button className="btn-ghost" onClick={() => notify(`${EMPLOYES.length} bulletins de paie de novembre générés en PDF`, 'info')}><Download size={16} /> Générer les bulletins</button>
          <button className="btn-primary" onClick={() => notify('Formulaire d’embauche ouvert', 'info')}><UserPlus size={16} /> Ajouter un employé</button>
        </>}
      />

      {full && <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <Kpi label="Effectif" value={String(EMPLOYES.length)} hint={`${EMPLOYES.filter((e) => CONTRATS[e.matricule]?.type === 'CDI').length} CDI, ${EMPLOYES.filter((e) => CONTRATS[e.matricule]?.type === 'CDD').length} CDD`} icon={<Users size={20} />} />
        <Kpi label="En mission aujourd’hui" value={String(EMPLOYES.filter((e) => e.statut === 'Mission').length)} hint="Chauffeurs et chefs de hub" icon={<UserCheck size={20} />} tone="amber" />
        <Kpi label="Congés à valider" value={String(attente)} hint="Demandes des employés" icon={<CalendarDays size={20} />} tone="orange" />
        <Kpi label="Masse salariale brute" value={money(masse, 'USD', true)} hint="Novembre 2026" icon={<Wallet size={20} />} tone="green" />
      </div>}

      <Tabs<T> value={tab} onChange={setTab} tabs={!full ? [
        { id: 'moi', label: 'Mon espace' },
        ...(paie ? [{ id: 'paie' as const, label: 'Paie' }] : []),
      ] : [
        { id: 'personnel', label: 'Personnel', count: EMPLOYES.length },
        { id: 'conges', label: 'Congés', count: attente },
        { id: 'presences', label: 'Présences' },
        { id: 'paie', label: 'Paie' },
        { id: 'recrutement', label: 'Recrutement', count: CANDIDATS.length },
        { id: 'formations', label: 'Formations', count: FORMATIONS.length },
        { id: 'evaluations', label: 'Évaluations' },
      ]} />

      {tab === 'moi' && me && <MonEspace me={me} conges={conges.filter((c) => c.matricule === me.matricule)} onDemande={(c) => { setConges((cs) => [c, ...cs]); notify('Demande envoyée à votre chef de hub, puis aux RH'); }} onBulletin={(m) => notify(`Bulletin de ${m} téléchargé`, 'info')} />}

      {tab === 'personnel' && (
        <Card className="overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex flex-wrap gap-3 items-center">
            <div className="relative flex-1 max-w-sm">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input className="m-input input pl-9" placeholder="Nom, poste, matricule…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <span className="text-xs text-slate-500">Cliquez sur un employé pour ouvrir son dossier</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr><th className="th">Employé</th><th className="th">Département</th><th className="th">Contrat</th><th className="th">Entrée</th><th className="th">Congés</th><th className="th">Statut</th><th className="th text-right">Salaire brut</th></tr></thead>
              <tbody>
                {emps.map((e) => {
                  const c = CONTRATS[e.matricule];
                  const s = SOLDES_CONGES[e.matricule];
                  return (
                    <tr key={e.matricule} className="tr-hover" onClick={() => setSel(e)}>
                      <td className="td"><div className="flex items-center gap-3"><Avatar name={e.nom} /><div><div className="font-semibold text-sm">{e.nom}</div><div className="text-xs text-slate-500">{e.poste} · {e.matricule}</div></div></div></td>
                      <td className="td text-sm">{e.departement}<div className="text-[11px] text-slate-400">{e.hub}</div></td>
                      <td className="td"><Badge tone={c.type === 'CDI' ? 'blue' : 'amber'}>{c.type}</Badge>{c.fin && <div className="text-[11px] text-slate-400 mt-0.5">fin {date(c.fin)}</div>}</td>
                      <td className="td text-xs">{date(e.entree)}</td>
                      <td className="td text-sm font-medium">{s.acquis - s.pris} j</td>
                      <td className="td"><StatusBadge status={e.statut} /></td>
                      <td className="td text-right font-semibold">{money(e.salaire)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'conges' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Card className="xl:col-span-2 overflow-hidden">
            <CardHeader title="Demandes de congé" subtitle="Le chef de hub valide, puis les RH. L’employé reçoit la réponse par SMS." action={<button className="btn-ghost text-xs py-1.5" onClick={() => notify('Formulaire de demande de congé ouvert', 'info')}><Plus size={14} /> Saisir une demande</button>} />
            <table className="w-full">
              <thead><tr><th className="th">Employé</th><th className="th">Type</th><th className="th">Période</th><th className="th">Jours</th><th className="th">Statut</th><th className="th" /></tr></thead>
              <tbody>
                {conges.map((c) => (
                  <tr key={c.id}>
                    <td className="td"><div className="flex items-center gap-2.5"><Avatar name={c.nom} size={28} /><div><div className="text-sm font-semibold">{c.nom}</div><div className="text-[11px] text-slate-400 max-w-[220px] truncate">{c.motif}</div></div></div></td>
                    <td className="td text-sm">{c.type}</td>
                    <td className="td text-xs">{date(c.du)} → {date(c.au)}</td>
                    <td className="td text-sm font-semibold">{c.jours}</td>
                    <td className="td"><StatusBadge status={c.statut} /></td>
                    <td className="td text-right">
                      {c.statut === 'En attente' && <div className="flex justify-end gap-1.5">
                        <button className="btn-ghost text-xs py-1 px-2.5" onClick={() => decide(c.id, 'Refusé')}><X size={13} /> Refuser</button>
                        <button className="btn-primary text-xs py-1 px-2.5" onClick={() => decide(c.id, 'Approuvé')}><Check size={13} /> Approuver</button>
                      </div>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Card>
            <CardHeader title="Calendrier de décembre" subtitle="Qui est absent, et quand" />
            <div className="px-5 pb-5">
              <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-slate-400 mb-1">{['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <span key={i}>{d}</span>)}</div>
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => {
                  const off = conges.filter((c) => c.statut !== 'Refusé' && new Date(c.du) <= new Date(`2026-12-${String(d).padStart(2, '0')}`) && new Date(c.au) >= new Date(`2026-12-${String(d).padStart(2, '0')}`)).length;
                  return (
                    <div key={d} className={cn('aspect-square rounded-md grid place-items-center text-xs font-medium', d === 7 ? 'ring-2 ring-cobalt' : '', off >= 2 ? 'bg-amber-200 text-amber-900' : off === 1 ? 'bg-amber-50 text-amber-800' : 'bg-slate-50 text-slate-500')}>
                      {d}
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 flex gap-4 text-[11px] text-slate-500">
                <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-amber-50 ring-1 ring-amber-200" /> 1 absent</span>
                <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-amber-200" /> 2 absents ou plus</span>
              </div>
            </div>
          </Card>
        </div>
      )}

      {tab === 'presences' && (
        <Card className="overflow-hidden">
          <CardHeader title="Pointage de la semaine du 1er au 6 décembre" subtitle="Saisi au badge dans les hubs, par le chef de convoi pour les chauffeurs en mission" action={<button className="btn-ghost text-xs py-1.5" onClick={() => notify('Feuille de présence exportée en Excel', 'info')}><Download size={14} /> Exporter</button>} />
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr><th className="th">Employé</th>{JOURS.map((j) => <th key={j} className="th text-center">{j}</th>)}<th className="th text-right">Jours travaillés</th></tr></thead>
              <tbody>
                {emps.map((e) => {
                  const w = PRESENCES[e.matricule] ?? [];
                  return (
                    <tr key={e.matricule}>
                      <td className="td"><div className="text-sm font-semibold">{e.nom}</div><div className="text-[11px] text-slate-400">{e.hub}</div></td>
                      {w.map((x, i) => <td key={i} className="td text-center"><span title={PRES[x].label} className={cn('inline-grid h-7 w-7 place-items-center rounded-md text-xs font-bold', PRES[x].cls)}>{x}</span></td>)}
                      <td className="td text-right font-semibold">{w.filter((x) => x === 'P' || x === 'M' || x === 'R').length} / 6</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap gap-4 px-5 py-3 border-t border-slate-100 text-xs text-slate-500">
            {Object.entries(PRES).map(([k, v]) => <span key={k} className="flex items-center gap-1.5"><span className={cn('inline-grid h-5 w-5 place-items-center rounded text-[10px] font-bold', v.cls)}>{k}</span>{v.label}</span>)}
          </div>
        </Card>
      )}

      {tab === 'paie' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Card className="xl:col-span-2 overflow-hidden">
            <CardHeader title="Livre de paie — novembre 2026" subtitle="Brut, retenues et net par employé" />
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead><tr><th className="th">Employé</th><th className="th text-right">Brut</th><th className="th text-right">Primes</th><th className="th text-right">CNSS 5 %</th><th className="th text-right">IPR</th><th className="th text-right">Net à payer</th><th className="th" /></tr></thead>
                <tbody>
                  {EMPLOYES.map((e) => {
                    const prime = e.departement === 'Flotte' ? 180 : 0;
                    const brut = e.salaire + prime;
                    const net = brut - brut * 0.05 - brut * 0.12;
                    return (
                      <tr key={e.matricule}>
                        <td className="td"><div className="text-sm font-semibold">{e.nom}</div><div className="text-[11px] text-slate-400">{e.poste}</div></td>
                        <td className="td text-right text-sm">{money(e.salaire)}</td>
                        <td className="td text-right text-sm text-slate-500">{prime ? money(prime) : '—'}</td>
                        <td className="td text-right text-sm text-slate-500">{money(Math.round(brut * 0.05))}</td>
                        <td className="td text-right text-sm text-slate-500">{money(Math.round(brut * 0.12))}</td>
                        <td className="td text-right font-bold">{money(Math.round(net))}</td>
                        <td className="td text-right"><button className="rounded-md p-1.5 hover:bg-slate-100" title="Bulletin PDF" onClick={() => notify(`Bulletin de ${e.nom} téléchargé`, 'info')}><FileIcon type="pdf" size={18} /></button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
          <Card>
            <CardHeader title="Charges du mois" subtitle="Taux paramétrables selon la législation" />
            <div className="px-5 pb-5 text-sm space-y-2">
              {[['Salaires bruts', masse], ['CNSS — part salariale (5 %)', cnssS], ['IPR retenu', ipr], ['CNSS — part patronale (13 %)', cnssE], ['INPP (2 %)', inpp], ['ONEM (0,2 %)', onem]].map(([k, v]) => (
                <div key={k as string} className="flex justify-between border-b border-slate-50 py-1.5"><span className="text-slate-600">{k}</span><span className="font-semibold">{money(Math.round(v as number))}</span></div>
              ))}
              <div className="flex justify-between rounded-lg bg-cobalt-50 px-3 py-2.5 mt-2 text-cobalt"><span className="font-semibold">Net à virer</span><span className="font-bold">{money(Math.round(masse - cnssS - ipr))}</span></div>
              <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2.5"><span className="font-semibold">Coût employeur</span><span className="font-bold">{money(Math.round(masse + cnssE + inpp + onem))}</span></div>
              <button className="btn-primary w-full mt-2" onClick={() => notify('Ordre de virement des salaires envoyé au parapheur du DG', 'info')}>Envoyer les salaires au parapheur</button>
            </div>
          </Card>
        </div>
      )}

      {tab === 'recrutement' && (
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin">
          {ETAPES_RC.map((et) => {
            const col = CANDIDATS.filter((c) => c.etape === et);
            return (
              <div key={et} className="w-[260px] shrink-0">
                <div className="flex items-center justify-between mb-2 px-1"><span className="text-sm font-semibold text-slate-600">{et}</span><span className="rounded-full bg-slate-200 px-2 text-[11px] font-bold">{col.length}</span></div>
                <div className="space-y-2.5 rounded-xl bg-slate-100/70 p-2 min-h-[160px]">
                  {col.map((c) => (
                    <button key={c.id} className="card w-full p-3.5 text-left" onClick={() => notify(`Dossier de candidature de ${c.nom} ouvert`, 'info')}>
                      <div className="flex items-center gap-2.5"><Avatar name={c.nom} size={30} /><div className="min-w-0"><div className="text-sm font-semibold truncate">{c.nom}</div><div className="text-[11px] text-slate-500">{c.poste}</div></div></div>
                      <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500">
                        <span>{c.hub} · {c.source}</span>
                        <span className="flex">{Array.from({ length: 5 }, (_, i) => <Star key={i} size={11} className={i < c.note ? 'fill-amber-400 text-amber-400' : 'text-slate-300'} />)}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'formations' && (
        <Card className="overflow-hidden">
          <CardHeader title="Plan de formation 2026–2027" subtitle="Douane, sécurité routière, matières dangereuses et outils" action={<button className="btn-ghost text-xs py-1.5" onClick={() => notify('Formulaire de session ouvert', 'info')}><Plus size={14} /> Planifier une session</button>} />
          <table className="w-full">
            <thead><tr><th className="th">Formation</th><th className="th">Organisme</th><th className="th">Date</th><th className="th">Durée</th><th className="th">Participants</th><th className="th">Statut</th><th className="th text-right">Coût</th></tr></thead>
            <tbody>
              {FORMATIONS.map((f) => (
                <tr key={f.id}>
                  <td className="td"><div className="flex items-center gap-2.5"><div className="h-8 w-8 rounded-lg bg-cobalt-50 text-cobalt grid place-items-center"><GraduationCap size={16} /></div><span className="text-sm font-semibold">{f.titre}</span></div></td>
                  <td className="td text-sm text-slate-600">{f.organisme}</td>
                  <td className="td text-xs">{date(f.date)}</td>
                  <td className="td text-sm">{f.duree}</td>
                  <td className="td text-sm">{f.participants}</td>
                  <td className="td"><StatusBadge status={f.statut} /></td>
                  <td className="td text-right font-semibold">{f.cout ? money(f.cout) : 'Interne'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {tab === 'evaluations' && (
        <Card className="overflow-hidden">
          <CardHeader title="Entretiens annuels 2026" subtitle="Objectifs atteints et compétences, notés sur 100" />
          <table className="w-full">
            <thead><tr><th className="th">Employé</th><th className="th">Période</th><th className="th">Objectifs</th><th className="th">Compétences</th><th className="th">Note globale</th><th className="th">Statut</th></tr></thead>
            <tbody>
              {EVALUATIONS.map((e) => (
                <tr key={e.matricule}>
                  <td className="td"><div className="flex items-center gap-2.5"><Avatar name={e.nom} size={28} /><span className="text-sm font-semibold">{e.nom}</span></div></td>
                  <td className="td text-sm">{e.periode}</td>
                  <td className="td w-40">{e.objectifs ? <><div className="text-xs mb-1">{e.objectifs}</div><Progress value={e.objectifs} /></> : '—'}</td>
                  <td className="td w-40">{e.competences ? <><div className="text-xs mb-1">{e.competences}</div><Progress value={e.competences} tone="green" /></> : '—'}</td>
                  <td className="td text-lg font-bold">{e.global || '—'}</td>
                  <td className="td"><StatusBadge status={e.statut} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {sel && <EmployeDrawer e={sel} onClose={() => setSel(null)} />}
    </div>
  );
}

function EmployeDrawer({ e, onClose }: { e: Employe; onClose: () => void }) {
  const { notify } = useStore();
  const c = CONTRATS[e.matricule];
  const s = SOLDES_CONGES[e.matricule];
  const w = PRESENCES[e.matricule] ?? [];
  const docs: { n: string; t: 'pdf' | 'docx' | 'image' }[] = [
    { n: `Contrat de travail ${c.type}`, t: 'pdf' }, { n: 'Pièce d’identité', t: 'image' }, { n: 'Attestation CNSS', t: 'pdf' },
    { n: 'Fiche de poste', t: 'docx' }, ...(e.departement === 'Flotte' ? [{ n: 'Permis poids lourd (catégorie C/E)', t: 'image' as const }] : []),
  ];
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-ink/30" onClick={onClose}>
      <div className="h-full w-full max-w-xl overflow-y-auto bg-white shadow-pop animate-in" onClick={(ev) => ev.stopPropagation()}>
        <div className="flex items-start justify-between border-b border-slate-100 p-6">
          <div className="flex items-center gap-3.5"><Avatar name={e.nom} size={52} /><div><div className="text-lg font-bold">{e.nom}</div><div className="text-sm text-slate-500">{e.poste}</div><div className="text-xs text-slate-400 mt-0.5">{e.matricule} · {e.departement} · {e.hub}</div></div></div>
          <button onClick={onClose} aria-label="Fermer" className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
        </div>
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-lg bg-slate-50 p-3"><div className="text-xs text-slate-500">Contrat</div><div className="font-bold">{c.type}</div>{c.fin && <div className="text-[11px] text-amber-600">fin le {date(c.fin)}</div>}</div>
            <div className="rounded-lg bg-slate-50 p-3"><div className="text-xs text-slate-500">Ancienneté</div><div className="font-bold">{2026 - new Date(e.entree).getFullYear()} ans</div></div>
            <div className="rounded-lg bg-slate-50 p-3"><div className="text-xs text-slate-500">Salaire brut</div><div className="font-bold">{money(e.salaire)}</div></div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1.5"><span className="font-semibold">Congés 2026</span><span className="text-slate-500">{s.pris} pris sur {s.acquis} jours</span></div>
            <Progress value={(s.pris / s.acquis) * 100} tone="amber" />
          </div>
          <div>
            <div className="text-sm font-semibold mb-2">Présence cette semaine</div>
            <div className="flex gap-1.5">{w.map((x, i) => <div key={i} className="flex-1 text-center"><div className={cn('rounded-md py-1.5 text-xs font-bold', PRES[x].cls)}>{x}</div><div className="text-[10px] text-slate-400 mt-1">{JOURS[i].split(' ')[0]}</div></div>)}</div>
          </div>
          <div>
            <div className="text-sm font-semibold mb-2">Documents du dossier</div>
            <div className="space-y-2">
              {docs.map((d) => (
                <button key={d.n} className="card w-full flex items-center gap-3 px-3 py-2.5 text-left" onClick={() => notify(`${d.n} ouvert`, 'info')}>
                  <FileIcon type={d.t} size={24} /><span className="flex-1 text-sm">{d.n}</span><FileText size={14} className="text-slate-400" />
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <button className="btn-ghost flex-1" onClick={() => notify('Attestation de travail générée', 'info')}>Générer une attestation</button>
            <button className="btn-primary flex-1" onClick={() => notify('Ordre de mission créé', 'info')}>Créer un ordre de mission</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MonEspace({ me, conges, onDemande, onBulletin }: { me: Employe; conges: Conge[]; onDemande: (c: Conge) => void; onBulletin: (mois: string) => void }) {
  const solde = SOLDES_CONGES[me.matricule] ?? { acquis: 0, pris: 0 };
  const contrat = CONTRATS[me.matricule];
  const semaine = PRESENCES[me.matricule] ?? [];
  const [du, setDu] = useState('2026-12-28');
  const [au, setAu] = useState('2027-01-02');
  const jours = Math.max(1, Math.round((new Date(au).getTime() - new Date(du).getTime()) / 86400000) + 1);
  const net = Math.round(me.salaire * 0.83);
  const pris = solde.pris + conges.filter((c) => c.statut === 'En attente').reduce((a, c) => a + c.jours, 0);
  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      <div className="xl:col-span-2 space-y-6">
        <Card>
          <CardHeader title="Demander un congé" subtitle="Votre chef de hub valide d’abord, puis les RH. Réponse par SMS." />
          <div className="px-5 pb-5 grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
            <label className="block"><span className="label">Du</span><input type="date" className="m-input input" value={du} onChange={(e) => setDu(e.target.value)} /></label>
            <label className="block"><span className="label">Au</span><input type="date" className="m-input input" value={au} onChange={(e) => setAu(e.target.value)} /></label>
            <button className="btn-primary" onClick={() => onDemande({ id: `CG-26-${130 + conges.length}`, matricule: me.matricule, nom: me.nom, type: 'Congé annuel', du, au, jours, statut: 'En attente', motif: 'Demande en ligne' })}>Envoyer la demande ({jours} j)</button>
          </div>
        </Card>
        <Card className="overflow-hidden">
          <CardHeader title="Mes demandes de congé" />
          <table className="w-full">
            <thead><tr><th className="th">Type</th><th className="th">Période</th><th className="th">Jours</th><th className="th">Statut</th></tr></thead>
            <tbody>
              {conges.map((c) => (
                <tr key={c.id}><td className="td text-sm">{c.type}</td><td className="td text-xs">{date(c.du)} → {date(c.au)}</td><td className="td text-sm font-semibold">{c.jours}</td><td className="td"><StatusBadge status={c.statut} /></td></tr>
              ))}
            </tbody>
          </table>
          {conges.length === 0 && <div className="py-8 text-center text-sm text-slate-400">Aucune demande pour l’instant.</div>}
        </Card>
        <Card>
          <CardHeader title="Ma semaine" subtitle="Pointage du 1er au 6 décembre" />
          <div className="px-5 pb-5 grid grid-cols-6 gap-2">
            {semaine.map((x, i) => (
              <div key={i} className="text-center"><div className="text-[11px] text-slate-400 mb-1">{JOURS[i]}</div><span className={cn('inline-grid h-9 w-full place-items-center rounded-md text-xs font-semibold', PRES[x].cls)}>{PRES[x].label}</span></div>
            ))}
          </div>
        </Card>
      </div>
      <div className="space-y-6">
        <Card className="p-5">
          <div className="flex items-center gap-3.5"><Avatar name={me.nom} size={48} /><div><div className="font-bold">{me.nom}</div><div className="text-sm text-slate-500">{me.poste}</div></div></div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            {[['Matricule', me.matricule], ['Hub', me.hub], ['Entrée', date(me.entree)], ['Contrat', contrat ? contrat.type + (contrat.fin ? ` · fin ${date(contrat.fin)}` : '') : '—']].map(([k, v]) => (
              <div key={k}><div className="text-xs text-slate-500">{k}</div><div className="font-semibold mt-0.5">{v}</div></div>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <div className="text-sm font-semibold">Solde de congés 2026</div>
          <div className="mt-2 font-display text-4xl font-bold text-ink">{solde.acquis - pris} j</div>
          <div className="text-xs text-slate-500 mb-3">{pris} pris ou demandés sur {solde.acquis} acquis</div>
          <Progress value={(pris / Math.max(1, solde.acquis)) * 100} tone="amber" />
        </Card>
        <Card>
          <CardHeader title="Mes bulletins de paie" subtitle={`Net de novembre : ${money(net)}`} />
          <div className="px-3 pb-3">
            {['Novembre 2026', 'Octobre 2026', 'Septembre 2026'].map((m) => (
              <button key={m} onClick={() => onBulletin(m)} className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-sm hover:bg-slate-50"><FileIcon type="pdf" size={22} /> Bulletin {m.toLowerCase()} <Download size={14} className="ml-auto text-slate-400" /></button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
