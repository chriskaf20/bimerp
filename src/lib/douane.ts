/**
 * Simulateur de droits et taxes à l'importation (RDC).
 * Les taux ci-dessous sont des valeurs de démonstration : ils se règlent dans le barème
 * et doivent être validés par le service déclaration avant usage réel.
 */
import type { Dossier } from '../data/types';

export type Regime = 'droit-commun' | 'code-minier' | 'admission-temporaire' | 'exonere';
export type Entree = 'matadi' | 'kasumbalesa' | 'aeroport' | 'kinshasa-route';

export interface Categorie { id: string; label: string; sh: string; dd: number }

export const CATEGORIES: Categorie[] = [
  { id: 'equipement', label: 'Biens d’équipement — machines, pièces industrielles', sh: '8474.20', dd: 5 },
  { id: 'matiere', label: 'Matières premières et réactifs industriels', sh: '2807.00', dd: 5 },
  { id: 'intermediaire', label: 'Produits intermédiaires — ciment, acier, câbles', sh: '2523.29', dd: 10 },
  { id: 'alimentaire', label: 'Denrées alimentaires de base — riz, huile', sh: '1006.30', dd: 10 },
  { id: 'consommation', label: 'Produits finis de consommation — électroménager', sh: '8418.10', dd: 20 },
  { id: 'vehicule', label: 'Véhicules — tourisme, pick-up, camions', sh: '8704.21', dd: 20 },
  { id: 'pharma', label: 'Produits pharmaceutiques et médicaux', sh: '3004.90', dd: 5 },
];

export const REGIMES: { id: Regime; label: string; aide: string }[] = [
  { id: 'droit-commun', label: 'Droit commun', aide: 'Taux du tarif douanier, TVA à l’importation.' },
  { id: 'code-minier', label: 'Code minier', aide: 'Titulaire d’un titre minier : droit de douane réduit à 2 %.' },
  { id: 'admission-temporaire', label: 'Admission temporaire', aide: 'Droits et TVA suspendus contre une caution, restitués à la réexportation.' },
  { id: 'exonere', label: 'Exonéré', aide: 'ONG, organisations internationales, missions diplomatiques : seules les redevances restent dues.' },
];

export const ENTREES: { id: Entree; label: string; unite: string }[] = [
  { id: 'matadi', label: 'Port de Matadi', unite: 'conteneur' },
  { id: 'kasumbalesa', label: 'Frontière de Kasumbalesa', unite: 'camion' },
  { id: 'aeroport', label: 'Aéroport (N’Djili / Luano)', unite: 'kg' },
  { id: 'kinshasa-route', label: 'Poste routier Kinshasa', unite: 'camion' },
];

export interface Bareme {
  tva: number;          // % sur (CAF + DD)
  ddMinier: number;     // % plafond régime minier
  occ: number;          // % de la valeur FOB
  dgda: number;         // % de la valeur CAF
  feri: number;         // forfait USD par dossier
  seguce: number;       // forfait USD par déclaration
  portuaire: number;    // USD par conteneur (Matadi)
  frontiere: number;    // USD par camion (Kasumbalesa, routier)
  aerien: number;       // USD par kg (fret aérien)
}

export const BAREME_DEFAUT: Bareme = {
  tva: 16, ddMinier: 2, occ: 1, dgda: 1, feri: 120, seguce: 95, portuaire: 420, frontiere: 380, aerien: 0.35,
};

export interface Saisie {
  fob: number; fret: number; assurance: number;
  categorie: string; regime: Regime; entree: Entree;
  unites: number; // conteneurs, camions ou kg selon le point d'entrée
}

export interface Ligne { id: string; label: string; base: string; montant: number; suspendu?: boolean; groupe: 'droits' | 'redevances' | 'debours' }

export interface Resultat {
  caf: number; ddTaux: number; lignes: Ligne[];
  aPayer: number;      // droits + redevances réellement payés
  caution: number;     // droits suspendus (admission temporaire)
  debours: number;     // frais de port / frontière
  provision: number;   // à demander au client
  pression: number;    // % droits & taxes / CAF
}

const r = (n: number) => Math.round(n * 100) / 100;

export function calculer(s: Saisie, b: Bareme = BAREME_DEFAUT): Resultat {
  const cat = CATEGORIES.find((c) => c.id === s.categorie) ?? CATEGORIES[0];
  const caf = s.fob + s.fret + s.assurance;
  const ddTaux = s.regime === 'exonere' ? 0 : s.regime === 'code-minier' ? Math.min(cat.dd, b.ddMinier) : cat.dd;
  const tvaTaux = s.regime === 'exonere' ? 0 : b.tva;
  const dd = r(caf * ddTaux / 100);
  const tva = r((caf + dd) * tvaTaux / 100);
  const suspendu = s.regime === 'admission-temporaire';

  const unite = ENTREES.find((e) => e.id === s.entree)!.unite;
  const pu = s.entree === 'matadi' ? b.portuaire : s.entree === 'aeroport' ? b.aerien : b.frontiere;
  const debours = r(pu * Math.max(0, s.unites));

  const lignes: Ligne[] = [
    { id: 'dd', label: 'Droit de douane', base: `${ddTaux} % de la valeur CAF`, montant: dd, suspendu, groupe: 'droits' },
    { id: 'tva', label: 'TVA à l’importation', base: `${tvaTaux} % de (CAF + droit de douane)`, montant: tva, suspendu, groupe: 'droits' },
    { id: 'occ', label: 'Frais de contrôle OCC', base: `${b.occ} % de la valeur FOB`, montant: r(s.fob * b.occ / 100), groupe: 'redevances' },
    { id: 'dgda', label: 'Redevance administrative DGDA', base: `${b.dgda} % de la valeur CAF`, montant: r(caf * b.dgda / 100), groupe: 'redevances' },
    { id: 'feri', label: 'FERI / OGEFREM', base: 'forfait par dossier', montant: b.feri, groupe: 'redevances' },
    { id: 'seguce', label: 'Guichet unique (SEGUCE)', base: 'forfait par déclaration', montant: b.seguce, groupe: 'redevances' },
    { id: 'port', label: s.entree === 'matadi' ? 'Manutention et passage portuaire' : s.entree === 'aeroport' ? 'Magasinage et manutention fret' : 'Passage frontière, pont-bascule, parking', base: `${s.unites} ${unite}${s.unites > 1 && unite !== 'kg' ? 's' : ''} × ${pu.toLocaleString('fr-FR')} $`, montant: debours, groupe: 'debours' },
  ];

  const caution = suspendu ? dd + tva : 0;
  const aPayer = r(lignes.filter((l) => l.groupe !== 'debours' && !l.suspendu).reduce((a, l) => a + l.montant, 0));
  const taxes = aPayer + caution;
  return {
    caf, ddTaux, lignes, aPayer, caution, debours,
    provision: Math.ceil((aPayer + debours) / 100) * 100,
    pression: caf > 0 ? (taxes / caf) * 100 : 0,
  };
}

/** Pré-remplit le simulateur à partir d'un dossier existant. */
export function depuisDossier(d: Dossier): Saisie {
  const m = d.marchandise.toLowerCase();
  const categorie =
    /ciment|acier|câble/.test(m) ? 'intermediaire'
      : /riz|huile|farine|sucre/.test(m) ? 'alimentaire'
        : /pharma|médic/.test(m) ? 'pharma'
          : /land cruiser|rav4|toyota|camions-bennes|véhicule/.test(m) ? 'vehicule'
            : /réfrig|électroménager|congél/.test(m) ? 'consommation'
              : /réactif|acide|chimique/.test(m) ? 'matiere'
                : 'equipement';
  const regime: Regime = d.type === 'Admission temporaire' ? 'admission-temporaire'
    : /Lualaba Copper|Copperbelt|Kipushi/.test(d.client) ? 'code-minier' : 'droit-commun';
  const entree: Entree = d.mode === 'Aérien' ? 'aeroport' : /Matadi/.test(d.corridor) ? 'matadi' : 'kasumbalesa';
  const nb = d.conteneurs.reduce((a, c) => {
    const k = c.match(/(\d+)\s*(camions|unités)|×\s*(\d+)/i);
    return a + (k ? Number(k[1] ?? k[3]) : 1);
  }, 0);
  const fret = Math.round(d.valeurCAF * 0.085);
  const assurance = Math.round(d.valeurCAF * 0.005);
  return {
    fob: d.valeurCAF - fret - assurance, fret, assurance, categorie, regime, entree,
    unites: entree === 'aeroport' ? d.poids : Math.max(1, nb),
  };
}
