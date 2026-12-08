import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Cotation, Dossier, Facture, Hub, Mouvement } from '../data/types';
import { ETAPES } from '../data/types';
import { COTATIONS, DOSSIERS, FACTURES, MOUVEMENTS } from '../data/mock';
import { TODAY } from './format';

interface State {
  dossiers: Dossier[];
  cotations: Cotation[];
  factures: Facture[];
  mouvements: Mouvement[];
}

interface Toast { id: number; text: string; tone: 'success' | 'info' | 'danger' }

interface Store extends State {
  user: { nom: string; role: string } | null;
  login: (nom: string, role: string) => void;
  logout: () => void;
  hub: Hub | 'Tous';
  setHub: (h: Hub | 'Tous') => void;
  advanceDossier: (id: string) => void;
  estimerDroits: (id: string, montant: number, detail: string) => void;
  toggleDoc: (id: string, doc: string) => void;
  addDossier: (d: Dossier) => void;
  addCotation: (c: Cotation) => void;
  updateCotation: (id: string, patch: Partial<Cotation>) => void;
  encaisser: (factureId: string, montant: number) => void;
  validerMouvement: (id: string) => void;
  resetDemo: () => void;
  toasts: Toast[];
  notify: (text: string, tone?: Toast['tone']) => void;
}

const KEY = 'bimtrans-erp-demo-v1';
const initial: State = { dossiers: DOSSIERS, cotations: COTATIONS, factures: FACTURES, mouvements: MOUVEMENTS };

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw) as State;
    } catch { /* ignore */ }
    return initial;
  });
  const [user, setUser] = useState<Store['user']>(() => {
    const raw = localStorage.getItem(KEY + '-user');
    return raw ? JSON.parse(raw) : null;
  });
  const [hub, setHub] = useState<Hub | 'Tous'>('Tous');
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(state)); }, [state]);

  const notify = (text: string, tone: Toast['tone'] = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  };

  const store = useMemo<Store>(() => ({
    ...state,
    user,
    login: (nom, role) => { const u = { nom, role }; setUser(u); localStorage.setItem(KEY + '-user', JSON.stringify(u)); },
    logout: () => { setUser(null); localStorage.removeItem(KEY + '-user'); },
    hub,
    setHub,
    advanceDossier: (id) => {
      setState((s) => ({
        ...s,
        dossiers: s.dossiers.map((d) => {
          if (d.id !== id || d.etape >= ETAPES.length - 1) return d;
          const etape = d.etape + 1;
          return {
            ...d,
            etape,
            statut: etape === ETAPES.length - 1 ? 'Clôturé' : 'En cours',
            alerte: undefined,
            historique: [{ date: TODAY.toISOString(), user: user?.nom ?? 'Utilisateur', action: `Étape validée : ${ETAPES[etape]}` }, ...d.historique],
          };
        }),
      }));
      notify('Étape validée — le client a été notifié par e-mail et WhatsApp');
    },
    estimerDroits: (id, montant, detail) => {
      setState((s) => ({
        ...s,
        dossiers: s.dossiers.map((d) => d.id !== id ? d : {
          ...d,
          droitsEstimes: montant,
          historique: [{ date: TODAY.toISOString(), user: user?.nom ?? 'Utilisateur', action: `Droits et taxes recalculés au simulateur : ${detail}` }, ...d.historique],
        }),
      }));
      notify(`Estimation des droits enregistrée dans le dossier ${id}`);
    },
    toggleDoc: (id, doc) => setState((s) => ({
      ...s,
      dossiers: s.dossiers.map((d) => d.id !== id ? d : { ...d, documents: d.documents.map((x) => x.name === doc ? { ...x, ok: !x.ok } : x) }),
    })),
    addDossier: (d) => { setState((s) => ({ ...s, dossiers: [d, ...s.dossiers] })); notify(`Dossier ${d.id} créé`); },
    addCotation: (c) => { setState((s) => ({ ...s, cotations: [c, ...s.cotations] })); notify(`Cotation ${c.id} enregistrée`); },
    updateCotation: (id, patch) => setState((s) => ({ ...s, cotations: s.cotations.map((c) => c.id === id ? { ...c, ...patch } : c) })),
    encaisser: (factureId, montant) => {
      setState((s) => ({
        ...s,
        factures: s.factures.map((f) => {
          if (f.id !== factureId) return f;
          const total = f.honoraires + f.debours + f.tva;
          const paye = Math.min(total, f.paye + montant);
          return { ...f, paye, statut: paye >= total ? 'Payée' : 'Partielle' };
        }),
      }));
      notify('Encaissement enregistré et rapproché');
    },
    validerMouvement: (id) => { setState((s) => ({ ...s, mouvements: s.mouvements.map((m) => m.id === id ? { ...m, valide: true } : m) })); notify('Dépense validée'); },
    resetDemo: () => { setState(initial); notify('Données de démonstration réinitialisées', 'info'); },
    toasts,
    notify,
  }), [state, user, hub, toasts]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('StoreProvider manquant');
  return s;
}
