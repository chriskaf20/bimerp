import { ArrowRight, Footprints, Globe2, Megaphone, MessageSquareWarning, Phone, Plus, Send, Smile, Target, Users } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CAMPAGNES, CONVERSATIONS, PROSPECTS, RECLAMATIONS, SATISFACTION } from '../data/mock2';
import type { Campagne, Canal, Conversation, Prospect } from '../data/mock2';
import { useStore } from '../lib/store';
import { cn, date, money } from '../lib/format';
import { Avatar, Badge, BrandIcon, Card, CardHeader, Field, Kpi, Modal, PageHeader, Progress, StatusBadge, Tabs } from '../components/ui';

type T = 'messagerie' | 'prospects' | 'campagnes' | 'reclamations';
const ETAPES_P = ['Nouveau', 'Qualifié', 'Proposition', 'Négociation', 'Gagné'] as const;

function CanalIcon({ canal, size = 16 }: { canal: Canal; size?: number }) {
  if (canal === 'WhatsApp') return <BrandIcon name="whatsapp" size={size} />;
  if (canal === 'E-mail') return <BrandIcon name="gmail" size={size - 2} />;
  if (canal === 'Appel') return <Phone size={size} className="text-cobalt" />;
  if (canal === 'Visite') return <Footprints size={size} className="text-terracotta" />;
  return <Globe2 size={size} className="text-teal-600" />;
}

export default function RelationClient() {
  const { notify, user } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState<T>('messagerie');
  const [convs, setConvs] = useState<Conversation[]>(CONVERSATIONS);
  const [active, setActive] = useState(CONVERSATIONS[0].id);
  const [draft, setDraft] = useState('');
  const [prospects, setProspects] = useState<Prospect[]>(PROSPECTS);
  const [campagnes, setCampagnes] = useState<Campagne[]>(CAMPAGNES);
  const [newCamp, setNewCamp] = useState(false);

  const conv = convs.find((c) => c.id === active)!;
  const nonLus = convs.reduce((a, c) => a + c.nonLus, 0);
  const pipe = prospects.filter((p) => p.etape !== 'Gagné').reduce((a, p) => a + p.valeur, 0);

  const envoyer = () => {
    if (!draft.trim()) return;
    setConvs((cs) => cs.map((c) => c.id !== active ? c : { ...c, nonLus: 0, statut: 'En attente client', derniere: '10:31', messages: [...c.messages, { de: 'bim', auteur: user?.nom ?? 'BIM TRANS', texte: draft.trim(), heure: '10:31' }] }));
    setDraft('');
    notify(`Réponse envoyée par ${conv.canal === 'Appel' || conv.canal === 'Visite' ? 'e-mail' : conv.canal}`);
  };

  const avancer = (id: string) => {
    setProspects((ps) => ps.map((p) => {
      if (p.id !== id) return p;
      const i = ETAPES_P.indexOf(p.etape);
      return i < ETAPES_P.length - 1 ? { ...p, etape: ETAPES_P[i + 1] } : p;
    }));
    notify('Prospect avancé à l’étape suivante');
  };

  return (
    <div>
      <PageHeader
        eyebrow="Marketing et relation client"
        title="Échanges clients et prospection"
        subtitle="WhatsApp, e-mails, appels et visites au même endroit, rattachés aux dossiers ; prospects, campagnes et réclamations."
        actions={<>
          <button className="btn-ghost" onClick={() => setNewCamp(true)}><Megaphone size={16} /> Préparer une campagne</button>
          <button className="btn-primary" onClick={() => notify('Fiche prospect ouverte', 'info')}><Plus size={16} /> Ajouter un prospect</button>
        </>}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <Kpi label="Messages non lus" value={String(nonLus)} hint="Délai moyen de réponse : 38 min" icon={<Send size={20} />} tone="orange" />
        <Kpi label="Prospects en cours" value={money(pipe, 'USD', true)} hint={`${prospects.filter((p) => p.etape !== 'Gagné').length} sociétés suivies`} icon={<Target size={20} />} />
        <Kpi label="Satisfaction client" value={`${SATISFACTION.score.toLocaleString('fr-FR')} / 10`} hint={`${SATISFACTION.reponses} réponses en novembre`} icon={<Smile size={20} />} tone="green" />
        <Kpi label="Réclamations ouvertes" value={String(RECLAMATIONS.filter((r) => r.statut !== 'Clôturée').length)} hint="1 de gravité haute" icon={<MessageSquareWarning size={20} />} tone="red" />
      </div>

      <Tabs<T> value={tab} onChange={setTab} tabs={[
        { id: 'messagerie', label: 'Messagerie', count: nonLus },
        { id: 'prospects', label: 'Prospects', count: prospects.length },
        { id: 'campagnes', label: 'Campagnes', count: campagnes.length },
        { id: 'reclamations', label: 'Réclamations & satisfaction', count: RECLAMATIONS.length },
      ]} />

      {tab === 'messagerie' && (
        <Card className="overflow-hidden grid grid-cols-1 lg:grid-cols-[340px_1fr] min-h-[560px]">
          <div className="border-r border-slate-100">
            <div className="flex gap-3 px-4 py-3 border-b border-slate-100 text-xs text-slate-500">
              <span className="flex items-center gap-1.5"><BrandIcon name="whatsapp" size={14} /> WhatsApp Business</span>
              <span className="flex items-center gap-1.5"><BrandIcon name="gmail" size={12} /> E-mail</span>
            </div>
            {convs.map((c) => (
              <button key={c.id} onClick={() => { setActive(c.id); setConvs((cs) => cs.map((x) => x.id === c.id ? { ...x, nonLus: 0 } : x)); }}
                className={cn('w-full text-left flex gap-3 px-4 py-3.5 border-b border-slate-50', active === c.id ? 'bg-cobalt-50/60' : 'hover:bg-slate-50')}
                style={{ transition: 'background-color 120ms var(--ease)' }}>
                <div className="relative"><Avatar name={c.contact} size={38} /><span className="absolute -bottom-0.5 -right-0.5 grid h-5 w-5 place-items-center rounded-full bg-white ring-1 ring-slate-200"><CanalIcon canal={c.canal} size={12} /></span></div>
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-2"><span className="text-sm font-semibold truncate">{c.contact}</span><span className="text-[11px] text-slate-400 shrink-0">{c.derniere}</span></div>
                  <div className="text-xs text-slate-500 truncate">{c.client}</div>
                  <div className="flex items-center justify-between mt-1"><span className="text-xs text-slate-700 truncate">{c.sujet}</span>{c.nonLus > 0 && <span className="ml-2 rounded-full bg-terracotta px-1.5 text-[10px] font-bold text-white">{c.nonLus}</span>}</div>
                </div>
              </button>
            ))}
          </div>
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-100">
              <div className="flex items-center gap-3"><Avatar name={conv.contact} size={36} /><div><div className="text-sm font-bold">{conv.contact} · {conv.client}</div><div className="flex items-center gap-1.5 text-xs text-slate-500"><CanalIcon canal={conv.canal} size={12} /> {conv.canal} · {conv.sujet}</div></div></div>
              <div className="flex items-center gap-2">
                <StatusBadge status={conv.statut} />
                {conv.dossier && <button className="btn-ghost text-xs py-1.5" onClick={() => navigate(`/dossiers/${conv.dossier}`)}>Dossier {conv.dossier} <ArrowRight size={13} /></button>}
              </div>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/60 p-5">
              {conv.messages.map((m, i) => (
                <div key={i} className={cn('flex', m.de === 'bim' ? 'justify-end' : 'justify-start')}>
                  <div className={cn('max-w-[75%] rounded-2xl px-4 py-2.5 text-sm', m.de === 'bim' ? 'bg-cobalt text-white rounded-br-md' : 'bg-white ring-1 ring-slate-200 rounded-bl-md')}>
                    <div className={cn('text-[11px] font-semibold mb-0.5', m.de === 'bim' ? 'text-white/70' : 'text-slate-500')}>{m.auteur}</div>
                    {m.texte}
                    <div className={cn('text-right text-[10px] mt-1', m.de === 'bim' ? 'text-white/60' : 'text-slate-400')}>{m.heure}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-slate-100 p-4">
              <div className="mb-2 flex flex-wrap gap-2">
                {['Votre dossier avance, prochaine étape demain.', 'Merci d’envoyer la provision pour les droits.', 'Le document est déposé sur votre portail.'].map((r) => (
                  <button key={r} className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-600 hover:border-cobalt hover:text-cobalt" style={{ transition: 'color 120ms var(--ease), border-color 120ms var(--ease)' }} onClick={() => setDraft(r)}>{r}</button>
                ))}
              </div>
              <div className="flex gap-2">
                <input className="m-input input" placeholder={`Répondre par ${conv.canal === 'Appel' || conv.canal === 'Visite' ? 'e-mail' : conv.canal}…`} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && envoyer()} aria-label="Message" />
                <button className="btn-primary" onClick={envoyer}><Send size={16} /> Envoyer la réponse</button>
              </div>
            </div>
          </div>
        </Card>
      )}

      {tab === 'prospects' && (
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin">
          {ETAPES_P.map((et) => {
            const col = prospects.filter((p) => p.etape === et);
            return (
              <div key={et} className="w-[272px] shrink-0">
                <div className="flex items-center justify-between mb-2 px-1">
                  <span className="text-sm font-semibold text-slate-600">{et}</span>
                  <span className="text-xs font-semibold text-slate-500">{money(col.reduce((a, p) => a + p.valeur, 0), 'USD', true)}</span>
                </div>
                <div className="space-y-2.5 rounded-xl bg-slate-100/70 p-2 min-h-[180px]">
                  {col.map((p) => (
                    <div key={p.id} className="card p-3.5">
                      <div className="flex items-center justify-between"><span className="text-sm font-bold">{p.societe}</span><span className="text-sm font-semibold text-cobalt">{money(p.valeur, 'USD', true)}</span></div>
                      <div className="text-xs text-slate-500 mt-0.5">{p.contact} · {p.secteur}</div>
                      <div className="text-xs text-slate-700 mt-2">{p.besoin}</div>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-[11px] text-slate-500">{p.prochaine}</span>
                        {p.etape !== 'Gagné' && <button className="btn-ghost text-[11px] py-1 px-2" onClick={() => avancer(p.id)}>Passer à l’étape suivante</button>}
                      </div>
                      <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-400"><Avatar name={p.commercial} size={16} /> {p.commercial} · {p.source}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'campagnes' && (
        <Card className="overflow-hidden">
          <CardHeader title="Campagnes clients" subtitle="Envoyées à des listes de clients actifs, avec suivi des lectures et des réponses" action={<button className="btn-primary text-xs py-1.5" onClick={() => setNewCamp(true)}><Plus size={14} /> Préparer une campagne</button>} />
          <table className="w-full">
            <thead><tr><th className="th">Campagne</th><th className="th">Canal</th><th className="th">Cible</th><th className="th">Date</th><th className="th text-right">Envoyés</th><th className="th">Lecture</th><th className="th text-right">Réponses</th><th className="th">Statut</th></tr></thead>
            <tbody>
              {campagnes.map((c) => (
                <tr key={c.id}>
                  <td className="td text-sm font-semibold">{c.nom}</td>
                  <td className="td"><span className="flex items-center gap-1.5 text-sm">{c.canal === 'WhatsApp' ? <BrandIcon name="whatsapp" size={15} /> : c.canal === 'E-mail' ? <BrandIcon name="gmail" size={13} /> : <Phone size={14} className="text-slate-400" />}{c.canal}</span></td>
                  <td className="td text-xs text-slate-600">{c.cible}</td>
                  <td className="td text-xs">{date(c.date)}</td>
                  <td className="td text-right text-sm">{c.envoyes || '—'}</td>
                  <td className="td w-36">{c.envoyes ? <><div className="text-xs mb-1">{Math.round((c.ouverts / c.envoyes) * 100)} %</div><Progress value={(c.ouverts / c.envoyes) * 100} tone="green" /></> : '—'}</td>
                  <td className="td text-right text-sm font-semibold">{c.reponses || '—'}</td>
                  <td className="td"><StatusBadge status={c.statut} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {tab === 'reclamations' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Card className="xl:col-span-2 overflow-hidden">
            <CardHeader title="Réclamations clients" subtitle="Chaque réclamation a un responsable et un délai de réponse de 48 h" />
            <table className="w-full">
              <thead><tr><th className="th">N°</th><th className="th">Client / objet</th><th className="th">Gravité</th><th className="th">Ouverte le</th><th className="th">Responsable</th><th className="th">Statut</th></tr></thead>
              <tbody>
                {RECLAMATIONS.map((r) => (
                  <tr key={r.id}>
                    <td className="td font-mono text-xs font-semibold">{r.id}</td>
                    <td className="td max-w-[300px]"><div className="text-sm font-semibold truncate">{r.objet}</div><div className="text-xs text-slate-500">{r.client} · <span className="font-mono">{r.dossier}</span></div></td>
                    <td className="td"><StatusBadge status={r.gravite} /></td>
                    <td className="td text-xs">{date(r.ouverte)}</td>
                    <td className="td text-sm">{r.responsable}</td>
                    <td className="td"><StatusBadge status={r.statut} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Card>
            <CardHeader title="Enquête de satisfaction" subtitle="Envoyée par WhatsApp à la clôture de chaque dossier" />
            <div className="px-5 pb-5">
              <div className="flex items-end gap-2"><span className="font-display text-6xl font-bold text-ink">{SATISFACTION.score.toLocaleString('fr-FR')}</span><span className="mb-2 text-slate-500">/ 10</span></div>
              <div className="mt-4 flex h-3 overflow-hidden rounded-full">
                <div className="bg-emerald-500" style={{ width: `${SATISFACTION.promoteurs}%` }} />
                <div className="bg-slate-300" style={{ width: `${100 - SATISFACTION.promoteurs - SATISFACTION.detracteurs}%` }} />
                <div className="bg-red-500" style={{ width: `${SATISFACTION.detracteurs}%` }} />
              </div>
              <div className="mt-2 flex justify-between text-xs text-slate-500"><span>{SATISFACTION.promoteurs} % très satisfaits</span><span>{SATISFACTION.detracteurs} % mécontents</span></div>
              <div className="mt-5 space-y-2 text-sm">
                {[['Rapidité du dédouanement', 8.1], ['Information pendant le transit', 8.9], ['Clarté des factures', 7.6]].map(([k, v]) => (
                  <div key={k as string}><div className="flex justify-between mb-1"><span className="text-slate-600">{k}</span><span className="font-semibold">{(v as number).toLocaleString('fr-FR')}</span></div><Progress value={(v as number) * 10} tone="green" /></div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      )}

      <Modal open={newCamp} onClose={() => setNewCamp(false)} title="Préparer une campagne" subtitle="Le message part aux clients de la liste choisie ; chaque réponse arrive dans la messagerie."
        footer={<><button className="btn-ghost" onClick={() => setNewCamp(false)}>Annuler</button><button className="btn-primary" onClick={() => {
          setCampagnes((cs) => [{ id: 'CP-022', nom: 'Horaires des hubs pendant les fêtes', canal: 'WhatsApp', cible: 'Tous les clients actifs', envoyes: 0, ouverts: 0, reponses: 0, date: '2026-12-15', statut: 'Programmée' }, ...cs]);
          setNewCamp(false); setTab('campagnes'); notify('Campagne programmée pour le 15 décembre');
        }}><Send size={16} /> Programmer l’envoi</button></>}>
        <div className="space-y-4">
          <Field label="Nom de la campagne"><input className="m-input input" defaultValue="Horaires des hubs pendant les fêtes" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Canal"><select className="m-input input"><option>WhatsApp</option><option>E-mail</option><option>SMS</option></select></Field>
            <Field label="Liste de clients"><select className="m-input input"><option>Tous les clients actifs (118)</option><option>Mines & énergie (42)</option><option>Particuliers (36)</option></select></Field>
          </div>
          <Field label="Message"><textarea className="m-input input min-h-[110px]" defaultValue="BIM TRANS : nos hubs restent ouverts du 24 au 31 décembre de 8 h à 14 h. La permanence opérations reste joignable 24 h sur 24." /></Field>
          <Field label="Date d’envoi"><input type="date" className="m-input input" defaultValue="2026-12-15" /></Field>
          <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-600"><Users size={14} /> Les clients qui ont refusé les messages promotionnels sont retirés automatiquement.</div>
        </div>
      </Modal>
    </div>
  );
}
