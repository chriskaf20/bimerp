export type Hub = 'Kinshasa' | 'Lubumbashi' | 'Matadi' | 'Kasumbalesa' | 'Kolwezi';
export const HUBS: Hub[] = ['Kinshasa', 'Lubumbashi', 'Matadi', 'Kasumbalesa', 'Kolwezi'];

export type DossierType = 'Import' | 'Export' | 'Transit' | 'Admission temporaire';
export type Mode = 'Maritime' | 'Routier' | 'Aérien';
export type DossierStatus = 'En cours' | 'Alerte' | 'Bloqué' | 'Clôturé';

export const ETAPES = [
  'Ouverture du dossier',
  'Pré-alerte & documents',
  'FERI / Licence BCC',
  'Arrivée port / frontière',
  'Déclaration SYDONIA',
  'Liquidation DGDA',
  'Paiement des droits',
  'Inspection OCC',
  'Bon à enlever',
  'Livraison & clôture',
] as const;

export interface DocItem {
  name: string;
  ok: boolean;
  date?: string;
}

export interface HistoryItem {
  date: string;
  user: string;
  action: string;
}

export interface Dossier {
  id: string;
  client: string;
  type: DossierType;
  mode: Mode;
  corridor: string;
  hub: Hub;
  marchandise: string;
  conteneurs: string[];
  poids: number; // kg
  valeurCAF: number; // USD
  etape: number; // index in ETAPES
  statut: DossierStatus;
  ouverture: string;
  eta: string;
  declarant: string;
  honoraires: number;
  debours: number;
  droitsEstimes: number;
  franchiseFin?: string;
  alerte?: string;
  documents: DocItem[];
  historique: HistoryItem[];
}

export interface Client {
  id: string;
  nom: string;
  secteur: string;
  ville: string;
  contact: string;
  telephone: string;
  email: string;
  plafond: number;
  encours: number;
  depuis: string;
  segment: 'Grand compte' | 'PME' | 'Particulier';
}

export const ETAPES_IMMAT = [
  'Dédouané',
  'Contrôle technique',
  'Assurance',
  'Vignette',
  'Plaque DGI',
  'Carte rose',
  'Remis au client',
] as const;

export interface Vehicule {
  vin: string;
  marque: string;
  modele: string;
  annee: number;
  categorie: 'Véhicule léger' | 'Camion' | 'Engin lourd' | 'Bus';
  client: string;
  dossier: string;
  etape: number;
  plaque?: string;
  valeur: number;
  hub: Hub;
}

export type TruckStatus = 'En voyage' | 'Disponible' | 'Maintenance';
export interface Camion {
  plaque: string;
  modele: string;
  type: 'Tracteur' | 'Porte-char' | 'Plateau' | 'Citerne';
  statut: TruckStatus;
  chauffeur: string;
  km: number;
  hub: Hub;
  assurance: string;
  carteJaune: string;
  controleTechnique: string;
  prochaineRevision: number; // km
  consommation: number; // L/100km
}

export interface Voyage {
  id: string;
  camion: string;
  chauffeur: string;
  origine: string;
  destination: string;
  dossier: string;
  conteneur: string;
  depart: string;
  etaArrivee: string;
  progression: number;
  position: string;
  statut: 'En route' | 'Attente frontière' | 'Chargement' | 'Arrivé';
  fraisRoute: number;
  checkpoints: { lieu: string; date?: string; done: boolean }[];
}

export type QuoteStatus = 'Brouillon' | 'Envoyée' | 'Acceptée' | 'Refusée' | 'Expirée';
export interface Cotation {
  id: string;
  client: string;
  service: string;
  trajet: string;
  date: string;
  montant: number;
  statut: QuoteStatus;
  commercial: string;
  source: 'Site web' | 'Téléphone' | 'E-mail' | 'WhatsApp';
  /** Provision pour droits et taxes (simulateur), hors TVA, refacturée au réel */
  provision?: number;
  provisionLibelle?: string;
}

export type InvoiceStatus = 'Payée' | 'En attente' | 'Partielle' | 'En retard';
export interface Facture {
  id: string;
  client: string;
  dossier: string;
  emission: string;
  echeance: string;
  honoraires: number;
  debours: number;
  tva: number;
  paye: number;
  devise: 'USD' | 'CDF';
  statut: InvoiceStatus;
}

export interface CompteTresorerie {
  id: string;
  nom: string;
  type: 'Banque' | 'Caisse' | 'Mobile Money';
  devise: 'USD' | 'CDF';
  solde: number;
  hub: Hub;
}

export interface Mouvement {
  id: string;
  date: string;
  compte: string;
  libelle: string;
  categorie: string;
  montant: number; // + entrée, - sortie
  devise: 'USD' | 'CDF';
  dossier?: string;
  valide: boolean;
}

export interface Employe {
  matricule: string;
  nom: string;
  poste: string;
  departement: string;
  hub: Hub;
  entree: string;
  salaire: number;
  statut: 'Actif' | 'Congé' | 'Mission';
}
