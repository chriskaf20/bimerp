import { useStore } from './store';

export type RoleId = 'dg' | 'declarant' | 'comptable' | 'rh' | 'client';

export interface Profile {
  id: RoleId;
  nom: string;
  role: string;
  email: string;
  /** Matricule employé (profils internes) */
  matricule?: string;
  /** Société cliente (profil portail) */
  client?: string;
}

export const PROFILES: Profile[] = [
  { id: 'dg', nom: 'Christian Kasongo', role: 'Directeur Général', email: 'direction@bimtrans-sarl.cd', matricule: 'BT-0001' },
  { id: 'declarant', nom: 'Joël Mbuyi', role: 'Déclarant en douane', email: 'j.mbuyi@bimtrans-sarl.cd', matricule: 'BT-0007' },
  { id: 'comptable', nom: 'Aimée Lokondo', role: 'Chef comptable', email: 'a.lokondo@bimtrans-sarl.cd', matricule: 'BT-0021' },
  { id: 'rh', nom: 'Grâce Mavungu', role: 'Responsable RH', email: 'g.mavungu@bimtrans-sarl.cd', matricule: 'BT-0011' },
  { id: 'client', nom: 'Patrick Mwamba', role: 'Client · Lualaba Copper', email: 'logistique@lch-mining.cd', client: 'Lualaba Copper Holdings SA' },
];

/** Modules de l'ERP, identifiés par le premier segment de l'URL. */
export type Page =
  | '' | 'direction' | 'missions' | 'rapports'
  | 'dossiers' | 'simulateur' | 'logistique' | 'flotte' | 'vehicules'
  | 'relation-client' | 'cotations' | 'clients' | 'portail'
  | 'facturation' | 'tresorerie'
  | 'rh' | 'biens';

const TOUT: Page[] = ['', 'direction', 'missions', 'rapports', 'dossiers', 'simulateur', 'logistique', 'flotte', 'vehicules', 'relation-client', 'cotations', 'clients', 'portail', 'facturation', 'tresorerie', 'rh', 'biens'];

/** Modules visibles par rôle. Pour rh, biens, missions et direction, le contenu est en plus filtré dans la page. */
export const ACCESS: Record<RoleId, Page[]> = {
  dg: TOUT,
  declarant: ['', 'dossiers', 'simulateur', 'logistique', 'flotte', 'vehicules', 'relation-client', 'missions', 'rh', 'biens'],
  comptable: ['', 'facturation', 'tresorerie', 'simulateur', 'cotations', 'clients', 'rapports', 'direction', 'missions', 'rh', 'biens'],
  rh: ['rh', 'biens', 'direction', 'missions'],
  client: ['portail'],
};

/** Droits fins à l'intérieur des pages. */
export type Perm =
  | 'finance'          // chiffre d'affaires, créances au tableau de bord
  | 'direction.full'   // documents confidentiels, parapheur, courrier, échéances
  | 'rh.full'          // dossiers du personnel, congés de tous, recrutement, évaluations
  | 'rh.paie'          // onglet paie et salaires
  | 'biens.full'       // tout le parc, valeurs, validation des demandes
  | 'missions.all';    // toutes les missions et tous les objectifs

const PERMS: Record<Perm, RoleId[]> = {
  finance: ['dg', 'comptable'],
  'direction.full': ['dg'],
  'rh.full': ['dg', 'rh'],
  'rh.paie': ['dg', 'rh', 'comptable'],
  'biens.full': ['dg', 'rh'],
  'missions.all': ['dg'],
};

export function profileOf(user: { nom: string; role: string } | null): Profile {
  return PROFILES.find((p) => p.nom === user?.nom && p.role === user?.role) ?? PROFILES.find((p) => p.role === user?.role) ?? PROFILES[0];
}

export function useAccess() {
  const { user } = useStore();
  const profile = profileOf(user);
  const role = profile.id;
  return {
    profile,
    role,
    pages: ACCESS[role],
    canSee: (page: string) => ACCESS[role].includes(page as Page),
    can: (perm: Perm) => PERMS[perm].includes(role),
    home: '/' + ACCESS[role][0],
  };
}
