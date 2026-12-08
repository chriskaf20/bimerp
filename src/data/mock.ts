import type {
  Camion, Client, CompteTresorerie, Cotation, DocItem, Dossier, Employe, Facture, HistoryItem,
  Mouvement, Vehicule, Voyage,
} from './types';
import { ETAPES } from './types';

/* ------------------------------------------------------------------ */
/* Données fictives de démonstration — BIM TRANS SARL                 */
/* ------------------------------------------------------------------ */

export const CLIENTS: Client[] = [
  { id: 'CL-001', nom: 'Lualaba Copper Holdings SA', secteur: 'Mines', ville: 'Kolwezi', contact: 'Patrick Mwamba', telephone: '+243 97 214 55 10', email: 'logistique@lch-mining.cd', plafond: 250000, encours: 142300, depuis: '2021-03-14', segment: 'Grand compte' },
  { id: 'CL-002', nom: 'Congo Bâtiment & Travaux', secteur: 'BTP', ville: 'Kinshasa', contact: 'Sarah Ilunga', telephone: '+243 81 556 20 34', email: 'achats@cbt-rdc.cd', plafond: 120000, encours: 68450, depuis: '2022-01-09', segment: 'Grand compte' },
  { id: 'CL-003', nom: 'Kivu Agro Import SARL', secteur: 'Agroalimentaire', ville: 'Kinshasa', contact: 'Jean-Paul Bahati', telephone: '+243 99 870 12 45', email: 'import@kivuagro.cd', plafond: 60000, encours: 21800, depuis: '2023-06-21', segment: 'PME' },
  { id: 'CL-004', nom: 'Groupe Ngoy Motors', secteur: 'Automobile', ville: 'Lubumbashi', contact: 'Didier Ngoy', telephone: '+243 99 301 77 08', email: 'direction@ngoymotors.cd', plafond: 150000, encours: 97200, depuis: '2020-11-02', segment: 'Grand compte' },
  { id: 'CL-005', nom: 'Tshala Pharma Distribution', secteur: 'Santé', ville: 'Kinshasa', contact: 'Grâce Tshala', telephone: '+243 82 411 09 66', email: 'supply@tshalapharma.cd', plafond: 80000, encours: 12400, depuis: '2024-02-15', segment: 'PME' },
  { id: 'CL-006', nom: 'Haut-Katanga Énergie', secteur: 'Énergie', ville: 'Lubumbashi', contact: 'Olivier Kasongo', telephone: '+243 97 650 31 22', email: 'projets@hk-energie.cd', plafond: 200000, encours: 154900, depuis: '2021-08-30', segment: 'Grand compte' },
  { id: 'CL-007', nom: 'Mwana Distribution SARL', secteur: 'Commerce', ville: 'Matadi', contact: 'Rachel Mwana', telephone: '+243 85 220 48 19', email: 'contact@mwanadistri.cd', plafond: 40000, encours: 8900, depuis: '2024-09-03', segment: 'PME' },
  { id: 'CL-008', nom: 'Sud-Kasaï Équipements', secteur: 'Engins & BTP', ville: 'Mbuji-Mayi', contact: 'Thierry Kabeya', telephone: '+243 81 730 66 51', email: 'info@ske-equip.cd', plafond: 90000, encours: 45600, depuis: '2023-01-18', segment: 'PME' },
  { id: 'CL-009', nom: 'Copperbelt Logistics Zambia Ltd', secteur: 'Logistique', ville: 'Ndola (ZM)', contact: 'Mulenga Phiri', telephone: '+260 97 445 1290', email: 'ops@cbl-zambia.co.zm', plafond: 100000, encours: 33100, depuis: '2022-05-12', segment: 'Grand compte' },
  { id: 'CL-010', nom: 'M. Fabrice Lukusa', secteur: 'Particulier', ville: 'Kinshasa', contact: 'Fabrice Lukusa', telephone: '+243 89 112 43 70', email: 'f.lukusa@gmail.com', plafond: 15000, encours: 3200, depuis: '2026-10-01', segment: 'Particulier' },
];

const DECLARANTS = ['Joël Mbuyi', 'Esther Kalala', 'Christian Kabila', 'Nadine Mukendi', 'Alain Tshibangu'];

const BASE_DOCS = ['B/L / LTA / CMR', 'Facture commerciale', 'Packing list', 'FERI', 'Licence BCC', 'Certificat d\'origine', 'Attestation de vérification (AV)', 'Police d\'assurance', 'Quittance DGDA', 'Rapport OCC'];
const DOC_UNLOCK = [1, 1, 1, 2, 2, 1, 4, 1, 6, 7];

function buildDocs(etape: number, missing?: string): DocItem[] {
  return BASE_DOCS.map((name, i) => ({
    name,
    ok: etape >= DOC_UNLOCK[i] && name !== missing,
  }));
}

function buildHistory(etape: number, ouverture: string, declarant: string): HistoryItem[] {
  const start = new Date(ouverture).getTime();
  const out: HistoryItem[] = [];
  for (let i = 0; i <= etape; i++) {
    const d = new Date(start + i * 2.3 * 86400000 + i * 3600000 * 3);
    out.push({
      date: d.toISOString(),
      user: i === 0 ? 'Service commercial' : i === 7 ? 'OCC / ' + declarant : declarant,
      action: i === 0 ? 'Dossier ouvert et affecté' : `Étape validée : ${ETAPES[i]}`,
    });
  }
  return out.reverse();
}

type Seed = Omit<Dossier, 'documents' | 'historique' | 'declarant'> & { declarant?: string; missingDoc?: string };

const SEEDS: Seed[] = [
  { id: 'BT-IMP-26-0418', client: 'Lualaba Copper Holdings SA', type: 'Import', mode: 'Maritime', corridor: 'Durban → Kasumbalesa → Kolwezi', hub: 'Kolwezi', marchandise: 'Pièces de broyeur à boulets (ball mill)', conteneurs: ['MSCU 482193-0', 'MSCU 482207-4'], poids: 38400, valeurCAF: 412000, etape: 6, statut: 'En cours', ouverture: '2026-11-12', eta: '2026-12-11', honoraires: 4800, debours: 61800, droitsEstimes: 69200, franchiseFin: '2026-12-14' },
  { id: 'BT-IMP-26-0421', client: 'Congo Bâtiment & Travaux', type: 'Import', mode: 'Maritime', corridor: 'Matadi → Kinshasa', hub: 'Matadi', marchandise: 'Ciment Portland CEM II — 1 200 t', conteneurs: ['CMAU 771025-3', 'CMAU 771031-9', 'CMAU 771044-2', 'CMAU 771058-1'], poids: 104000, valeurCAF: 168000, etape: 4, statut: 'Alerte', ouverture: '2026-11-20', eta: '2026-12-09', honoraires: 3900, debours: 0, droitsEstimes: 31900, franchiseFin: '2026-12-08', alerte: 'Franchise conteneurs expire dans 1 jour — risque de surestaries' },
  { id: 'BT-VEH-26-0425', client: 'Groupe Ngoy Motors', type: 'Import', mode: 'Maritime', corridor: 'Dar es Salaam → Kasumbalesa → Lubumbashi', hub: 'Lubumbashi', marchandise: '6 × Toyota Land Cruiser 79 (pick-up)', conteneurs: ['RORO — MV Ocean Pride'], poids: 15600, valeurCAF: 298000, etape: 8, statut: 'En cours', ouverture: '2026-11-04', eta: '2026-12-02', honoraires: 5400, debours: 88900, droitsEstimes: 89400 },
  { id: 'BT-IMP-26-0427', client: 'Tshala Pharma Distribution', type: 'Import', mode: 'Aérien', corridor: 'Bruxelles → Kinshasa N\'Djili', hub: 'Kinshasa', marchandise: 'Produits pharmaceutiques (chaîne du froid)', conteneurs: ['LTA 057-44210983'], poids: 1850, valeurCAF: 94500, etape: 7, statut: 'En cours', ouverture: '2026-12-01', eta: '2026-12-04', honoraires: 1800, debours: 9100, droitsEstimes: 9450 },
  { id: 'BT-TRA-26-0430', client: 'Copperbelt Logistics Zambia Ltd', type: 'Transit', mode: 'Routier', corridor: 'Kolwezi → Kasumbalesa → Ndola', hub: 'Kasumbalesa', marchandise: 'Cathodes de cuivre — 240 t', conteneurs: ['TRK 8 camions'], poids: 240000, valeurCAF: 2160000, etape: 3, statut: 'Bloqué', ouverture: '2026-11-28', eta: '2026-12-06', honoraires: 6200, debours: 4100, droitsEstimes: 4100, alerte: 'Bloqué à Kasumbalesa : écart de poids sur 2 camions (pont-bascule)' },
  { id: 'BT-IMP-26-0432', client: 'Haut-Katanga Énergie', type: 'Import', mode: 'Maritime', corridor: 'Durban → Kasumbalesa → Lubumbashi', hub: 'Lubumbashi', marchandise: 'Transformateurs 33 kV + panneaux solaires', conteneurs: ['MAEU 900412-6', 'MAEU 900418-2', 'FLAT RACK 40\''], poids: 52300, valeurCAF: 735000, etape: 2, statut: 'En cours', ouverture: '2026-12-02', eta: '2026-12-28', honoraires: 7500, debours: 0, droitsEstimes: 96500, missingDoc: 'Licence BCC' },
  { id: 'BT-IMP-26-0433', client: 'Kivu Agro Import SARL', type: 'Import', mode: 'Maritime', corridor: 'Matadi → Kinshasa', hub: 'Matadi', marchandise: 'Riz long grain — 25 kg × 9 600 sacs', conteneurs: ['HLXU 345511-0', 'HLXU 345527-3'], poids: 240000, valeurCAF: 132000, etape: 5, statut: 'En cours', ouverture: '2026-11-18', eta: '2026-12-05', honoraires: 2600, debours: 0, droitsEstimes: 18600, franchiseFin: '2026-12-16' },
  { id: 'BT-EXP-26-0434', client: 'Lualaba Copper Holdings SA', type: 'Export', mode: 'Routier', corridor: 'Kolwezi → Kasumbalesa → Durban', hub: 'Kolwezi', marchandise: 'Concentré de cobalt (hydroxyde) — 180 t', conteneurs: ['TRK 6 camions'], poids: 180000, valeurCAF: 3450000, etape: 4, statut: 'En cours', ouverture: '2026-11-30', eta: '2026-12-19', honoraires: 9800, debours: 12400, droitsEstimes: 172500 },
  { id: 'BT-VEH-26-0436', client: 'M. Fabrice Lukusa', type: 'Import', mode: 'Maritime', corridor: 'Anvers → Matadi → Kinshasa', hub: 'Kinshasa', marchandise: 'Toyota RAV4 2022 (véhicule d\'occasion)', conteneurs: ['RORO — MV Grande Africa'], poids: 1650, valeurCAF: 21500, etape: 9, statut: 'Clôturé', ouverture: '2026-10-28', eta: '2026-11-20', honoraires: 650, debours: 6800, droitsEstimes: 6800 },
  { id: 'BT-IMP-26-0438', client: 'Sud-Kasaï Équipements', type: 'Import', mode: 'Maritime', corridor: 'Dar es Salaam → Kasumbalesa → Lubumbashi', hub: 'Lubumbashi', marchandise: '2 × Pelles hydrauliques 30 t + 1 niveleuse', conteneurs: ['FLAT RACK × 3'], poids: 81000, valeurCAF: 486000, etape: 1, statut: 'En cours', ouverture: '2026-12-04', eta: '2026-12-30', honoraires: 6100, debours: 0, droitsEstimes: 58300 },
  { id: 'BT-IMP-26-0440', client: 'Mwana Distribution SARL', type: 'Import', mode: 'Maritime', corridor: 'Matadi → Kinshasa', hub: 'Matadi', marchandise: 'Électroménager (réfrigérateurs, congélateurs)', conteneurs: ['TGHU 662094-8'], poids: 9800, valeurCAF: 46800, etape: 6, statut: 'En cours', ouverture: '2026-11-22', eta: '2026-12-03', honoraires: 1400, debours: 10900, droitsEstimes: 11200, franchiseFin: '2026-12-10' },
  { id: 'BT-AT-26-0441', client: 'Congo Bâtiment & Travaux', type: 'Admission temporaire', mode: 'Routier', corridor: 'Kasumbalesa → Kolwezi', hub: 'Kasumbalesa', marchandise: 'Grue mobile Liebherr 100 t (chantier 18 mois)', conteneurs: ['CONVOI EXCEPTIONNEL'], poids: 48000, valeurCAF: 920000, etape: 5, statut: 'En cours', ouverture: '2026-11-25', eta: '2026-12-10', honoraires: 5200, debours: 2300, droitsEstimes: 2300 },
  { id: 'BT-IMP-26-0412', client: 'Groupe Ngoy Motors', type: 'Import', mode: 'Maritime', corridor: 'Durban → Kasumbalesa → Lubumbashi', hub: 'Lubumbashi', marchandise: 'Pièces détachées automobiles', conteneurs: ['MSCU 451092-1'], poids: 12400, valeurCAF: 88000, etape: 9, statut: 'Clôturé', ouverture: '2026-10-15', eta: '2026-11-12', honoraires: 1900, debours: 15900, droitsEstimes: 15900 },
  { id: 'BT-IMP-26-0444', client: 'Haut-Katanga Énergie', type: 'Import', mode: 'Aérien', corridor: 'Johannesburg → Lubumbashi', hub: 'Lubumbashi', marchandise: 'Onduleurs & cartes de contrôle (urgent)', conteneurs: ['LTA 083-11902774'], poids: 640, valeurCAF: 58200, etape: 3, statut: 'En cours', ouverture: '2026-12-05', eta: '2026-12-07', honoraires: 1200, debours: 0, droitsEstimes: 8700 },
  { id: 'BT-IMP-26-0445', client: 'Kivu Agro Import SARL', type: 'Import', mode: 'Maritime', corridor: 'Matadi → Kinshasa', hub: 'Kinshasa', marchandise: 'Huile végétale raffinée', conteneurs: ['CMAU 801455-7', 'CMAU 801462-0'], poids: 42000, valeurCAF: 71500, etape: 0, statut: 'En cours', ouverture: '2026-12-06', eta: '2027-01-08', honoraires: 2200, debours: 0, droitsEstimes: 12100 },
  { id: 'BT-TRA-26-0446', client: 'Copperbelt Logistics Zambia Ltd', type: 'Transit', mode: 'Routier', corridor: 'Ndola → Kasumbalesa → Kolwezi', hub: 'Kasumbalesa', marchandise: 'Réactifs chimiques (acide sulfurique — ADR)', conteneurs: ['CITERNE × 4'], poids: 112000, valeurCAF: 84000, etape: 7, statut: 'En cours', ouverture: '2026-11-29', eta: '2026-12-08', honoraires: 3400, debours: 2100, droitsEstimes: 2100 },
  { id: 'BT-IMP-26-0409', client: 'Tshala Pharma Distribution', type: 'Import', mode: 'Maritime', corridor: 'Matadi → Kinshasa', hub: 'Kinshasa', marchandise: 'Consommables médicaux', conteneurs: ['MSCU 430081-5'], poids: 7600, valeurCAF: 39800, etape: 9, statut: 'Clôturé', ouverture: '2026-10-09', eta: '2026-11-02', honoraires: 1300, debours: 4200, droitsEstimes: 4200 },
  { id: 'BT-VEH-26-0447', client: 'Lualaba Copper Holdings SA', type: 'Import', mode: 'Routier', corridor: 'Durban → Kasumbalesa → Kolwezi', hub: 'Kolwezi', marchandise: '3 × Camions-bennes Volvo FMX', conteneurs: ['CONVOI — 3 unités'], poids: 36000, valeurCAF: 540000, etape: 3, statut: 'Alerte', ouverture: '2026-11-26', eta: '2026-12-09', honoraires: 5600, debours: 0, droitsEstimes: 81000, alerte: 'FERI à régulariser avant la déclaration' , missingDoc: 'FERI' },
];

export const DOSSIERS: Dossier[] = SEEDS.map((s, i) => {
  const declarant = s.declarant ?? DECLARANTS[i % DECLARANTS.length];
  const { missingDoc, ...rest } = s;
  return {
    ...rest,
    declarant,
    documents: buildDocs(s.etape, missingDoc),
    historique: buildHistory(s.etape, s.ouverture, declarant),
  };
});

export const VEHICULES: Vehicule[] = [
  { vin: 'JTEBH3FJ70K204118', marque: 'Toyota', modele: 'Land Cruiser 79 DC', annee: 2026, categorie: 'Véhicule léger', client: 'Groupe Ngoy Motors', dossier: 'BT-VEH-26-0425', etape: 4, valeur: 49600, hub: 'Lubumbashi' },
  { vin: 'JTEBH3FJ70K204125', marque: 'Toyota', modele: 'Land Cruiser 79 DC', annee: 2026, categorie: 'Véhicule léger', client: 'Groupe Ngoy Motors', dossier: 'BT-VEH-26-0425', etape: 4, valeur: 49600, hub: 'Lubumbashi' },
  { vin: 'JTEBH3FJ70K204131', marque: 'Toyota', modele: 'Land Cruiser 79 DC', annee: 2026, categorie: 'Véhicule léger', client: 'Groupe Ngoy Motors', dossier: 'BT-VEH-26-0425', etape: 3, valeur: 49600, hub: 'Lubumbashi' },
  { vin: 'JTEBH3FJ70K204140', marque: 'Toyota', modele: 'Land Cruiser 79 DC', annee: 2026, categorie: 'Véhicule léger', client: 'Groupe Ngoy Motors', dossier: 'BT-VEH-26-0425', etape: 2, valeur: 49600, hub: 'Lubumbashi' },
  { vin: 'JTEBH3FJ70K204152', marque: 'Toyota', modele: 'Land Cruiser 79 DC', annee: 2026, categorie: 'Véhicule léger', client: 'Groupe Ngoy Motors', dossier: 'BT-VEH-26-0425', etape: 1, valeur: 49600, hub: 'Lubumbashi' },
  { vin: 'JTEBH3FJ70K204166', marque: 'Toyota', modele: 'Land Cruiser 79 DC', annee: 2026, categorie: 'Véhicule léger', client: 'Groupe Ngoy Motors', dossier: 'BT-VEH-26-0425', etape: 0, valeur: 49600, hub: 'Lubumbashi' },
  { vin: 'JTMW43FV40D118237', marque: 'Toyota', modele: 'RAV4 2.5 Hybrid', annee: 2022, categorie: 'Véhicule léger', client: 'M. Fabrice Lukusa', dossier: 'BT-VEH-26-0436', etape: 6, plaque: '1234 AB 01', valeur: 21500, hub: 'Kinshasa' },
  { vin: 'YV2XTY0G3TB811402', marque: 'Volvo', modele: 'FMX 500 8×4 Benne', annee: 2025, categorie: 'Camion', client: 'Lualaba Copper Holdings SA', dossier: 'BT-VEH-26-0447', etape: 0, valeur: 180000, hub: 'Kolwezi' },
  { vin: 'YV2XTY0G3TB811419', marque: 'Volvo', modele: 'FMX 500 8×4 Benne', annee: 2025, categorie: 'Camion', client: 'Lualaba Copper Holdings SA', dossier: 'BT-VEH-26-0447', etape: 0, valeur: 180000, hub: 'Kolwezi' },
  { vin: 'YV2XTY0G3TB811426', marque: 'Volvo', modele: 'FMX 500 8×4 Benne', annee: 2025, categorie: 'Camion', client: 'Lualaba Copper Holdings SA', dossier: 'BT-VEH-26-0447', etape: 0, valeur: 180000, hub: 'Kolwezi' },
  { vin: 'CAT0336GCKTA02815', marque: 'Caterpillar', modele: '336 GC Pelle hydraulique', annee: 2025, categorie: 'Engin lourd', client: 'Sud-Kasaï Équipements', dossier: 'BT-IMP-26-0438', etape: 0, valeur: 198000, hub: 'Lubumbashi' },
  { vin: 'CAT0336GCKTA02822', marque: 'Caterpillar', modele: '336 GC Pelle hydraulique', annee: 2025, categorie: 'Engin lourd', client: 'Sud-Kasaï Équipements', dossier: 'BT-IMP-26-0438', etape: 0, valeur: 198000, hub: 'Lubumbashi' },
  { vin: 'KMJRD37FP5K001934', marque: 'Hyundai', modele: 'County 29 places', annee: 2024, categorie: 'Bus', client: 'Congo Bâtiment & Travaux', dossier: 'BT-IMP-26-0398', etape: 5, plaque: '5521 CD 01', valeur: 64000, hub: 'Kinshasa' },
  { vin: 'WDB9634031L987654', marque: 'Mercedes-Benz', modele: 'Actros 3344 Tracteur', annee: 2023, categorie: 'Camion', client: 'Copperbelt Logistics Zambia Ltd', dossier: 'BT-IMP-26-0401', etape: 6, plaque: '8870 KT 22', valeur: 96000, hub: 'Lubumbashi' },
];

export const CAMIONS: Camion[] = [
  { plaque: '4421 AC 22', modele: 'Mercedes-Benz Actros 3344', type: 'Tracteur', statut: 'En voyage', chauffeur: 'Héritier Banza', km: 284310, hub: 'Lubumbashi', assurance: '2027-03-31', carteJaune: '2027-01-15', controleTechnique: '2026-12-20', prochaineRevision: 290000, consommation: 38.2 },
  { plaque: '4425 AC 22', modele: 'Scania R450', type: 'Tracteur', statut: 'En voyage', chauffeur: 'Patient Kalenga', km: 198770, hub: 'Lubumbashi', assurance: '2027-03-31', carteJaune: '2026-12-12', controleTechnique: '2027-04-02', prochaineRevision: 200000, consommation: 35.6 },
  { plaque: '4430 AC 22', modele: 'MAN TGS 33.440', type: 'Tracteur', statut: 'En voyage', chauffeur: 'Serge Kapenda', km: 342105, hub: 'Kasumbalesa', assurance: '2027-03-31', carteJaune: '2027-05-30', controleTechnique: '2027-02-11', prochaineRevision: 345000, consommation: 39.1 },
  { plaque: '4438 AC 22', modele: 'Sinotruk Howo A7', type: 'Plateau', statut: 'Disponible', chauffeur: 'Didier Mutombo', km: 156200, hub: 'Kolwezi', assurance: '2027-06-30', carteJaune: '2027-06-30', controleTechnique: '2027-03-15', prochaineRevision: 160000, consommation: 41.0 },
  { plaque: '4442 AC 22', modele: 'Mercedes-Benz Actros 4151', type: 'Porte-char', statut: 'En voyage', chauffeur: 'Junior Kayembe', km: 121940, hub: 'Kasumbalesa', assurance: '2027-03-31', carteJaune: '2027-01-15', controleTechnique: '2027-01-09', prochaineRevision: 125000, consommation: 46.3 },
  { plaque: '4450 AC 22', modele: 'Scania G410', type: 'Citerne', statut: 'En voyage', chauffeur: 'Bienvenu Ilunga', km: 233580, hub: 'Kolwezi', assurance: '2027-03-31', carteJaune: '2027-02-28', controleTechnique: '2026-12-15', prochaineRevision: 240000, consommation: 37.4 },
  { plaque: '7712 BK 01', modele: 'MAN TGS 26.400', type: 'Plateau', statut: 'Maintenance', chauffeur: '—', km: 401220, hub: 'Kinshasa', assurance: '2027-01-31', carteJaune: '—', controleTechnique: '2026-12-09', prochaineRevision: 400000, consommation: 36.8 },
  { plaque: '7718 BK 01', modele: 'Mercedes-Benz Actros 3344', type: 'Tracteur', statut: 'Disponible', chauffeur: 'Glody Mavungu', km: 88410, hub: 'Matadi', assurance: '2027-06-30', carteJaune: '—', controleTechnique: '2027-05-22', prochaineRevision: 90000, consommation: 34.9 },
  { plaque: '7725 BK 01', modele: 'Volvo FH 460', type: 'Tracteur', statut: 'En voyage', chauffeur: 'Cédric Nsimba', km: 175300, hub: 'Matadi', assurance: '2027-06-30', carteJaune: '—', controleTechnique: '2027-03-01', prochaineRevision: 180000, consommation: 33.7 },
  { plaque: '4461 AC 22', modele: 'Sinotruk Howo A7', type: 'Tracteur', statut: 'Maintenance', chauffeur: '—', km: 265880, hub: 'Lubumbashi', assurance: '2027-03-31', carteJaune: '2027-03-31', controleTechnique: '2027-01-20', prochaineRevision: 265000, consommation: 42.5 },
];

export const VOYAGES: Voyage[] = [
  {
    id: 'VY-26-1182', camion: '4421 AC 22', chauffeur: 'Héritier Banza', origine: 'Durban (ZA)', destination: 'Kolwezi', dossier: 'BT-IMP-26-0418', conteneur: 'MSCU 482193-0', depart: '2026-11-29', etaArrivee: '2026-12-10', progression: 72, position: 'Kapiri Mposhi (ZM)', statut: 'En route', fraisRoute: 2850,
    checkpoints: [
      { lieu: 'Durban', date: '2026-11-29', done: true }, { lieu: 'Beitbridge', date: '2026-12-01', done: true }, { lieu: 'Chirundu', date: '2026-12-03', done: true }, { lieu: 'Kapiri Mposhi', date: '2026-12-06', done: true }, { lieu: 'Kasumbalesa', done: false }, { lieu: 'Kolwezi', done: false },
    ],
  },
  {
    id: 'VY-26-1183', camion: '4425 AC 22', chauffeur: 'Patient Kalenga', origine: 'Durban (ZA)', destination: 'Kolwezi', dossier: 'BT-IMP-26-0418', conteneur: 'MSCU 482207-4', depart: '2026-11-29', etaArrivee: '2026-12-10', progression: 68, position: 'Kapiri Mposhi (ZM)', statut: 'En route', fraisRoute: 2790,
    checkpoints: [
      { lieu: 'Durban', date: '2026-11-29', done: true }, { lieu: 'Beitbridge', date: '2026-12-01', done: true }, { lieu: 'Chirundu', date: '2026-12-03', done: true }, { lieu: 'Kapiri Mposhi', date: '2026-12-06', done: true }, { lieu: 'Kasumbalesa', done: false }, { lieu: 'Kolwezi', done: false },
    ],
  },
  {
    id: 'VY-26-1186', camion: '4430 AC 22', chauffeur: 'Serge Kapenda', origine: 'Kolwezi', destination: 'Ndola (ZM)', dossier: 'BT-TRA-26-0430', conteneur: 'Cathodes — lot 3/8', depart: '2026-12-03', etaArrivee: '2026-12-06', progression: 55, position: 'Poste frontière Kasumbalesa', statut: 'Attente frontière', fraisRoute: 640,
    checkpoints: [
      { lieu: 'Kolwezi', date: '2026-12-03', done: true }, { lieu: 'Likasi', date: '2026-12-03', done: true }, { lieu: 'Lubumbashi', date: '2026-12-04', done: true }, { lieu: 'Kasumbalesa', date: '2026-12-04', done: true }, { lieu: 'Ndola', done: false },
    ],
  },
  {
    id: 'VY-26-1188', camion: '4442 AC 22', chauffeur: 'Junior Kayembe', origine: 'Kasumbalesa', destination: 'Kolwezi', dossier: 'BT-AT-26-0441', conteneur: 'Grue Liebherr LTM 100t', depart: '2026-12-05', etaArrivee: '2026-12-09', progression: 40, position: 'Lubumbashi — escorte convoi', statut: 'En route', fraisRoute: 1980,
    checkpoints: [
      { lieu: 'Kasumbalesa', date: '2026-12-05', done: true }, { lieu: 'Lubumbashi', date: '2026-12-06', done: true }, { lieu: 'Likasi', done: false }, { lieu: 'Kolwezi', done: false },
    ],
  },
  {
    id: 'VY-26-1189', camion: '4450 AC 22', chauffeur: 'Bienvenu Ilunga', origine: 'Ndola (ZM)', destination: 'Kolwezi', dossier: 'BT-TRA-26-0446', conteneur: 'Citerne ADR 2/4', depart: '2026-12-04', etaArrivee: '2026-12-08', progression: 85, position: 'Likasi', statut: 'En route', fraisRoute: 720,
    checkpoints: [
      { lieu: 'Ndola', date: '2026-12-04', done: true }, { lieu: 'Kasumbalesa', date: '2026-12-05', done: true }, { lieu: 'Lubumbashi', date: '2026-12-06', done: true }, { lieu: 'Likasi', date: '2026-12-07', done: true }, { lieu: 'Kolwezi', done: false },
    ],
  },
  {
    id: 'VY-26-1190', camion: '7725 BK 01', chauffeur: 'Cédric Nsimba', origine: 'Matadi', destination: 'Kinshasa', dossier: 'BT-IMP-26-0440', conteneur: 'TGHU 662094-8', depart: '2026-12-06', etaArrivee: '2026-12-07', progression: 60, position: 'Kasangulu (RN1)', statut: 'En route', fraisRoute: 410,
    checkpoints: [
      { lieu: 'Matadi', date: '2026-12-06', done: true }, { lieu: 'Mbanza-Ngungu', date: '2026-12-06', done: true }, { lieu: 'Kasangulu', date: '2026-12-07', done: true }, { lieu: 'Kinshasa', done: false },
    ],
  },
];

export const COTATIONS: Cotation[] = [
  { id: 'CT-26-0612', client: 'Haut-Katanga Énergie', service: 'Dédouanement + transport', trajet: 'Durban → Lubumbashi', date: '2026-12-06', montant: 18400, statut: 'Envoyée', commercial: 'Rose Kanku', source: 'E-mail' },
  { id: 'CT-26-0611', client: 'Mines de Kipushi (prospect)', service: 'Transit international', trajet: 'Kipushi → Dar es Salaam', date: '2026-12-05', montant: 42600, statut: 'Brouillon', commercial: 'Michel Lubaki', source: 'Site web' },
  { id: 'CT-26-0609', client: 'Kivu Agro Import SARL', service: 'Dédouanement maritime', trajet: 'Matadi → Kinshasa', date: '2026-12-04', montant: 4900, statut: 'Acceptée', commercial: 'Rose Kanku', source: 'WhatsApp' },
  { id: 'CT-26-0605', client: 'Sud-Kasaï Équipements', service: 'Engins lourds clé en main', trajet: 'Dar es Salaam → Lubumbashi', date: '2026-12-01', montant: 26800, statut: 'Acceptée', commercial: 'Michel Lubaki', source: 'Téléphone' },
  { id: 'CT-26-0601', client: 'Mme Nathalie Mbala', service: 'Dédouanement + immatriculation véhicule', trajet: 'Anvers → Kinshasa', date: '2026-11-29', montant: 1850, statut: 'Envoyée', commercial: 'Rose Kanku', source: 'Site web' },
  { id: 'CT-26-0598', client: 'Ets. Kamanda & Fils', service: 'Transport routier', trajet: 'Matadi → Kinshasa', date: '2026-11-27', montant: 3200, statut: 'Refusée', commercial: 'Michel Lubaki', source: 'Téléphone' },
  { id: 'CT-26-0594', client: 'Copperbelt Logistics Zambia Ltd', service: 'Transit international', trajet: 'Kolwezi → Ndola', date: '2026-11-24', montant: 14900, statut: 'Acceptée', commercial: 'Rose Kanku', source: 'E-mail' },
  { id: 'CT-26-0590', client: 'Groupe Ngoy Motors', service: 'Dédouanement + immatriculation véhicule', trajet: 'Dar es Salaam → Lubumbashi', date: '2026-11-20', montant: 12600, statut: 'Acceptée', commercial: 'Michel Lubaki', source: 'E-mail' },
  { id: 'CT-26-0587', client: 'Brasserie du Fleuve (prospect)', service: 'Import-export', trajet: 'Matadi → Kinshasa', date: '2026-11-18', montant: 9700, statut: 'Expirée', commercial: 'Rose Kanku', source: 'Site web' },
];

export const FACTURES: Facture[] = [
  { id: 'FA-26-1204', client: 'Lualaba Copper Holdings SA', dossier: 'BT-IMP-26-0418', emission: '2026-12-05', echeance: '2027-01-04', honoraires: 4800, debours: 61800, tva: 768, paye: 0, devise: 'USD', statut: 'En attente' },
  { id: 'FA-26-1203', client: 'Groupe Ngoy Motors', dossier: 'BT-VEH-26-0425', emission: '2026-12-03', echeance: '2026-12-18', honoraires: 5400, debours: 88900, tva: 864, paye: 50000, devise: 'USD', statut: 'Partielle' },
  { id: 'FA-26-1199', client: 'Tshala Pharma Distribution', dossier: 'BT-IMP-26-0427', emission: '2026-12-02', echeance: '2026-12-17', honoraires: 1800, debours: 9100, tva: 288, paye: 11188, devise: 'USD', statut: 'Payée' },
  { id: 'FA-26-1192', client: 'Haut-Katanga Énergie', dossier: 'BT-IMP-26-0401', emission: '2026-11-08', echeance: '2026-11-23', honoraires: 6900, debours: 104200, tva: 1104, paye: 0, devise: 'USD', statut: 'En retard' },
  { id: 'FA-26-1188', client: 'M. Fabrice Lukusa', dossier: 'BT-VEH-26-0436', emission: '2026-11-21', echeance: '2026-11-28', honoraires: 650, debours: 6800, tva: 104, paye: 7554, devise: 'USD', statut: 'Payée' },
  { id: 'FA-26-1185', client: 'Congo Bâtiment & Travaux', dossier: 'BT-IMP-26-0398', emission: '2026-11-15', echeance: '2026-11-30', honoraires: 3700, debours: 28600, tva: 592, paye: 0, devise: 'USD', statut: 'En retard' },
  { id: 'FA-26-1181', client: 'Groupe Ngoy Motors', dossier: 'BT-IMP-26-0412', emission: '2026-11-13', echeance: '2026-11-28', honoraires: 1900, debours: 15900, tva: 304, paye: 18104, devise: 'USD', statut: 'Payée' },
  { id: 'FA-26-1177', client: 'Mwana Distribution SARL', dossier: 'BT-IMP-26-0395', emission: '2026-11-10', echeance: '2026-11-25', honoraires: 3_450_000, debours: 22_100_000, tva: 552_000, paye: 26_102_000, devise: 'CDF', statut: 'Payée' },
  { id: 'FA-26-1172', client: 'Copperbelt Logistics Zambia Ltd', dossier: 'BT-TRA-26-0388', emission: '2026-11-06', echeance: '2026-12-06', honoraires: 5800, debours: 3900, tva: 928, paye: 0, devise: 'USD', statut: 'En retard' },
  { id: 'FA-26-1168', client: 'Tshala Pharma Distribution', dossier: 'BT-IMP-26-0409', emission: '2026-11-03', echeance: '2026-11-18', honoraires: 1300, debours: 4200, tva: 208, paye: 5708, devise: 'USD', statut: 'Payée' },
  { id: 'FA-26-1164', client: 'Sud-Kasaï Équipements', dossier: 'BT-IMP-26-0384', emission: '2026-10-28', echeance: '2026-11-27', honoraires: 4100, debours: 38200, tva: 656, paye: 20000, devise: 'USD', statut: 'Partielle' },
];

export const COMPTES: CompteTresorerie[] = [
  { id: 'BQ-01', nom: 'Rawbank — Compte courant USD', type: 'Banque', devise: 'USD', solde: 486320, hub: 'Kinshasa' },
  { id: 'BQ-02', nom: 'Equity BCDC — Compte USD', type: 'Banque', devise: 'USD', solde: 312870, hub: 'Lubumbashi' },
  { id: 'BQ-03', nom: 'TMB — Compte CDF', type: 'Banque', devise: 'CDF', solde: 184_500_000, hub: 'Kinshasa' },
  { id: 'CA-01', nom: 'Caisse siège Kinshasa', type: 'Caisse', devise: 'USD', solde: 18450, hub: 'Kinshasa' },
  { id: 'CA-02', nom: 'Caisse Lubumbashi', type: 'Caisse', devise: 'USD', solde: 24780, hub: 'Lubumbashi' },
  { id: 'CA-03', nom: 'Caisse Kasumbalesa (frontière)', type: 'Caisse', devise: 'USD', solde: 9620, hub: 'Kasumbalesa' },
  { id: 'CA-04', nom: 'Caisse Matadi', type: 'Caisse', devise: 'CDF', solde: 21_300_000, hub: 'Matadi' },
  { id: 'MM-01', nom: 'M-Pesa Business', type: 'Mobile Money', devise: 'USD', solde: 6340, hub: 'Kinshasa' },
];

export const MOUVEMENTS: Mouvement[] = [
  { id: 'MV-8841', date: '2026-12-07T08:42:00', compte: 'Caisse Kasumbalesa (frontière)', libelle: 'Frais pont-bascule & parking — lot cathodes', categorie: 'Frais frontière', montant: -420, devise: 'USD', dossier: 'BT-TRA-26-0430', valide: false },
  { id: 'MV-8840', date: '2026-12-06T16:10:00', compte: 'Rawbank — Compte courant USD', libelle: 'Règlement FA-26-1199 — Tshala Pharma', categorie: 'Encaissement client', montant: 11188, devise: 'USD', valide: true },
  { id: 'MV-8839', date: '2026-12-06T11:25:00', compte: 'Equity BCDC — Compte USD', libelle: 'Paiement droits DGDA — Land Cruiser × 6', categorie: 'Débours douane', montant: -88900, devise: 'USD', dossier: 'BT-VEH-26-0425', valide: true },
  { id: 'MV-8838', date: '2026-12-06T09:02:00', compte: 'Caisse Lubumbashi', libelle: 'Avance carburant — VY-26-1188 (convoi grue)', categorie: 'Carburant', montant: -1250, devise: 'USD', dossier: 'BT-AT-26-0441', valide: true },
  { id: 'MV-8837', date: '2026-12-05T15:40:00', compte: 'Equity BCDC — Compte USD', libelle: 'Acompte FA-26-1203 — Groupe Ngoy Motors', categorie: 'Encaissement client', montant: 50000, devise: 'USD', valide: true },
  { id: 'MV-8836', date: '2026-12-05T10:15:00', compte: 'Caisse Matadi', libelle: 'Manutention SCTP — 2 conteneurs riz', categorie: 'Manutention', montant: -3_850_000, devise: 'CDF', dossier: 'BT-IMP-26-0433', valide: true },
  { id: 'MV-8835', date: '2026-12-04T14:30:00', compte: 'Rawbank — Compte courant USD', libelle: 'Provision client — Lualaba Copper Holdings', categorie: 'Provision client', montant: 70000, devise: 'USD', dossier: 'BT-IMP-26-0418', valide: true },
  { id: 'MV-8834', date: '2026-12-04T09:12:00', compte: 'Caisse siège Kinshasa', libelle: 'Frais OCC — inspection produits pharma', categorie: 'Débours OCC', montant: -640, devise: 'USD', dossier: 'BT-IMP-26-0427', valide: true },
  { id: 'MV-8833', date: '2026-12-03T17:45:00', compte: 'M-Pesa Business', libelle: 'Encaissement M. Lukusa — solde dossier', categorie: 'Encaissement client', montant: 1200, devise: 'USD', valide: true },
  { id: 'MV-8832', date: '2026-12-03T08:20:00', compte: 'Caisse Kasumbalesa (frontière)', libelle: 'Frais de passage frontière — VY-26-1189', categorie: 'Frais frontière', montant: -185, devise: 'USD', dossier: 'BT-TRA-26-0446', valide: false },
];

export const EMPLOYES: Employe[] = [
  { matricule: 'BT-0001', nom: 'Christian Kasongo', poste: 'Directeur Général', departement: 'Direction', hub: 'Kinshasa', entree: '2016-04-01', salaire: 6500, statut: 'Actif' },
  { matricule: 'BT-0004', nom: 'Rose Kanku', poste: 'Responsable commerciale', departement: 'Commercial', hub: 'Kinshasa', entree: '2019-02-11', salaire: 2400, statut: 'Actif' },
  { matricule: 'BT-0007', nom: 'Joël Mbuyi', poste: 'Déclarant en douane senior', departement: 'Transit & Douane', hub: 'Matadi', entree: '2018-07-23', salaire: 1900, statut: 'Actif' },
  { matricule: 'BT-0009', nom: 'Esther Kalala', poste: 'Déclarante en douane', departement: 'Transit & Douane', hub: 'Lubumbashi', entree: '2020-01-06', salaire: 1500, statut: 'Actif' },
  { matricule: 'BT-0012', nom: 'Christian Kabila', poste: 'Chef de hub', departement: 'Opérations', hub: 'Kasumbalesa', entree: '2019-09-16', salaire: 2100, statut: 'Mission' },
  { matricule: 'BT-0015', nom: 'Nadine Mukendi', poste: 'Déclarante en douane', departement: 'Transit & Douane', hub: 'Kinshasa', entree: '2021-05-03', salaire: 1400, statut: 'Actif' },
  { matricule: 'BT-0016', nom: 'Alain Tshibangu', poste: 'Chef de hub', departement: 'Opérations', hub: 'Kolwezi', entree: '2020-03-02', salaire: 2100, statut: 'Actif' },
  { matricule: 'BT-0019', nom: 'Michel Lubaki', poste: 'Commercial grands comptes', departement: 'Commercial', hub: 'Lubumbashi', entree: '2022-08-29', salaire: 1800, statut: 'Actif' },
  { matricule: 'BT-0021', nom: 'Aimée Lokondo', poste: 'Chef comptable', departement: 'Finance', hub: 'Kinshasa', entree: '2018-01-15', salaire: 2300, statut: 'Congé' },
  { matricule: 'BT-0024', nom: 'Héritier Banza', poste: 'Chauffeur poids lourd', departement: 'Flotte', hub: 'Lubumbashi', entree: '2021-11-08', salaire: 750, statut: 'Mission' },
  { matricule: 'BT-0025', nom: 'Patient Kalenga', poste: 'Chauffeur poids lourd', departement: 'Flotte', hub: 'Lubumbashi', entree: '2022-02-14', salaire: 720, statut: 'Mission' },
  { matricule: 'BT-0027', nom: 'Serge Kapenda', poste: 'Chauffeur poids lourd', departement: 'Flotte', hub: 'Kasumbalesa', entree: '2020-06-01', salaire: 760, statut: 'Mission' },
  { matricule: 'BT-0029', nom: 'Junior Kayembe', poste: 'Chauffeur convoi exceptionnel', departement: 'Flotte', hub: 'Kasumbalesa', entree: '2019-10-21', salaire: 900, statut: 'Mission' },
  { matricule: 'BT-0031', nom: 'Bienvenu Ilunga', poste: 'Chauffeur ADR (matières dangereuses)', departement: 'Flotte', hub: 'Kolwezi', entree: '2021-03-29', salaire: 850, statut: 'Mission' },
  { matricule: 'BT-0033', nom: 'Gaston Mpiana', poste: 'Chef d\'atelier', departement: 'Maintenance', hub: 'Lubumbashi', entree: '2017-08-14', salaire: 1300, statut: 'Actif' },
  { matricule: 'BT-0011', nom: 'Grâce Mavungu', poste: 'Responsable RH & administration', departement: 'Ressources humaines', hub: 'Kinshasa', entree: '2019-06-03', salaire: 2000, statut: 'Actif' },
  { matricule: 'BT-0036', nom: 'Sylvie Nzuzi', poste: 'Agent immatriculation', departement: 'Assistance administrative', hub: 'Kinshasa', entree: '2023-04-17', salaire: 950, statut: 'Actif' },
];

export const CA_MENSUEL = [
  { mois: 'Janv.', honoraires: 61200, debours: 412000 },
  { mois: 'Févr.', honoraires: 58800, debours: 389000 },
  { mois: 'Mars', honoraires: 70400, debours: 455000 },
  { mois: 'Avr.', honoraires: 66900, debours: 431000 },
  { mois: 'Mai', honoraires: 74100, debours: 498000 },
  { mois: 'Juin', honoraires: 79800, debours: 520000 },
  { mois: 'Juil.', honoraires: 76300, debours: 506000 },
  { mois: 'Août', honoraires: 82500, debours: 548000 },
  { mois: 'Sept.', honoraires: 88900, debours: 579000 },
  { mois: 'Oct.', honoraires: 91200, debours: 601000 },
  { mois: 'Nov.', honoraires: 97600, debours: 642000 },
  { mois: 'Déc.', honoraires: 38400, debours: 251000 },
];

export const DELAI_CORRIDOR = [
  { corridor: 'Matadi → Kin.', jours: 9.4, objectif: 8 },
  { corridor: 'Durban → Lshi', jours: 16.8, objectif: 15 },
  { corridor: 'Dar → Lshi', jours: 18.2, objectif: 16 },
  { corridor: 'Kasumbalesa', jours: 2.6, objectif: 2 },
  { corridor: 'Aérien FIH', jours: 3.1, objectif: 3 },
];

export const NOTIFICATIONS = [
  { id: 1, type: 'danger', titre: 'Franchise conteneurs', texte: 'BT-IMP-26-0421 : franchise CMA CGM expire demain (4 × 20\').', temps: 'il y a 12 min' },
  { id: 2, type: 'danger', titre: 'Dossier bloqué', texte: 'BT-TRA-26-0430 bloqué à Kasumbalesa (écart de poids).', temps: 'il y a 1 h' },
  { id: 3, type: 'warning', titre: 'Contrôle technique', texte: 'Camion 7712 BK 01 : contrôle technique dans 2 jours.', temps: 'il y a 3 h' },
  { id: 4, type: 'info', titre: 'Nouvelle demande de devis', texte: 'Mines de Kipushi — via le site web (transit vers Dar es Salaam).', temps: 'il y a 5 h' },
  { id: 5, type: 'success', titre: 'Paiement reçu', texte: 'Tshala Pharma a réglé FA-26-1199 (11 188 USD).', temps: 'hier' },
];
