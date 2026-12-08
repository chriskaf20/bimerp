# BIM TRANS ERP — Démo

Démonstration interactive de l'ERP de BIM TRANS SARL (transport, douane, logistique).
Toutes les données sont fictives et restent dans le navigateur (localStorage).

## Lancer la démo

- **Windows** : double-cliquez sur `Lancer la demo.bat`, puis ouvrez http://localhost:5180
- **Terminal** : `npm install` puis `npm run dev`

Pour une version statique à héberger : `npm run build` produit le dossier `dist/`.

## Modules

| Module | Ce qu'on peut montrer |
|---|---|
| Direction générale | Tous les documents de l'entreprise classés par dossier (statuts, agréments, contrats, assurances, PV…), parapheur électronique (signer / rejeter), registre du courrier, échéances réglementaires |
| Missions & objectifs | Missions terrain, projets internes et missions client : tâches cochables qui font avancer la progression, budget, per diem, équipe ; planning Gantt ; objectifs 2026 |
| Tableau de bord | KPI, CA, alertes (franchises, blocages), pipeline, voyages, activité par hub |
| Dossiers de transit | Liste + vue Kanban, filtres, création de dossier avec estimation des droits |
| Simulateur droits & taxes | Droit de douane, TVA, OCC, DGDA, FERI, SEGUCE et frais de passage selon la marchandise, le régime (droit commun, Code minier, admission temporaire, exonéré) et le point d'entrée ; pré-rempli depuis un dossier ; enregistre l'estimation dans le dossier ou crée une cotation avec la provision. Barème modifiable (taux de démonstration à valider) |
| Fiche dossier | 10 étapes (FERI → SYDONIA → OCC → BAE), documents à cocher, honoraires / débours, journal d'audit |
| Logistique & entrepôts | Stock sous douane par emplacement, capacité des zones, planning des enlèvements, sous-traitants. **Surestaries chiffrées** : montant déjà dû, coût prévu selon le plan, courbe sur 21 jours, paliers armateur, simulateur de date de restitution par conteneur |
| Véhicules & immatriculation | Parcours dédouanement → plaque DGI → remise client |
| Flotte & voyages | **Carte en direct** des corridors Sud, Dar es Salaam et Ouest (coordonnées réelles, vues Copperbelt et Ouest), distance restante, arrivée recalculée avec l'attente aux frontières, alerte de retard ; checkpoints, parc, échéances (assurance, CT, carte jaune) |
| Relation client | Messagerie unifiée (WhatsApp, e-mail, appels) avec réponse, prospects en Kanban, campagnes, réclamations et satisfaction |
| Cotations | Calculateur depuis la grille tarifaire, aperçu du devis PDF |
| Clients | Plafonds de crédit, encours, dossiers et factures par client |
| Facturation | Honoraires / débours séparés, USD & CDF, encaissements, balance âgée |
| Trésorerie | Banques, caisses de hub, mobile money, validation des dépenses |
| Ressources humaines | Dossier employé, congés (valider / refuser + calendrier), présences, paie (CNSS, INPP, ONEM, IPR), recrutement, formations, évaluations |
| Biens & équipements | Ordinateurs, téléphones, imprimantes, groupes électrogènes, véhicules de service : affectation, état, amortissement, garanties, demandes de matériel |
| Portail client | Ce que voit le client : étapes, position du camion sur la carte, franchise de ses conteneurs, documents, factures + notifications WhatsApp |
| Rapports | Délais par corridor, rentabilité par hub, top clients |

## Droits d'accès par profil

Chaque profil ne voit que les modules de son poste (menu, adresse directe et contenu des pages).
Menu utilisateur → « Voir la démo avec un autre profil » pour changer de rôle en direct.

| Profil | Modules | Restrictions dans les pages |
|---|---|---|
| Directeur Général | Tous | — |
| Déclarant en douane | Tableau de bord, dossiers, simulateur, logistique, flotte, véhicules, relation client, missions, RH, biens | Pas de chiffre d'affaires ni de créances ; RH = son espace employé ; biens = son matériel ; ses missions seulement |
| Chef comptable | Tableau de bord, facturation, trésorerie, simulateur, cotations, clients, rapports, direction, missions, RH, biens | Direction = documents non confidentiels ; RH = paie + son espace ; son matériel |
| Responsable RH | RH, biens, direction, missions | Direction = documents non confidentiels |
| Client | Portail client | Uniquement les expéditions et factures de sa société |

Les règles sont définies dans `src/lib/access.ts`.

## Conseils de présentation

1. Connectez-vous en tant que **Directeur Général**.
2. Tableau de bord → cliquez sur l'alerte **BT-IMP-26-0421** (franchise J-1).
3. Dans la fiche dossier, cochez un document puis cliquez **Valider** : le client est notifié.
4. Changez de hub en haut (ex. *Kasumbalesa*) : tout se filtre.
5. **Simulateur droits & taxes** → « Partir d'un dossier » : *BT-IMP-26-0418* (Lualaba, Code minier). Changez le régime, puis **Créer une cotation avec cette provision → Générer le devis**.
   - **Logistique → Conteneurs & surestaries** : montrez « déjà dû », « coût prévu » et la courbe ; **Simuler** sur *HLXU 345527-3* et déplacez le curseur.
   - **Flotte → Carte en direct** : cliquez un camion dans la liste, la carte zoome ; « Prévenir le client du retard ».
6. **Direction générale → Parapheur** : signez un document.
7. **Missions** : ouvrez « Ouverture du hub de Kolwezi », cochez une tâche, la progression bouge.
8. **Relation client** : répondez à Sarah Ilunga sur WhatsApp.
9. **Biens & équipements** : filtrez *Informatique*, ouvrez un ordinateur.
10. Terminez par le **Portail client**.
11. Menu utilisateur → passez sur **Joël Mbuyi (déclarant)** : la trésorerie et la paie disparaissent, puis sur **Patrick Mwamba (client)** : il ne voit que ses expéditions.

Menu utilisateur → « Réinitialiser la démo » remet les données à zéro.

## Crédits

Icônes de fichiers et de marques : voir `public/icons/icons-credits.json`. Couche d'animation : `public/assets/motion/motion.css` (skill design-taste-frontend).
