// Contenu des vidéos. Chaque phrase décrit ce que la démo fait réellement.
// *mot* = mot accentué (terracotta), au plus un par ligne.
// shot / focus / click.target : noms de captures et de zones dans ../_captures/captures.json

const ROLE = {
  dg: { initials: 'CK', color: '#D94E2A', nom: 'Christian Kasongo', role: 'Directeur Général' },
  dec: { initials: 'JM', color: '#D97706', nom: 'Joël Mbuyi', role: 'Déclarant en douane' },
  cpt: { initials: 'AL', color: '#0F766E', nom: 'Aimée Lokondo', role: 'Chef comptable' },
  rh: { initials: 'GM', color: '#059669', nom: 'Grâce Mavungu', role: 'Responsable RH' },
  cl: { initials: 'PM', color: '#0E7490', nom: 'Patrick Mwamba', role: 'Client · Lualaba Copper' },
};

const hook = (r, when, need, dur = 4.6) => ({ type: 'hook', dur, when, name: ROLE[r].nom, role: ROLE[r].role, initials: ROLE[r].initials, color: ROLE[r].color, need });
const menu = (shot) => ({ shot, box: 'menu' });

export const VIDEOS = [
  // ───────────────────────────────────────── 1. Vue d'ensemble
  {
    folder: '00-vue-ensemble',
    title: 'ERP BIM TRANS — Un ERP, cinq profils',
    goal: 'Le client comprend que chaque personne ne voit que les modules de son métier, et comment c’est appliqué.',
    scenes: [
      { type: 'hook', dur: 4.6, when: 'BIM TRANS SARL · ERP transit, douane et transport', name: 'Cinq profils', role: 'Une seule plateforme, des accès différents', avatars: Object.values(ROLE), need: 'Chacun ne voit que *son* métier.' },
      { type: 'screen', dur: 6.8, side: 'left', shot: 'login', focus: [860, 110, 480, 440], maxZ: 1.6, hl1: 'profils', label: 'Connexion', head: 'Un compte par *personne*', detail: 'Le profil choisi à la connexion ouvre seulement les modules de son poste.' },
      { type: 'access', dur: 7, crop: menu('dg_dash'), who: ROLE.dg.nom, whoRole: ROLE.dg.role, initials: 'CK', color: ROLE.dg.color, label: 'Profil 1', head: 'Le DG voit *tout*', canTitle: 'Il peut', can: ['Piloter les 5 hubs', 'Signer au parapheur', 'Lire les documents confidentiels'], cannotTitle: 'Lui seul', cannot: null },
      { type: 'access', dur: 7, crop: menu('dec_dash'), who: ROLE.dec.nom, whoRole: ROLE.dec.role, initials: 'JM', color: ROLE.dec.color, label: 'Profil 2', head: 'Le déclarant voit ses *dossiers*', can: ['Valider les étapes douane', 'Répondre aux clients', 'Suivre conteneurs et camions'], cannotTitle: 'Masqué', cannot: ['Trésorerie', 'Facturation', 'Direction générale'] },
      { type: 'access', dur: 7, crop: menu('cpt_home'), who: ROLE.cpt.nom, whoRole: ROLE.cpt.role, initials: 'AL', color: ROLE.cpt.color, label: 'Profil 3', head: 'La comptable voit la *finance*', can: ['Facturer et encaisser', 'Valider les dépenses', 'Préparer la paie'], cannotTitle: 'Masqué', cannot: ['Dossiers de transit', 'Relation client', 'Documents confidentiels'] },
      { type: 'access', dur: 7, crop: menu('rh_personnel'), cropH: 760, who: ROLE.rh.nom, whoRole: ROLE.rh.role, initials: 'GM', color: ROLE.rh.color, label: 'Profil 4', head: 'La RH voit le *personnel*', can: ['Tenir les dossiers employés', 'Valider congés et présences', 'Suivre le matériel'], cannotTitle: 'Masqué', cannot: ['Opérations', 'Finance', 'Parapheur'] },
      { type: 'access', dur: 7, crop: { shot: 'cl_portail', box: [32, 80, 300, 680], bg: '#F4F6F9' }, cropH: 820, who: ROLE.cl.nom, whoRole: ROLE.cl.role, initials: 'PM', color: ROLE.cl.color, label: 'Profil 5', head: 'Le client voit ses *expéditions*', can: ['Suivre chaque étape', 'Télécharger ses documents', 'Payer ses factures'], cannotTitle: 'Masqué', cannot: ['Les autres clients', 'Tout l’ERP interne'] },
      {
        type: 'matrix', dur: 10.5, head: 'Qui voit *quoi*', rowH: 70,
        cols: [ROLE.dg, ROLE.dec, ROLE.cpt, ROLE.rh, ROLE.cl].map((r, i) => ({ ...r, role: ['DG', 'Déclarant', 'Comptable', 'RH', 'Client'][i] })),
        rows: [
          ['Tableau de bord', [1, 'Sans finances', 1, 0, 0]],
          ['Dossiers, logistique, flotte', [1, 1, 0, 0, 0]],
          ['Relation client', [1, 1, 0, 0, 0]],
          ['Cotations et clients', [1, 0, 1, 0, 0]],
          ['Facturation et trésorerie', [1, 0, 1, 0, 0]],
          ['Paie', [1, 0, 1, 1, 0]],
          ['Personnel et congés', [1, 'Le sien', 'Le sien', 1, 0]],
          ['Biens et équipements', [1, 'Le sien', 'Le sien', 1, 0]],
          ['Documents de direction', [1, 0, 'Partagés', 'Partagés', 0]],
          ['Parapheur et courrier', [1, 0, 0, 0, 0]],
          ['Portail client', ['Aperçu', 0, 0, 0, 'Le sien']],
        ],
      },
      { type: 'screen', dur: 6.8, side: 'right', shot: 'dec_refus', focus: 'bloc', maxZ: 1.6, label: 'Adresse tapée à la main', head: 'Le module reste *fermé*', detail: 'Le déclarant qui ouvre la trésorerie voit « Accès réservé », avec un retour à ses modules.' },
      { type: 'screen', dur: 6.8, side: 'left', shot: 'dg_switch', focus: 'menu', maxZ: 1.9, label: 'Pendant la démonstration', head: 'Changer de profil *en direct*', detail: 'Le menu utilisateur bascule d’un rôle à l’autre : l’écran change aussitôt.' },
      { type: 'end', dur: 5.4, claim: 'La bonne information, à la *bonne* personne', tag: 'ERP BIM TRANS · Transit, douane, transport et logistique' },
    ],
  },

  // ───────────────────────────────────────── 2. Directeur général
  {
    folder: '01-directeur-general',
    title: 'ERP BIM TRANS — Le Directeur Général',
    goal: 'Le client voit que le DG pilote les 5 hubs, signe sans papier et garde seul l’accès aux documents confidentiels.',
    scenes: [
      hook('dg', '08:00 · Siège de Kinshasa', 'Cinq hubs, une seule *vue* d’ensemble.'),
      { type: 'access', dur: 7, crop: menu('dg_dash'), label: 'Accès', head: 'Les 16 modules, *sans* exception', canTitle: 'Réservé au Directeur Général', can: ['Documents confidentiels', 'Parapheur et courrier', 'Toutes les missions et objectifs', 'Choisir qui voit quoi'] },
      { type: 'screen', dur: 7.2, side: 'left', shot: 'dg_dash', focus: [288, 190, 760, 200], hl1: 'kpis', focus2: 'ca', label: 'Tableau de bord', head: 'Toute l’activité en *un* écran', detail: 'Dossiers actifs, honoraires, créances et camions en route, pour les cinq hubs ou un seul.' },
      { type: 'screen', dur: 7.2, side: 'right', shot: 'dg_direction', focus: 'arbre', focus2: 'confidentiel', maxZ2: 2.0, label: 'Direction générale', head: 'Chaque document officiel, *classé*', detail: 'Statuts, agréments, contrats, assurances. Le cadenas marque ce que lui seul peut ouvrir.' },
      { type: 'screen', dur: 8, side: 'left', shot: 'dg_parapheur', focus: 'carte', maxZ: 1.9, label: 'Parapheur', head: 'Signer *sans* papier', detail: 'Ordre de virement de 31 900 $ pour la DGDA : signé, horodaté, le demandeur est prévenu.', click: { target: 'signer', after: 'dg_parapheur_apres', toast: true, focus2: [560, 650, 880, 240], hl2: 'toast', maxZ2: 1.5 } },
      { type: 'screen', dur: 7, side: 'right', shot: 'dg_gantt', focus: [288, 512, 800, 388], maxZ: 1.6, label: 'Missions & objectifs', head: 'Chaque mission, son *avancement*', detail: 'Planning de septembre à mars, tâches, budget et équipe de chaque mission.' },
      { type: 'screen', dur: 7, side: 'left', shot: 'dg_switch', focus: 'menu', maxZ: 1.9, label: 'Contrôle des accès', head: 'Voir l’ERP avec les yeux d’un *employé*', detail: 'Il change de profil en direct pour vérifier ce que chacun voit.' },
      { type: 'end', dur: 5.4, claim: 'Il voit tout et signe ce qui *engage* l’entreprise', tag: 'Profil Directeur Général · ERP BIM TRANS' },
    ],
  },

  // ───────────────────────────────────────── 3. Déclarant
  {
    folder: '02-declarant-douane',
    title: 'ERP BIM TRANS — Le déclarant en douane',
    goal: 'Le client voit qu’un déclarant fait tout son travail de dossier dans l’ERP sans voir les comptes de l’entreprise.',
    scenes: [
      hook('dec', '07:45 · Hub de Matadi', 'Une franchise expire *demain* sur BT-IMP-26-0421.'),
      { type: 'access', dur: 7, crop: menu('dec_dash'), label: 'Accès', head: '9 modules, tous liés à son *métier*', cannotTitle: 'Masqué pour ce profil', cannot: ['Direction générale', 'Facturation et trésorerie', 'Cotations et fiches clients', 'Rapports'] },
      { type: 'screen', dur: 7, side: 'left', shot: 'dec_dash', focus: 'franchises', maxZ: 1.7, label: 'Tableau de bord', head: 'Ses priorités, *sans* les finances', detail: 'Le chiffre d’affaires est remplacé par les conteneurs dont la franchise expire.' },
      { type: 'screen', dur: 8, side: 'right', shot: 'dec_dossier', focus: [420, 230, 760, 260], maxZ: 1.6, hl1: 'valider', label: 'Dossier de transit', head: 'Valider l’étape *suivante*', detail: 'Liquidation DGDA validée : le client est prévenu par e-mail et WhatsApp.', click: { target: 'valider', after: 'dec_dossier_apres', toast: true, focus2: [700, 640, 740, 260], hl2: 'toast', maxZ2: 1.5 } },
      { type: 'screen', dur: 8, side: 'left', shot: 'dec_relation', focus: [560, 520, 860, 350], maxZ: 1.6, hl1: 'saisie', label: 'Relation client', head: 'Répondre au client sur *WhatsApp*', detail: 'WhatsApp, e-mails et appels dans une seule boîte, rattachés au dossier.', click: { target: 'envoyer', after: 'dec_relation_apres', toast: true, focus2: [700, 560, 740, 340], hl2: 'toast', maxZ2: 1.6 } },
      { type: 'screen', dur: 7, side: 'right', shot: 'dec_logistique', focus: [289, 464, 850, 420], maxZ: 1.5, label: 'Logistique', head: 'Chaque conteneur, ses jours de *franchise*', detail: 'Le risque de surestaries apparaît avant qu’il coûte.' },
      { type: 'screen', dur: 8, side: 'left', shot: 'dec_conge', focus: 'formulaire', maxZ: 1.7, label: 'Mon espace employé', head: 'Demander un congé en *ligne*', detail: 'Son solde, ses demandes, ses bulletins. Rien sur les autres employés.', click: { target: 'envoyer', after: 'dec_conge_apres', toast: true, focus2: 'demandes', hl2: 'demandes', maxZ2: 1.7 } },
      { type: 'screen', dur: 6.6, side: 'right', shot: 'dec_refus', focus: 'bloc', maxZ: 1.6, label: 'Trésorerie', head: 'Les comptes lui restent *fermés*', detail: 'Même en tapant l’adresse, il voit « Accès réservé ».' },
      { type: 'end', dur: 5.4, claim: 'Joël voit ses dossiers, pas les *comptes*', tag: 'Profil Déclarant en douane · ERP BIM TRANS' },
    ],
  },

  // ───────────────────────────────────────── 4. Chef comptable
  {
    folder: '03-chef-comptable',
    title: 'ERP BIM TRANS — La chef comptable',
    goal: 'Le client voit que la comptable facture, encaisse, valide les dépenses et prépare la paie, sans accès aux opérations.',
    scenes: [
      hook('cpt', 'Fin de mois · Siège de Kinshasa', 'Encaisser, valider, payer les *salaires*.'),
      { type: 'access', dur: 7, crop: menu('cpt_home'), label: 'Accès', head: '10 modules pour la *finance*', cannotTitle: 'Masqué pour ce profil', cannot: ['Dossiers de transit', 'Flotte et véhicules', 'Relation client', 'Documents confidentiels'] },
      { type: 'screen', dur: 7, side: 'left', shot: 'cpt_fact', focus: [289, 461, 800, 420], maxZ: 1.5, label: 'Facturation', head: 'Honoraires et débours *séparés*', detail: 'Chaque facture en USD ou en CDF, avec les retards de paiement en évidence.' },
      { type: 'screen', dur: 8, side: 'right', shot: 'cpt_fact', focus: [740, 440, 700, 330], maxZ: 1.7, hl1: 'encaisser', label: 'Encaissement', head: 'Encaisser un *règlement*', detail: 'Le reste dû est proposé ; la facture et le solde client se mettent à jour.', click: { target: 'encaisser', after: 'cpt_fact_modal', focus2: 'modal', hl2: 'modal', maxZ2: 1.6 } },
      { type: 'screen', dur: 8, side: 'left', shot: 'cpt_treso', focus: [1020, 380, 420, 300], maxZ: 2.0, hl1: 'valider', label: 'Trésorerie & caisses', head: 'Valider les dépenses des *hubs*', detail: 'Le chef de hub approuve d’abord, puis la finance valide.', click: { target: 'valider', after: 'cpt_treso_apres', toast: true, focus2: [1000, 560, 440, 340], hl2: 'toast', maxZ2: 2.0 } },
      { type: 'screen', dur: 7, side: 'right', shot: 'cpt_paie', focus: [1040, 260, 380, 450], maxZ: 1.6, hl1: 'charges', label: 'Paie', head: 'La paie et les charges du *mois*', detail: 'CNSS, INPP, ONEM et IPR calculés, puis envoyés au parapheur du DG.' },
      { type: 'screen', dur: 7, side: 'left', shot: 'cpt_rapports', focus: 'rentabilite', maxZ: 1.8, label: 'Rapports', head: 'La rentabilité de chaque *hub*', detail: 'Honoraires et marge estimée de Kinshasa à Kasumbalesa.' },
      { type: 'screen', dur: 7, side: 'right', shot: 'cpt_direction', focus: 'arbre', maxZ: 1.8, focus2: 'titre', label: 'Direction générale', head: 'Les documents partagés, pas les *confidentiels*', detail: 'Le parapheur et le courrier restent au Directeur Général.' },
      { type: 'end', dur: 5.4, claim: 'Aimée tient les comptes, les opérations restent aux *équipes*', tag: 'Profil Chef comptable · ERP BIM TRANS' },
    ],
  },

  // ───────────────────────────────────────── 5. Responsable RH
  {
    folder: '04-responsable-rh',
    title: 'ERP BIM TRANS — La responsable RH',
    goal: 'Le client voit que la RH gère tout le personnel et son matériel, sans voir les opérations ni la finance.',
    scenes: [
      hook('rh', 'Lundi 7 décembre · Siège de Kinshasa', 'Trois demandes de congé *attendent*.'),
      { type: 'access', dur: 7, crop: menu('rh_personnel'), cropH: 760, label: 'Accès', head: '4 modules : le personnel et ses *moyens*', cannotTitle: 'Masqué pour ce profil', cannot: ['Tableau de bord des opérations', 'Dossiers, flotte, clients', 'Facturation et trésorerie', 'Documents confidentiels'] },
      { type: 'screen', dur: 7, side: 'left', shot: 'rh_personnel', focus: [289, 586, 850, 314], maxZ: 1.5, label: 'Personnel', head: 'Le dossier de chaque *employé*', detail: '17 personnes dans 5 hubs : poste, contrat, congés restants et salaire.' },
      { type: 'screen', dur: 7, side: 'right', shot: 'rh_dossier', focus: [864, 0, 576, 520], maxZ: 1.7, label: 'Fiche employé', head: 'Contrat, pièces et présences', detail: 'Un clic ouvre la fiche : contrat, ancienneté, salaire, documents du dossier.' },
      { type: 'screen', dur: 8, side: 'left', shot: 'rh_conges', focus: 'tableau', maxZ: 1.5, hl1: 'approuver', label: 'Congés', head: 'Valider un congé en un *clic*', detail: 'Esther Kalala part le 21 décembre : approuvé, elle est prévenue.', click: { target: 'approuver', after: 'rh_conges_apres', toast: true, focus2: [500, 640, 940, 260], hl2: 'toast', maxZ2: 1.5 } },
      { type: 'screen', dur: 7, side: 'right', shot: 'rh_presences', focus: [288, 514, 800, 386], maxZ: 1.5, label: 'Présences', head: 'Qui est là, en mission ou en *congé*', detail: 'Pointage de la semaine dans chaque hub, retards et absences compris.' },
      { type: 'screen', dur: 6.6, side: 'left', shot: 'rh_recrutement', focus: [288, 500, 800, 300], maxZ: 1.5, label: 'Recrutement', head: 'Chaque candidat, son *étape*', detail: 'De la candidature à l’offre, puis contrat envoyé au parapheur.' },
      { type: 'screen', dur: 7, side: 'right', shot: 'rh_biens', focus: [289, 506, 850, 394], maxZ: 1.5, label: 'Biens & équipements', head: 'Qui a quel *matériel*', detail: 'Ordinateurs, téléphones, véhicules : affectation, état et valeur.' },
      { type: 'end', dur: 5.4, claim: 'Grâce gère le personnel de bout en *bout*', tag: 'Profil Responsable RH · ERP BIM TRANS' },
    ],
  },

  // ───────────────────────────────────────── 6. Client
  {
    folder: '05-client',
    title: 'ERP BIM TRANS — Le portail client',
    goal: 'Le client final comprend qu’il suit ses expéditions, ses documents et ses factures, et rien d’autre.',
    scenes: [
      hook('cl', 'Kolwezi · Lualaba Copper Holdings SA', 'Où en sont mes pièces de *broyeur* ?'),
      { type: 'screen', dur: 7, side: 'left', shot: 'cl_portail', focus: 'liste', maxZ: 1.8, label: 'Espace client', head: 'Ses expéditions, et *seulement* les siennes', detail: 'Pas de menu interne : un seul écran, aucune autre société.' },
      { type: 'screen', dur: 7, side: 'right', shot: 'cl_portail', focus: [353, 270, 600, 420], maxZ: 1.6, label: 'Suivi', head: 'Chaque étape, en temps *réel*', detail: 'Paiement des droits en cours ; livraison estimée le 11 décembre.' },
      { type: 'screen', dur: 6.6, side: 'left', shot: 'cl_portail', focus: [353, 600, 800, 140], maxZ: 1.6, hl1: 'docs', label: 'Documents', head: 'Ses documents à *télécharger*', detail: 'B/L, facture commerciale, packing list, FERI.' },
      { type: 'screen', dur: 7, side: 'right', shot: 'dg_portail', focus: 'telephone', maxZ: 1.4, label: 'Notifications', head: 'Prévenu sur *WhatsApp* à chaque étape', detail: 'Il n’a plus besoin d’appeler pour savoir où en est sa marchandise.' },
      { type: 'screen', dur: 8, side: 'left', shot: 'cl_portail', focus: [0, 0, 1440, 900], maxZ: 1, hl1: 'factures', label: 'Factures et cotations', head: 'Payer, puis demander une *cotation*', detail: 'Facture FA-26-1204 à régler ; nouvelle demande en un clic.', click: { target: 'cotation', after: 'cl_cotation', toast: true, focus2: [900, 760, 540, 140], hl2: 'toast', maxZ2: 2.0 } },
      { type: 'screen', dur: 6.6, side: 'right', shot: 'cl_refus', focus: 'bloc', maxZ: 1.6, label: 'Le reste de l’ERP', head: 'Tout le reste lui est *fermé*', detail: 'Finances, équipes, autres clients : accès réservé.' },
      { type: 'end', dur: 5.4, claim: 'Patrick suit ses marchandises sans *appeler*', tag: 'Portail client · ERP BIM TRANS' },
    ],
  },
];
