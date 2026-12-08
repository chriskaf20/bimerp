import type { Hub } from './types';

/* ================================================================== */
/* RH                                                                  */
/* ================================================================== */

export interface Conge {
  id: string; matricule: string; nom: string; type: 'Congé annuel' | 'Maladie' | 'Circonstance' | 'Maternité' | 'Sans solde';
  du: string; au: string; jours: number; statut: 'En attente' | 'Approuvé' | 'Refusé'; motif: string;
}
export const CONGES: Conge[] = [
  { id: 'CG-26-118', matricule: 'BT-0021', nom: 'Aimée Lokondo', type: 'Congé annuel', du: '2026-12-01', au: '2026-12-14', jours: 12, statut: 'Approuvé', motif: 'Congé annuel 2026' },
  { id: 'CG-26-121', matricule: 'BT-0009', nom: 'Esther Kalala', type: 'Congé annuel', du: '2026-12-21', au: '2027-01-03', jours: 10, statut: 'En attente', motif: 'Fêtes de fin d’année en famille' },
  { id: 'CG-26-122', matricule: 'BT-0033', nom: 'Gaston Mpiana', type: 'Circonstance', du: '2026-12-10', au: '2026-12-12', jours: 3, statut: 'En attente', motif: 'Mariage d’un enfant' },
  { id: 'CG-26-123', matricule: 'BT-0015', nom: 'Nadine Mukendi', type: 'Maladie', du: '2026-12-03', au: '2026-12-05', jours: 3, statut: 'Approuvé', motif: 'Certificat médical joint' },
  { id: 'CG-26-124', matricule: 'BT-0036', nom: 'Sylvie Nzuzi', type: 'Congé annuel', du: '2027-01-05', au: '2027-01-16', jours: 10, statut: 'En attente', motif: 'Congé annuel' },
  { id: 'CG-26-097', matricule: 'BT-0007', nom: 'Joël Mbuyi', type: 'Congé annuel', du: '2026-08-10', au: '2026-08-21', jours: 10, statut: 'Approuvé', motif: 'Congé annuel 2026, première partie' },
  { id: 'CG-26-109', matricule: 'BT-0019', nom: 'Michel Lubaki', type: 'Sans solde', du: '2026-11-17', au: '2026-11-19', jours: 3, statut: 'Refusé', motif: 'Période de clôture commerciale' },
];

export const SOLDES_CONGES: Record<string, { acquis: number; pris: number }> = {
  'BT-0001': { acquis: 26, pris: 8 }, 'BT-0004': { acquis: 22, pris: 14 }, 'BT-0007': { acquis: 24, pris: 10 }, 'BT-0009': { acquis: 21, pris: 6 },
  'BT-0012': { acquis: 22, pris: 18 }, 'BT-0015': { acquis: 19, pris: 9 }, 'BT-0016': { acquis: 21, pris: 12 }, 'BT-0019': { acquis: 18, pris: 7 },
  'BT-0021': { acquis: 24, pris: 20 }, 'BT-0024': { acquis: 18, pris: 4 }, 'BT-0025': { acquis: 18, pris: 6 }, 'BT-0027': { acquis: 21, pris: 11 },
  'BT-0029': { acquis: 22, pris: 9 }, 'BT-0031': { acquis: 19, pris: 5 }, 'BT-0033': { acquis: 25, pris: 13 }, 'BT-0036': { acquis: 16, pris: 3 }, 'BT-0011': { acquis: 23, pris: 9 },
};

/** Présences de la semaine : P présent, M mission, C congé, A absent, R retard */
export const PRESENCES: Record<string, string[]> = {
  'BT-0001': ['P', 'P', 'P', 'P', 'P', 'P'], 'BT-0004': ['P', 'P', 'R', 'P', 'P', 'P'], 'BT-0007': ['P', 'P', 'P', 'P', 'P', 'P'],
  'BT-0009': ['P', 'P', 'P', 'M', 'M', 'P'], 'BT-0012': ['M', 'M', 'M', 'M', 'M', 'M'], 'BT-0015': ['C', 'C', 'C', 'P', 'P', 'P'],
  'BT-0016': ['P', 'P', 'P', 'P', 'R', 'P'], 'BT-0019': ['P', 'M', 'M', 'P', 'P', 'P'], 'BT-0021': ['C', 'C', 'C', 'C', 'C', 'C'],
  'BT-0024': ['M', 'M', 'M', 'M', 'M', 'M'], 'BT-0025': ['M', 'M', 'M', 'M', 'M', 'M'], 'BT-0027': ['M', 'M', 'M', 'M', 'M', 'M'],
  'BT-0029': ['P', 'P', 'M', 'M', 'M', 'M'], 'BT-0031': ['M', 'M', 'M', 'M', 'M', 'M'], 'BT-0033': ['P', 'P', 'A', 'P', 'P', 'P'],
  'BT-0036': ['P', 'P', 'P', 'P', 'P', 'P'], 'BT-0011': ['P', 'P', 'P', 'P', 'P', 'P'],
};

export interface Candidat { id: string; nom: string; poste: string; hub: Hub; etape: 'Candidature' | 'Présélection' | 'Entretien' | 'Test pratique' | 'Offre'; note: number; source: string; date: string }
export const CANDIDATS: Candidat[] = [
  { id: 'RC-071', nom: 'Benjamin Kalombo', poste: 'Déclarant en douane', hub: 'Kasumbalesa', etape: 'Entretien', note: 4, source: 'Recommandation', date: '2026-11-28' },
  { id: 'RC-072', nom: 'Prisca Mbombo', poste: 'Déclarant en douane', hub: 'Kasumbalesa', etape: 'Test pratique', note: 5, source: 'LinkedIn', date: '2026-11-25' },
  { id: 'RC-073', nom: 'Jonathan Ngandu', poste: 'Chauffeur poids lourd', hub: 'Lubumbashi', etape: 'Candidature', note: 3, source: 'Affichage hub', date: '2026-12-04' },
  { id: 'RC-074', nom: 'Rebecca Tshilombo', poste: 'Assistante comptable', hub: 'Kinshasa', etape: 'Offre', note: 5, source: 'Site web', date: '2026-11-15' },
  { id: 'RC-075', nom: 'Daniel Kibwe', poste: 'Chauffeur poids lourd', hub: 'Lubumbashi', etape: 'Présélection', note: 4, source: 'Affichage hub', date: '2026-12-02' },
  { id: 'RC-076', nom: 'Laetitia Mujinga', poste: 'Agent de transit', hub: 'Matadi', etape: 'Présélection', note: 3, source: 'Site web', date: '2026-12-01' },
  { id: 'RC-077', nom: 'Samuel Kabongo', poste: 'Chauffeur poids lourd', hub: 'Lubumbashi', etape: 'Entretien', note: 4, source: 'Recommandation', date: '2026-11-30' },
  { id: 'RC-078', nom: 'Gloria Nsenga', poste: 'Agent de transit', hub: 'Matadi', etape: 'Candidature', note: 2, source: 'E-mail', date: '2026-12-05' },
];

export interface Formation { id: string; titre: string; organisme: string; date: string; participants: number; duree: string; statut: 'Planifiée' | 'En cours' | 'Terminée'; cout: number }
export const FORMATIONS: Formation[] = [
  { id: 'FM-26-14', titre: 'SYDONIA World — déclarations avancées', organisme: 'Formateur agréé DGDA', date: '2026-12-15', participants: 6, duree: '3 jours', statut: 'Planifiée', cout: 1800 },
  { id: 'FM-26-13', titre: 'Transport de matières dangereuses (ADR)', organisme: 'Centre de formation routière', date: '2026-11-24', participants: 4, duree: '5 jours', statut: 'Terminée', cout: 2400 },
  { id: 'FM-26-12', titre: 'Conduite défensive poids lourds', organisme: 'Interne — chef d’atelier', date: '2026-12-08', participants: 9, duree: '1 jour', statut: 'En cours', cout: 300 },
  { id: 'FM-26-11', titre: 'Excel pour la facturation', organisme: 'Interne — finance', date: '2026-10-30', participants: 5, duree: '2 jours', statut: 'Terminée', cout: 0 },
  { id: 'FM-26-15', titre: 'Premiers secours sur la route', organisme: 'Croix-Rouge RDC', date: '2027-01-20', participants: 12, duree: '2 jours', statut: 'Planifiée', cout: 900 },
];

export interface Evaluation { matricule: string; nom: string; periode: string; objectifs: number; competences: number; global: number; statut: 'À faire' | 'En cours' | 'Validée' }
export const EVALUATIONS: Evaluation[] = [
  { matricule: 'BT-0007', nom: 'Joël Mbuyi', periode: 'Année 2026', objectifs: 92, competences: 88, global: 90, statut: 'Validée' },
  { matricule: 'BT-0009', nom: 'Esther Kalala', periode: 'Année 2026', objectifs: 85, competences: 90, global: 87, statut: 'En cours' },
  { matricule: 'BT-0015', nom: 'Nadine Mukendi', periode: 'Année 2026', objectifs: 78, competences: 82, global: 80, statut: 'En cours' },
  { matricule: 'BT-0019', nom: 'Michel Lubaki', periode: 'Année 2026', objectifs: 96, competences: 84, global: 91, statut: 'Validée' },
  { matricule: 'BT-0024', nom: 'Héritier Banza', periode: 'Année 2026', objectifs: 0, competences: 0, global: 0, statut: 'À faire' },
  { matricule: 'BT-0033', nom: 'Gaston Mpiana', periode: 'Année 2026', objectifs: 81, competences: 93, global: 86, statut: 'Validée' },
];

export const CONTRATS: Record<string, { type: 'CDI' | 'CDD' | 'Stage'; fin?: string; periodeEssai?: string }> = {
  'BT-0001': { type: 'CDI' }, 'BT-0004': { type: 'CDI' }, 'BT-0007': { type: 'CDI' }, 'BT-0009': { type: 'CDI' }, 'BT-0012': { type: 'CDI' },
  'BT-0015': { type: 'CDI' }, 'BT-0016': { type: 'CDI' }, 'BT-0019': { type: 'CDD', fin: '2027-02-28' }, 'BT-0021': { type: 'CDI' },
  'BT-0024': { type: 'CDI' }, 'BT-0025': { type: 'CDD', fin: '2026-12-31' }, 'BT-0027': { type: 'CDI' }, 'BT-0029': { type: 'CDI' },
  'BT-0031': { type: 'CDD', fin: '2027-03-31' }, 'BT-0033': { type: 'CDI' }, 'BT-0036': { type: 'CDD', fin: '2027-04-16', periodeEssai: '—' }, 'BT-0011': { type: 'CDI' },
};

/* ================================================================== */
/* Logistique & entrepôt                                               */
/* ================================================================== */

export interface StockItem { id: string; client: string; dossier: string; designation: string; emplacement: string; colis: number; poids: number; entree: string; jours: number; etat: 'Bon' | 'Endommagé' | 'À inspecter' }
export const STOCK: StockItem[] = [
  { id: 'EN-4410', client: 'Mwana Distribution SARL', dossier: 'BT-IMP-26-0440', designation: 'Réfrigérateurs (cartons)', emplacement: 'Kinshasa · A-03', colis: 120, poids: 9800, entree: '2026-12-06', jours: 1, etat: 'Bon' },
  { id: 'EN-4406', client: 'Tshala Pharma Distribution', dossier: 'BT-IMP-26-0427', designation: 'Produits pharmaceutiques (froid 2–8 °C)', emplacement: 'Kinshasa · Chambre froide CF-1', colis: 46, poids: 1850, entree: '2026-12-04', jours: 3, etat: 'Bon' },
  { id: 'EN-4398', client: 'Kivu Agro Import SARL', dossier: 'BT-IMP-26-0433', designation: 'Riz 25 kg', emplacement: 'Matadi · B-11', colis: 9600, poids: 240000, entree: '2026-11-30', jours: 7, etat: 'Bon' },
  { id: 'EN-4391', client: 'Groupe Ngoy Motors', dossier: 'BT-VEH-26-0425', designation: 'Toyota Land Cruiser 79 (×6)', emplacement: 'Lubumbashi · Parc véhicules P-2', colis: 6, poids: 15600, entree: '2026-11-27', jours: 10, etat: 'Bon' },
  { id: 'EN-4387', client: 'Haut-Katanga Énergie', dossier: 'BT-IMP-26-0401', designation: 'Câbles moyenne tension (tourets)', emplacement: 'Lubumbashi · Aire ext. E-4', colis: 14, poids: 22400, entree: '2026-11-21', jours: 16, etat: 'À inspecter' },
  { id: 'EN-4380', client: 'Congo Bâtiment & Travaux', dossier: 'BT-IMP-26-0398', designation: 'Carrelage & sanitaires', emplacement: 'Kinshasa · A-07', colis: 310, poids: 18600, entree: '2026-11-14', jours: 23, etat: 'Endommagé' },
];

export const ZONES = [
  { zone: 'Kinshasa — magasin couvert', capacite: 2400, occupe: 1710 },
  { zone: 'Kinshasa — chambre froide', capacite: 60, occupe: 46 },
  { zone: 'Matadi — magasin sous douane', capacite: 3200, occupe: 2850 },
  { zone: 'Lubumbashi — parc véhicules', capacite: 80, occupe: 41 },
  { zone: 'Lubumbashi — aire extérieure', capacite: 1800, occupe: 920 },
  { zone: 'Kasumbalesa — parking camions', capacite: 45, occupe: 38 },
];

export interface ConteneurSuivi { numero: string; type: '20\'' | '40\'' | '40\' HC' | 'Flat rack'; armateur: string; dossier: string; client: string; position: string; franchiseFin: string; restitution: string; statut: 'Au port' | 'En transit' | 'Chez le client' | 'Vide à restituer' | 'Restitué'; surestarieJour: number;
  /** Date à laquelle le conteneur doit être rendu vide à l'armateur selon le plan actuel */
  sortiePrevue: string;
  /** Ce qui retient le conteneur, en clair */
  cause?: string }
export const CONTENEURS: ConteneurSuivi[] = [
  { numero: 'CMAU 771025-3', type: '20\'', armateur: 'CMA CGM', dossier: 'BT-IMP-26-0421', client: 'Congo Bâtiment & Travaux', position: 'Port de Matadi', franchiseFin: '2026-12-08', restitution: 'Dépôt vides Matadi', statut: 'Au port', surestarieJour: 45, sortiePrevue: '2026-12-13', cause: 'Provision pour droits non reçue' },
  { numero: 'CMAU 771031-9', type: '20\'', armateur: 'CMA CGM', dossier: 'BT-IMP-26-0421', client: 'Congo Bâtiment & Travaux', position: 'Port de Matadi', franchiseFin: '2026-12-08', restitution: 'Dépôt vides Matadi', statut: 'Au port', surestarieJour: 45, sortiePrevue: '2026-12-13', cause: 'Provision pour droits non reçue' },
  { numero: 'CMAU 771044-2', type: "20'",armateur: 'CMA CGM', dossier: 'BT-IMP-26-0421', client: 'Congo Bâtiment & Travaux', position: 'Port de Matadi', franchiseFin: '2026-12-08', restitution: 'Dépôt vides Matadi', statut: 'Au port', surestarieJour: 45, sortiePrevue: '2026-12-13', cause: 'Provision pour droits non reçue' },
  { numero: 'CMAU 771058-1', type: "20'",armateur: 'CMA CGM', dossier: 'BT-IMP-26-0421', client: 'Congo Bâtiment & Travaux', position: 'Port de Matadi', franchiseFin: '2026-12-08', restitution: 'Dépôt vides Matadi', statut: 'Au port', surestarieJour: 45, sortiePrevue: '2026-12-13', cause: 'Provision pour droits non reçue' },
  { numero: 'HLXU 345527-3', type: "40' HC",armateur: 'Hapag-Lloyd', dossier: 'BT-IMP-26-0433', client: 'Kivu Agro Import SARL', position: 'Entrepôt client — Masina, Kinshasa', franchiseFin: '2026-12-01', restitution: 'Dépôt vides Kinshasa', statut: 'Chez le client', surestarieJour: 55, sortiePrevue: '2026-12-12', cause: 'Dépotage non terminé chez le client' },
  { numero: 'MSCU 482193-0', type: '40\'', armateur: 'MSC', dossier: 'BT-IMP-26-0418', client: 'Lualaba Copper Holdings SA', position: 'Kapiri Mposhi (ZM)', franchiseFin: '2026-12-14', restitution: 'Dépôt vides Lubumbashi', statut: 'En transit', surestarieJour: 60, sortiePrevue: '2026-12-15', cause: 'Attente prévue à Kasumbalesa' },
  { numero: 'MSCU 482207-4', type: '40\'', armateur: 'MSC', dossier: 'BT-IMP-26-0418', client: 'Lualaba Copper Holdings SA', position: 'Kapiri Mposhi (ZM)', franchiseFin: '2026-12-14', restitution: 'Dépôt vides Lubumbashi', statut: 'En transit', surestarieJour: 60, sortiePrevue: '2026-12-15', cause: 'Attente prévue à Kasumbalesa' },
  { numero: 'HLXU 345511-0', type: '40\' HC', armateur: 'Hapag-Lloyd', dossier: 'BT-IMP-26-0433', client: 'Kivu Agro Import SARL', position: 'Magasin Matadi B-11', franchiseFin: '2026-12-16', restitution: 'Dépôt vides Matadi', statut: 'Vide à restituer', surestarieJour: 55, sortiePrevue: '2026-12-07' },
  { numero: 'TGHU 662094-8', type: '20\'', armateur: 'Maersk', dossier: 'BT-IMP-26-0440', client: 'Mwana Distribution SARL', position: 'RN1 — Kasangulu', franchiseFin: '2026-12-10', restitution: 'Dépôt vides Kinshasa', statut: 'En transit', surestarieJour: 40, sortiePrevue: '2026-12-09' },
  { numero: 'MSCU 451092-1', type: '20\'', armateur: 'MSC', dossier: 'BT-IMP-26-0412', client: 'Groupe Ngoy Motors', position: 'Dépôt vides Lubumbashi', franchiseFin: '2026-11-20', restitution: 'Dépôt vides Lubumbashi', statut: 'Restitué', surestarieJour: 40, sortiePrevue: '2026-11-18' },
  { numero: 'MAEU 900412-6', type: '40\'', armateur: 'Maersk', dossier: 'BT-IMP-26-0432', client: 'Haut-Katanga Énergie', position: 'En mer — Durban J-6', franchiseFin: '2026-12-30', restitution: 'Dépôt vides Lubumbashi', statut: 'En transit', surestarieJour: 60, sortiePrevue: '2026-12-27' },
];

export interface Livraison { id: string; date: string; heure: string; type: 'Enlèvement' | 'Livraison' | 'Restitution vide'; lieu: string; client: string; dossier: string; vehicule: string; chauffeur: string; statut: 'Planifiée' | 'En cours' | 'Faite' }
export const PLANNING: Livraison[] = [
  { id: 'PL-901', date: '2026-12-07', heure: '07:30', type: 'Enlèvement', lieu: 'Port de Matadi — quai 3', client: 'Kivu Agro Import SARL', dossier: 'BT-IMP-26-0433', vehicule: '7718 BK 01', chauffeur: 'Glody Mavungu', statut: 'Faite' },
  { id: 'PL-902', date: '2026-12-07', heure: '11:00', type: 'Livraison', lieu: 'Entrepôt client — Limete, Kinshasa', client: 'Mwana Distribution SARL', dossier: 'BT-IMP-26-0440', vehicule: '7725 BK 01', chauffeur: 'Cédric Nsimba', statut: 'En cours' },
  { id: 'PL-903', date: '2026-12-07', heure: '15:00', type: 'Restitution vide', lieu: 'Dépôt vides Matadi', client: 'Kivu Agro Import SARL', dossier: 'BT-IMP-26-0433', vehicule: '7718 BK 01', chauffeur: 'Glody Mavungu', statut: 'Planifiée' },
  { id: 'PL-904', date: '2026-12-08', heure: '08:00', type: 'Livraison', lieu: 'Site minier — Kolwezi', client: 'Lualaba Copper Holdings SA', dossier: 'BT-TRA-26-0446', vehicule: '4450 AC 22', chauffeur: 'Bienvenu Ilunga', statut: 'Planifiée' },
  { id: 'PL-905', date: '2026-12-08', heure: '09:30', type: 'Enlèvement', lieu: 'Aéroport de Lubumbashi — fret', client: 'Haut-Katanga Énergie', dossier: 'BT-IMP-26-0444', vehicule: '4438 AC 22', chauffeur: 'Didier Mutombo', statut: 'Planifiée' },
  { id: 'PL-906', date: '2026-12-09', heure: '07:00', type: 'Livraison', lieu: 'Chantier — Kolwezi', client: 'Congo Bâtiment & Travaux', dossier: 'BT-AT-26-0441', vehicule: '4442 AC 22', chauffeur: 'Junior Kayembe', statut: 'Planifiée' },
  { id: 'PL-907', date: '2026-12-10', heure: '10:00', type: 'Livraison', lieu: 'Concession — Lubumbashi centre', client: 'Groupe Ngoy Motors', dossier: 'BT-VEH-26-0425', vehicule: '4438 AC 22', chauffeur: 'Didier Mutombo', statut: 'Planifiée' },
];

export interface SousTraitant { nom: string; service: string; corridor: string; camions: number; tarif: string; note: number; voyages: number; retard: number; contrat: string }
export const SOUS_TRAITANTS: SousTraitant[] = [
  { nom: 'Trans-Katanga Haulage', service: 'Transport routier', corridor: 'Durban → Lubumbashi', camions: 24, tarif: '$4 950 / 40\'', note: 4.5, voyages: 38, retard: 8, contrat: '2027-06-30' },
  { nom: 'Copperway Logistics', service: 'Transport routier', corridor: 'Dar es Salaam → Lubumbashi', camions: 15, tarif: '$5 300 / 40\'', note: 4.1, voyages: 21, retard: 14, contrat: '2027-03-31' },
  { nom: 'Bas-Congo Manutention', service: 'Manutention portuaire', corridor: 'Matadi', camions: 0, tarif: '$380 / conteneur', note: 4.3, voyages: 112, retard: 5, contrat: '2027-12-31' },
  { nom: 'Escorte Sud Sécurité', service: 'Escorte convois', corridor: 'Kasumbalesa → Kolwezi', camions: 6, tarif: '$650 / convoi', note: 4.7, voyages: 17, retard: 0, contrat: '2027-01-31' },
];

/* ================================================================== */
/* Relation client & marketing                                         */
/* ================================================================== */

export type Canal = 'WhatsApp' | 'E-mail' | 'Appel' | 'Visite' | 'Portail';
export interface Message { de: 'client' | 'bim'; auteur: string; texte: string; heure: string }
export interface Conversation { id: string; client: string; contact: string; canal: Canal; sujet: string; dossier?: string; nonLus: number; derniere: string; statut: 'Ouverte' | 'En attente client' | 'Résolue'; messages: Message[] }
export const CONVERSATIONS: Conversation[] = [
  { id: 'CV-301', client: 'Congo Bâtiment & Travaux', contact: 'Sarah Ilunga', canal: 'WhatsApp', sujet: 'Ciment — risque de surestaries', dossier: 'BT-IMP-26-0421', nonLus: 2, derniere: '10:12', statut: 'Ouverte', messages: [
    { de: 'client', auteur: 'Sarah Ilunga', texte: 'Bonjour, la franchise de nos 4 conteneurs se termine demain. Où en est la déclaration ?', heure: '09:48' },
    { de: 'bim', auteur: 'Joël Mbuyi', texte: 'Bonjour Madame Ilunga. La déclaration est prête, il nous manque la provision pour payer les droits (31 900 USD).', heure: '09:55' },
    { de: 'client', auteur: 'Sarah Ilunga', texte: 'Le virement part ce matin. Pouvez-vous demander une prolongation de franchise à CMA CGM ?', heure: '10:08' },
    { de: 'client', auteur: 'Sarah Ilunga', texte: 'Merci de me confirmer avant midi.', heure: '10:12' },
  ] },
  { id: 'CV-300', client: 'Lualaba Copper Holdings SA', contact: 'Patrick Mwamba', canal: 'E-mail', sujet: 'Planning de livraison à Kolwezi', dossier: 'BT-IMP-26-0418', nonLus: 1, derniere: '08:31', statut: 'Ouverte', messages: [
    { de: 'client', auteur: 'Patrick Mwamba', texte: 'Pouvez-vous confirmer l’arrivée des deux conteneurs à Kolwezi pour le 11 décembre ? Notre équipe de montage est réservée.', heure: '08:31' },
  ] },
  { id: 'CV-298', client: 'Groupe Ngoy Motors', contact: 'Didier Ngoy', canal: 'Appel', sujet: 'Plaques des Land Cruiser', dossier: 'BT-VEH-26-0425', nonLus: 0, derniere: 'Hier', statut: 'En attente client', messages: [
    { de: 'bim', auteur: 'Sylvie Nzuzi', texte: 'Compte rendu d’appel : 2 plaques prêtes, 4 en cours à la DGI. Le client doit fournir 2 copies de procuration signées.', heure: 'Hier 16:20' },
  ] },
  { id: 'CV-296', client: 'Tshala Pharma Distribution', contact: 'Grâce Tshala', canal: 'Portail', sujet: 'Demande d’attestation de livraison', dossier: 'BT-IMP-26-0427', nonLus: 0, derniere: 'Hier', statut: 'Résolue', messages: [
    { de: 'client', auteur: 'Grâce Tshala', texte: 'Merci de déposer l’attestation de livraison sur le portail.', heure: 'Hier 11:02' },
    { de: 'bim', auteur: 'Nadine Mukendi', texte: 'C’est fait, le document est disponible dans votre espace.', heure: 'Hier 11:40' },
  ] },
  { id: 'CV-293', client: 'Mines de Kipushi (prospect)', contact: 'Arnaud Kitenge', canal: 'Visite', sujet: 'Présentation des services transit', nonLus: 0, derniere: '04 déc.', statut: 'En attente client', messages: [
    { de: 'bim', auteur: 'Rose Kanku', texte: 'Visite au siège du prospect : besoin de 40 camions/mois vers Dar es Salaam. Cotation CT-26-0611 envoyée.', heure: '04 déc. 15:00' },
  ] },
];

export interface Prospect { id: string; societe: string; secteur: string; contact: string; besoin: string; valeur: number; etape: 'Nouveau' | 'Qualifié' | 'Proposition' | 'Négociation' | 'Gagné'; prochaine: string; commercial: string; source: string }
export const PROSPECTS: Prospect[] = [
  { id: 'PR-140', societe: 'Mines de Kipushi', secteur: 'Mines', contact: 'Arnaud Kitenge', besoin: 'Export concentré de zinc vers Dar', valeur: 480000, etape: 'Proposition', prochaine: 'Relance le 09 déc.', commercial: 'Rose Kanku', source: 'Site web' },
  { id: 'PR-141', societe: 'Brasserie du Fleuve', secteur: 'Boissons', contact: 'Hélène Mavinga', besoin: 'Import de malt — 12 conteneurs/mois', valeur: 156000, etape: 'Négociation', prochaine: 'Rendez-vous le 10 déc.', commercial: 'Rose Kanku', source: 'Salon' },
  { id: 'PR-142', societe: 'Lomami Solar', secteur: 'Énergie', contact: 'Yannick Kasanda', besoin: 'Panneaux solaires, dédouanement', valeur: 64000, etape: 'Qualifié', prochaine: 'Appel le 08 déc.', commercial: 'Michel Lubaki', source: 'Recommandation' },
  { id: 'PR-143', societe: 'Kasai Agro Export', secteur: 'Agriculture', contact: 'Ruth Mbuyamba', besoin: 'Export café vers Anvers', valeur: 38000, etape: 'Nouveau', prochaine: 'Premier contact', commercial: 'Rose Kanku', source: 'WhatsApp' },
  { id: 'PR-144', societe: 'Clinique Ngaliema Plus', secteur: 'Santé', contact: 'Dr Paul Nkoy', besoin: 'Équipement médical, fret aérien', valeur: 42000, etape: 'Qualifié', prochaine: 'Devis à envoyer', commercial: 'Rose Kanku', source: 'Site web' },
  { id: 'PR-145', societe: 'Likasi Ciment', secteur: 'BTP', contact: 'Jean Kalenga', besoin: 'Transport clinker Kasumbalesa', valeur: 210000, etape: 'Gagné', prochaine: 'Contrat signé', commercial: 'Michel Lubaki', source: 'Recommandation' },
  { id: 'PR-146', societe: 'Tanganyika Fisheries', secteur: 'Agroalimentaire', contact: 'Moïse Bulambo', besoin: 'Chaîne du froid Kalemie', valeur: 27000, etape: 'Nouveau', prochaine: 'Qualification', commercial: 'Michel Lubaki', source: 'E-mail' },
];

export interface Campagne { id: string; nom: string; canal: 'E-mail' | 'WhatsApp' | 'SMS'; cible: string; envoyes: number; ouverts: number; reponses: number; date: string; statut: 'Brouillon' | 'Programmée' | 'Envoyée' }
export const CAMPAGNES: Campagne[] = [
  { id: 'CP-018', nom: 'Nouveaux tarifs corridor Sud 2027', canal: 'E-mail', cible: 'Clients mines & énergie', envoyes: 42, ouverts: 31, reponses: 9, date: '2026-12-02', statut: 'Envoyée' },
  { id: 'CP-019', nom: 'Rappel : fermeture des frontières pendant les fêtes', canal: 'WhatsApp', cible: 'Tous les clients actifs', envoyes: 118, ouverts: 104, reponses: 22, date: '2026-12-05', statut: 'Envoyée' },
  { id: 'CP-020', nom: 'Immatriculation clé en main — offre particuliers', canal: 'SMS', cible: 'Particuliers Kinshasa', envoyes: 0, ouverts: 0, reponses: 0, date: '2026-12-12', statut: 'Programmée' },
  { id: 'CP-021', nom: 'Vœux 2027 et bilan de l’année', canal: 'E-mail', cible: 'Tous les clients', envoyes: 0, ouverts: 0, reponses: 0, date: '2026-12-28', statut: 'Brouillon' },
];

export interface Reclamation { id: string; client: string; dossier: string; objet: string; gravite: 'Basse' | 'Moyenne' | 'Haute'; ouverte: string; responsable: string; statut: 'Ouverte' | 'En traitement' | 'Clôturée' }
export const RECLAMATIONS: Reclamation[] = [
  { id: 'RL-044', client: 'Congo Bâtiment & Travaux', dossier: 'BT-IMP-26-0398', objet: '18 cartons de carrelage cassés à la livraison', gravite: 'Haute', ouverte: '2026-11-26', responsable: 'Christian Kabila', statut: 'En traitement' },
  { id: 'RL-045', client: 'Haut-Katanga Énergie', dossier: 'BT-IMP-26-0401', objet: 'Facture reçue sans les quittances DGDA', gravite: 'Moyenne', ouverte: '2026-12-01', responsable: 'Aimée Lokondo', statut: 'Ouverte' },
  { id: 'RL-043', client: 'Kivu Agro Import SARL', dossier: 'BT-IMP-26-0390', objet: 'Retard de 3 jours sur la livraison', gravite: 'Basse', ouverte: '2026-11-18', responsable: 'Joël Mbuyi', statut: 'Clôturée' },
];

export const SATISFACTION = { score: 8.4, reponses: 37, promoteurs: 62, detracteurs: 8 };

/* ================================================================== */
/* Biens & équipements                                                 */
/* ================================================================== */

export type CategorieBien = 'Ordinateur portable' | 'Ordinateur fixe' | 'Téléphone' | 'Imprimante' | 'Réseau' | 'Mobilier' | 'Véhicule de service' | 'Groupe électrogène' | 'Climatisation' | 'Équipement terrain';
export interface Bien { code: string; designation: string; categorie: CategorieBien; marque: string; serie: string; affecte: string; hub: Hub; achat: string; valeur: number; dureeAmort: number; etat: 'Neuf' | 'Bon' | 'À réparer' | 'Hors service'; garantie?: string; os?: 'Windows' | 'macOS' | 'Android' | 'iOS' }
export const BIENS: Bien[] = [
  { code: 'IT-0101', designation: 'Ordinateur portable 14"', categorie: 'Ordinateur portable', marque: 'Dell Latitude 5440', serie: 'DL5440-7HX2Q', affecte: 'Christian Kasongo', hub: 'Kinshasa', achat: '2025-02-10', valeur: 1450, dureeAmort: 3, etat: 'Bon', garantie: '2028-02-10', os: 'Windows' },
  { code: 'IT-0102', designation: 'Ordinateur portable 13"', categorie: 'Ordinateur portable', marque: 'Apple MacBook Air M3', serie: 'C02MBA3-K21', affecte: 'Rose Kanku', hub: 'Kinshasa', achat: '2025-06-02', valeur: 1390, dureeAmort: 3, etat: 'Bon', garantie: '2026-06-02', os: 'macOS' },
  { code: 'IT-0105', designation: 'Ordinateur portable 15"', categorie: 'Ordinateur portable', marque: 'HP ProBook 450 G10', serie: 'HP450-5CG34', affecte: 'Joël Mbuyi', hub: 'Matadi', achat: '2024-09-15', valeur: 980, dureeAmort: 3, etat: 'Bon', garantie: '2027-09-15', os: 'Windows' },
  { code: 'IT-0106', designation: 'Ordinateur portable 15"', categorie: 'Ordinateur portable', marque: 'HP ProBook 450 G10', serie: 'HP450-5CG41', affecte: 'Esther Kalala', hub: 'Lubumbashi', achat: '2024-09-15', valeur: 980, dureeAmort: 3, etat: 'À réparer', garantie: '2027-09-15', os: 'Windows' },
  { code: 'IT-0108', designation: 'Ordinateur fixe + écran 24"', categorie: 'Ordinateur fixe', marque: 'Lenovo ThinkCentre M70q', serie: 'LNM70Q-PF3', affecte: 'Aimée Lokondo', hub: 'Kinshasa', achat: '2023-03-20', valeur: 860, dureeAmort: 4, etat: 'Bon', os: 'Windows' },
  { code: 'IT-0109', designation: 'Ordinateur portable 14"', categorie: 'Ordinateur portable', marque: 'Dell Latitude 3440', serie: 'DL3440-7HQ2', affecte: 'Grâce Mavungu', hub: 'Kinshasa', achat: '2025-03-10', valeur: 890, dureeAmort: 3, etat: 'Bon', garantie: '2028-03-10', os: 'Windows' },
  { code: 'TL-0207', designation: 'Smartphone', categorie: 'Téléphone', marque: 'Samsung Galaxy A35', serie: 'SMA35-41027', affecte: 'Joël Mbuyi', hub: 'Matadi', achat: '2025-05-02', valeur: 340, dureeAmort: 2, etat: 'Bon', os: 'Android' },
  { code: 'IT-0110', designation: 'Ordinateur portable 14"', categorie: 'Ordinateur portable', marque: 'Lenovo ThinkPad E14', serie: 'LNE14-R90X', affecte: 'Christian Kabila', hub: 'Kasumbalesa', achat: '2022-11-04', valeur: 820, dureeAmort: 3, etat: 'Hors service', os: 'Windows' },
  { code: 'IT-0111', designation: 'Ordinateur portable 14"', categorie: 'Ordinateur portable', marque: 'Dell Latitude 3440', serie: 'DL3440-2KQ8', affecte: 'Stock — non affecté', hub: 'Kinshasa', achat: '2026-11-28', valeur: 890, dureeAmort: 3, etat: 'Neuf', garantie: '2029-11-28', os: 'Windows' },
  { code: 'TL-0201', designation: 'Smartphone', categorie: 'Téléphone', marque: 'Samsung Galaxy A55', serie: 'SMA55-88213', affecte: 'Héritier Banza', hub: 'Lubumbashi', achat: '2025-01-12', valeur: 420, dureeAmort: 2, etat: 'Bon', os: 'Android' },
  { code: 'TL-0204', designation: 'Smartphone', categorie: 'Téléphone', marque: 'Apple iPhone 15', serie: 'IP15-F2LXQ', affecte: 'Christian Kasongo', hub: 'Kinshasa', achat: '2024-10-01', valeur: 980, dureeAmort: 2, etat: 'Bon', os: 'iOS' },
  { code: 'TL-0209', designation: 'Téléphone satellite', categorie: 'Équipement terrain', marque: 'Iridium 9555', serie: 'IR9555-0412', affecte: 'Junior Kayembe', hub: 'Kasumbalesa', achat: '2023-06-18', valeur: 1250, dureeAmort: 5, etat: 'Bon' },
  { code: 'IM-0301', designation: 'Imprimante multifonction A3', categorie: 'Imprimante', marque: 'Canon imageRUNNER 2630i', serie: 'CIR2630-11', affecte: 'Siège — open space', hub: 'Kinshasa', achat: '2023-01-09', valeur: 3200, dureeAmort: 5, etat: 'Bon' },
  { code: 'IM-0303', designation: 'Imprimante laser', categorie: 'Imprimante', marque: 'HP LaserJet Pro 4003', serie: 'HPLJ4003-77', affecte: 'Hub Kasumbalesa', hub: 'Kasumbalesa', achat: '2024-04-22', valeur: 420, dureeAmort: 4, etat: 'À réparer' },
  { code: 'RX-0401', designation: 'Antenne internet satellite', categorie: 'Réseau', marque: 'Starlink Business', serie: 'SL-BUS-2291', affecte: 'Hub Kasumbalesa', hub: 'Kasumbalesa', achat: '2025-08-01', valeur: 2500, dureeAmort: 3, etat: 'Bon' },
  { code: 'GE-0501', designation: 'Groupe électrogène 60 kVA', categorie: 'Groupe électrogène', marque: 'Perkins / FG Wilson', serie: 'FGW60-3381', affecte: 'Siège Kinshasa', hub: 'Kinshasa', achat: '2021-05-14', valeur: 18500, dureeAmort: 8, etat: 'Bon' },
  { code: 'GE-0502', designation: 'Groupe électrogène 20 kVA', categorie: 'Groupe électrogène', marque: 'Cummins C22D5', serie: 'CUM22-8810', affecte: 'Hub Lubumbashi', hub: 'Lubumbashi', achat: '2022-02-03', valeur: 9800, dureeAmort: 8, etat: 'À réparer' },
  { code: 'VS-0601', designation: 'Véhicule de service 4×4', categorie: 'Véhicule de service', marque: 'Toyota Hilux 2.8 D-4D', serie: 'AHTKB3CD-9021', affecte: 'Direction générale', hub: 'Kinshasa', achat: '2024-03-11', valeur: 42000, dureeAmort: 5, etat: 'Bon' },
  { code: 'VS-0602', designation: 'Moto de liaison', categorie: 'Véhicule de service', marque: 'Yamaha AG 200', serie: 'YAG200-4417', affecte: 'Hub Matadi — coursier', hub: 'Matadi', achat: '2025-07-19', valeur: 3600, dureeAmort: 4, etat: 'Bon' },
  { code: 'MB-0701', designation: 'Bureau direction + fauteuil', categorie: 'Mobilier', marque: 'Fabrication locale', serie: '—', affecte: 'Bureau du DG', hub: 'Kinshasa', achat: '2020-01-15', valeur: 1600, dureeAmort: 10, etat: 'Bon' },
  { code: 'CL-0801', designation: 'Climatiseur split 24 000 BTU', categorie: 'Climatisation', marque: 'LG Dual Inverter', serie: 'LG24-5512', affecte: 'Salle serveurs', hub: 'Kinshasa', achat: '2023-09-30', valeur: 1100, dureeAmort: 6, etat: 'Bon' },
  { code: 'TR-0901', designation: 'Pont-bascule portable', categorie: 'Équipement terrain', marque: 'Intercomp PT300', serie: 'ICPT300-118', affecte: 'Hub Kasumbalesa', hub: 'Kasumbalesa', achat: '2024-12-02', valeur: 14800, dureeAmort: 8, etat: 'Bon' },
];

export interface DemandeMateriel { id: string; demandeur: string; objet: string; motif: string; date: string; statut: 'En attente' | 'Approuvée' | 'Livrée' }
export const DEMANDES_MATERIEL: DemandeMateriel[] = [
  { id: 'DM-061', demandeur: 'Christian Kabila', objet: 'Ordinateur portable', motif: 'Remplacement IT-0110 hors service', date: '2026-12-04', statut: 'En attente' },
  { id: 'DM-062', demandeur: 'Prisca Mbombo (recrue)', objet: 'Ordinateur + smartphone', motif: 'Arrivée prévue le 05 janv.', date: '2026-12-06', statut: 'En attente' },
  { id: 'DM-058', demandeur: 'Gaston Mpiana', objet: 'Valise de diagnostic poids lourds', motif: 'Atelier Lubumbashi', date: '2026-11-20', statut: 'Approuvée' },
];

/* ================================================================== */
/* Direction générale — documents                                      */
/* ================================================================== */

export type TypeFichier = 'pdf' | 'docx' | 'xlsx' | 'pptx' | 'image' | 'zip';
export interface DocumentDG { id: string; nom: string; dossier: string; type: TypeFichier; taille: string; maj: string; auteur: string; version: string; confidentiel: boolean; echeance?: string }
export const DOSSIERS_DG = [
  { id: 'juridique', nom: 'Juridique & statuts' },
  { id: 'agrements', nom: 'Agréments & licences' },
  { id: 'contrats', nom: 'Contrats clients & partenaires' },
  { id: 'assurances', nom: 'Assurances' },
  { id: 'fiscal', nom: 'Fiscal & social' },
  { id: 'conseil', nom: 'Assemblées & PV' },
  { id: 'rapports', nom: 'Rapports de gestion' },
  { id: 'rh', nom: 'Politiques RH' },
  { id: 'courrier', nom: 'Correspondances officielles' },
];
export const DOCUMENTS_DG: DocumentDG[] = [
  { id: 'D-001', nom: 'Statuts BIM TRANS SARL (version coordonnée)', dossier: 'juridique', type: 'pdf', taille: '2,4 Mo', maj: '2024-06-12', auteur: 'Cabinet juridique', version: 'v3', confidentiel: true },
  { id: 'D-002', nom: 'Extrait RCCM', dossier: 'juridique', type: 'pdf', taille: '640 Ko', maj: '2026-01-08', auteur: 'Direction générale', version: 'v1', confidentiel: false },
  { id: 'D-003', nom: 'Identification nationale & NIF', dossier: 'juridique', type: 'pdf', taille: '410 Ko', maj: '2025-03-02', auteur: 'Direction générale', version: 'v1', confidentiel: false },
  { id: 'D-010', nom: 'Agrément commissionnaire en douane (DGDA)', dossier: 'agrements', type: 'pdf', taille: '1,1 Mo', maj: '2026-01-15', auteur: 'Direction générale', version: 'v2', confidentiel: false, echeance: '2027-01-14' },
  { id: 'D-011', nom: 'Licence de transport routier international', dossier: 'agrements', type: 'pdf', taille: '980 Ko', maj: '2025-12-20', auteur: 'Direction générale', version: 'v1', confidentiel: false, echeance: '2026-12-31' },
  { id: 'D-012', nom: 'Autorisation de transit COMESA / SADC', dossier: 'agrements', type: 'pdf', taille: '760 Ko', maj: '2026-04-02', auteur: 'Direction générale', version: 'v1', confidentiel: false, echeance: '2027-04-01' },
  { id: 'D-020', nom: 'Contrat-cadre Lualaba Copper Holdings', dossier: 'contrats', type: 'docx', taille: '320 Ko', maj: '2026-02-01', auteur: 'Rose Kanku', version: 'v4', confidentiel: true, echeance: '2027-01-31' },
  { id: 'D-021', nom: 'Contrat de sous-traitance Trans-Katanga Haulage', dossier: 'contrats', type: 'pdf', taille: '1,8 Mo', maj: '2026-07-01', auteur: 'Direction générale', version: 'v2', confidentiel: true, echeance: '2027-06-30' },
  { id: 'D-022', nom: 'Grille tarifaire 2027 (validée)', dossier: 'contrats', type: 'xlsx', taille: '96 Ko', maj: '2026-11-29', auteur: 'Rose Kanku', version: 'v6', confidentiel: true },
  { id: 'D-030', nom: 'Police flotte poids lourds', dossier: 'assurances', type: 'pdf', taille: '2,9 Mo', maj: '2026-04-01', auteur: 'Courtier assurances', version: 'v1', confidentiel: false, echeance: '2027-03-31' },
  { id: 'D-031', nom: 'Responsabilité civile commissionnaire', dossier: 'assurances', type: 'pdf', taille: '1,2 Mo', maj: '2026-01-10', auteur: 'Courtier assurances', version: 'v1', confidentiel: false, echeance: '2027-01-09' },
  { id: 'D-040', nom: 'Déclarations TVA — novembre 2026', dossier: 'fiscal', type: 'xlsx', taille: '210 Ko', maj: '2026-12-05', auteur: 'Aimée Lokondo', version: 'v1', confidentiel: true, echeance: '2026-12-15' },
  { id: 'D-041', nom: 'Attestation de régularité CNSS', dossier: 'fiscal', type: 'pdf', taille: '300 Ko', maj: '2026-10-02', auteur: 'Aimée Lokondo', version: 'v1', confidentiel: false, echeance: '2027-01-01' },
  { id: 'D-050', nom: 'PV assemblée générale ordinaire 2026', dossier: 'conseil', type: 'docx', taille: '180 Ko', maj: '2026-06-28', auteur: 'Direction générale', version: 'v2', confidentiel: true },
  { id: 'D-051', nom: 'Présentation stratégie 2027', dossier: 'conseil', type: 'pptx', taille: '8,6 Mo', maj: '2026-12-03', auteur: 'Christian Kasongo', version: 'v3', confidentiel: true },
  { id: 'D-060', nom: 'Rapport de gestion — T3 2026', dossier: 'rapports', type: 'pdf', taille: '3,4 Mo', maj: '2026-10-20', auteur: 'Direction générale', version: 'v1', confidentiel: true },
  { id: 'D-061', nom: 'Budget prévisionnel 2027', dossier: 'rapports', type: 'xlsx', taille: '440 Ko', maj: '2026-12-04', auteur: 'Aimée Lokondo', version: 'v5', confidentiel: true },
  { id: 'D-070', nom: 'Règlement intérieur', dossier: 'rh', type: 'pdf', taille: '520 Ko', maj: '2025-09-01', auteur: 'Ressources humaines', version: 'v2', confidentiel: false },
  { id: 'D-071', nom: 'Politique sécurité routière & alcool', dossier: 'rh', type: 'docx', taille: '140 Ko', maj: '2026-05-15', auteur: 'Ressources humaines', version: 'v1', confidentiel: false },
  { id: 'D-080', nom: 'Lettre DGDA — nouvelles procédures Kasumbalesa', dossier: 'courrier', type: 'pdf', taille: '420 Ko', maj: '2026-11-30', auteur: 'Courrier entrant', version: 'v1', confidentiel: false },
  { id: 'D-081', nom: 'Photos inspection entrepôt Matadi', dossier: 'courrier', type: 'zip', taille: '46 Mo', maj: '2026-12-01', auteur: 'Joël Mbuyi', version: 'v1', confidentiel: false },
  { id: 'D-082', nom: 'Plan du nouveau hub Kolwezi', dossier: 'rapports', type: 'image', taille: '5,2 Mo', maj: '2026-11-18', auteur: 'Alain Tshibangu', version: 'v2', confidentiel: true },
];

export interface Parapheur { id: string; document: string; type: TypeFichier; demandeur: string; montant?: number; date: string; urgence: boolean; statut: 'À signer' | 'Signé' | 'Rejeté' }
export const PARAPHEUR: Parapheur[] = [
  { id: 'PA-210', document: 'Bon de commande — 2 ordinateurs portables', type: 'pdf', demandeur: 'Aimée Lokondo', montant: 1780, date: '2026-12-06', urgence: false, statut: 'À signer' },
  { id: 'PA-211', document: 'Contrat de travail — Rebecca Tshilombo', type: 'docx', demandeur: 'Grâce Mavungu', date: '2026-12-06', urgence: false, statut: 'À signer' },
  { id: 'PA-212', document: 'Ordre de virement — droits DGDA BT-IMP-26-0421', type: 'pdf', demandeur: 'Joël Mbuyi', montant: 31900, date: '2026-12-07', urgence: true, statut: 'À signer' },
  { id: 'PA-213', document: 'Renouvellement licence transport international', type: 'pdf', demandeur: 'Direction générale', date: '2026-12-05', urgence: true, statut: 'À signer' },
  { id: 'PA-208', document: 'Avenant contrat Copperway Logistics', type: 'docx', demandeur: 'Michel Lubaki', date: '2026-12-02', urgence: false, statut: 'Signé' },
];

export interface Courrier { id: string; sens: 'Entrant' | 'Sortant'; date: string; correspondant: string; objet: string; assigne: string; statut: 'À traiter' | 'Traité' }
export const COURRIER: Courrier[] = [
  { id: 'CR-E-0412', sens: 'Entrant', date: '2026-11-30', correspondant: 'DGDA — Direction provinciale Haut-Katanga', objet: 'Nouvelles procédures au poste de Kasumbalesa', assigne: 'Christian Kabila', statut: 'À traiter' },
  { id: 'CR-E-0413', sens: 'Entrant', date: '2026-12-03', correspondant: 'Banque — service crédit', objet: 'Proposition de ligne de crédit documentaire', assigne: 'Aimée Lokondo', statut: 'À traiter' },
  { id: 'CR-S-0288', sens: 'Sortant', date: '2026-12-04', correspondant: 'Ministère des Transports', objet: 'Demande de renouvellement de licence', assigne: 'Christian Kasongo', statut: 'Traité' },
  { id: 'CR-E-0411', sens: 'Entrant', date: '2026-11-27', correspondant: 'CNSS', objet: 'Convocation contrôle de routine', assigne: 'Aimée Lokondo', statut: 'Traité' },
];

/* ================================================================== */
/* Missions & objectifs                                                */
/* ================================================================== */

export interface Tache { titre: string; fait: boolean }
export interface Mission {
  id: string; titre: string; type: 'Mission terrain' | 'Projet interne' | 'Mission client';
  responsable: string; equipe: string[]; hub: Hub; debut: string; fin: string;
  statut: 'À démarrer' | 'En cours' | 'En retard' | 'Terminée'; priorite: 'Haute' | 'Normale' | 'Basse';
  budget: number; depense: number; perDiem?: number; destination?: string; taches: Tache[];
}
export const MISSIONS: Mission[] = [
  { id: 'MS-26-031', titre: 'Ouverture du hub de Kolwezi', type: 'Projet interne', responsable: 'Alain Tshibangu', equipe: ['Alain Tshibangu', 'Gaston Mpiana', 'Christian Kasongo'], hub: 'Kolwezi', debut: '2026-09-01', fin: '2027-02-28', statut: 'En cours', priorite: 'Haute', budget: 185000, depense: 112400, taches: [
    { titre: 'Bail du terrain signé', fait: true }, { titre: 'Clôture et éclairage du parc', fait: true }, { titre: 'Bureau préfabriqué installé', fait: true },
    { titre: 'Connexion internet Starlink', fait: false }, { titre: 'Recrutement de 4 agents', fait: false }, { titre: 'Agrément DGDA du site', fait: false } ] },
  { id: 'MS-26-034', titre: 'Négociation tarifs corridor Sud avec transporteurs', type: 'Mission terrain', responsable: 'Michel Lubaki', equipe: ['Michel Lubaki'], hub: 'Lubumbashi', debut: '2026-12-08', fin: '2026-12-12', statut: 'À démarrer', priorite: 'Haute', budget: 3200, depense: 0, perDiem: 120, destination: 'Durban (ZA)', taches: [
    { titre: 'Billets et visa', fait: true }, { titre: 'Rendez-vous avec 4 transporteurs', fait: false }, { titre: 'Rapport de mission', fait: false } ] },
  { id: 'MS-26-029', titre: 'Déploiement de l’ERP dans les 5 hubs', type: 'Projet interne', responsable: 'Christian Kasongo', equipe: ['Christian Kasongo', 'Aimée Lokondo', 'Rose Kanku', 'Joël Mbuyi', 'Grâce Mavungu'], hub: 'Kinshasa', debut: '2026-11-01', fin: '2027-03-31', statut: 'En cours', priorite: 'Haute', budget: 48000, depense: 9600, taches: [
    { titre: 'Recueil des besoins', fait: true }, { titre: 'Démo validée par la direction', fait: false }, { titre: 'Reprise des données clients', fait: false },
    { titre: 'Formation des déclarants', fait: false }, { titre: 'Mise en service pilote Matadi', fait: false } ] },
  { id: 'MS-26-033', titre: 'Audit du poste frontière de Kasumbalesa', type: 'Mission terrain', responsable: 'Christian Kabila', equipe: ['Christian Kabila', 'Esther Kalala'], hub: 'Kasumbalesa', debut: '2026-11-24', fin: '2026-12-05', statut: 'En retard', priorite: 'Normale', budget: 2800, depense: 3150, perDiem: 60, destination: 'Kasumbalesa', taches: [
    { titre: 'Relevé des temps d’attente', fait: true }, { titre: 'Entretiens avec la DGDA', fait: true }, { titre: 'Contrôle de la caisse frontière', fait: true }, { titre: 'Rapport et recommandations', fait: false } ] },
  { id: 'MS-26-035', titre: 'Accompagnement montage ball mill — Lualaba Copper', type: 'Mission client', responsable: 'Alain Tshibangu', equipe: ['Alain Tshibangu', 'Junior Kayembe'], hub: 'Kolwezi', debut: '2026-12-10', fin: '2026-12-16', statut: 'À démarrer', priorite: 'Normale', budget: 4100, depense: 0, perDiem: 60, destination: 'Site minier, Kolwezi', taches: [
    { titre: 'Plan de levage validé', fait: true }, { titre: 'Grue réservée', fait: false }, { titre: 'Livraison sur site', fait: false } ] },
  { id: 'MS-26-027', titre: 'Certification ADR des chauffeurs citerne', type: 'Projet interne', responsable: 'Gaston Mpiana', equipe: ['Gaston Mpiana', 'Bienvenu Ilunga'], hub: 'Lubumbashi', debut: '2026-10-15', fin: '2026-11-30', statut: 'Terminée', priorite: 'Normale', budget: 2400, depense: 2400, taches: [
    { titre: 'Inscription de 4 chauffeurs', fait: true }, { titre: 'Formation de 5 jours', fait: true }, { titre: 'Certificats reçus', fait: true } ] },
];

export interface Objectif { departement: string; titre: string; cible: string; actuel: number; tendance: 'up' | 'down' | 'flat'; responsable: string }
export const OBJECTIFS: Objectif[] = [
  { departement: 'Direction', titre: 'Chiffre d’affaires honoraires 2026 : 1 M$', cible: '$1 000 000', actuel: 89, tendance: 'up', responsable: 'Christian Kasongo' },
  { departement: 'Transit & douane', titre: 'Délai moyen de dédouanement Matadi ≤ 8 jours', cible: '8 j', actuel: 72, tendance: 'up', responsable: 'Joël Mbuyi' },
  { departement: 'Commercial', titre: 'Signer 6 nouveaux grands comptes', cible: '6 comptes', actuel: 67, tendance: 'flat', responsable: 'Rose Kanku' },
  { departement: 'Flotte', titre: 'Taux d’utilisation des camions ≥ 80 %', cible: '80 %', actuel: 97, tendance: 'up', responsable: 'Gaston Mpiana' },
  { departement: 'Finance', titre: 'Créances de plus de 60 jours < 5 %', cible: '< 5 %', actuel: 58, tendance: 'down', responsable: 'Aimée Lokondo' },
  { departement: 'RH', titre: '100 % des chauffeurs formés à la conduite défensive', cible: '100 %', actuel: 64, tendance: 'up', responsable: 'Grâce Mavungu' },
];
