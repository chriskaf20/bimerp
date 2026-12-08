# Vidéos « Rôles » — brief commun

GOAL:    Le client de BIM TRANS comprend, profil par profil, ce que chaque personne peut faire dans l'ERP,
         comment elle le fait, et ce qui lui reste fermé.
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps, MP4. Six films : une vue d'ensemble + un film par rôle.
TIME:    52 à 76 s par film. Pas de voix off ni de musique : les titres portent le sens,
         effets sonores sur les actions visibles (whoosh aux coupes, clic du curseur, pop des notifications,
         montée sous le logo final).

STORYLINE RETENUE : « Une journée de travail ». Chaque film suit une personne (heure, lieu, le besoin du moment),
         puis montre ses vrais écrans dans l'ordre où elle les utilise, avec les actions faites au curseur
         (valider une étape, signer, encaisser, approuver un congé), puis ce qui lui est masqué.
         Pistes écartées : « Un même dossier vu par cinq personnes » (un seul fil, mais des films par rôle
         moins autonomes) et « Le menu qui se reconstruit » (plus graphique, moins concret pour un client).

LOOK:    fond #F4F6F9 (le fond de l'application), encre #0B1B33, cobalt #0042BD pour l'ouverture et
         le cadre de sélection, terracotta #D94E2A réservé à un seul mot par titre.
         Titres Oswald 700, 78 px (scènes), 104 px (fin) ; texte Inter 400, 32 px ; libellés Inter 700, 28 px.
         Matière : les vraies captures de l'ERP (1440 x 900 @2x), dans une fenêtre 1100 x 688,
         rayon 20 px, ombre 0 34 px 70 px −26 px à 42 %.
OBJECTS: la fenêtre de l'ERP, le menu latéral réel du profil, l'avatar aux initiales et à la couleur du profil
         (les mêmes que dans l'application), le cadre bleu de 4 px autour de l'élément dont on parle,
         le curseur noir qui clique, le logo BIM TRANS.
MOTION:  entrée de fenêtre 0,6 s expo.out avec flou 14 → 0 ; caméra 1,2 s power2.inOut vers la zone utile
         (zoom 1,3 à 2) ; titres mot par mot, flou 6 → 0, 67 ms d'écart, ou gris → encre ;
         sortie de scène 0,25 s, flou 8 px, power3.in ; le titre posé ne bouge plus.
         Ouverture : la bande claire du besoin s'étire puis devient le fond de la scène suivante.
BANNED:  fond sombre vide avec petits éléments flottants ; lueurs, particules ; dégradés ; trois cartes en ligne ;
         logo dans un coin ; tout centré ; texte qui bouge pendant la lecture ; écran présenté en vignette
         minuscule sans zoom ; cadre bleu autour d'une zone qui n'est pas un élément de l'interface.
QA:      pour chaque film : image 0 non vide, chaque clic montre l'écran avant et après,
         chaque ligne tenue au moins 0,5 s + 0,3 s par mot, aucun texte sous 28 px hors captures.

Régénérer : `node _generateur/build.mjs` (textes dans `_generateur/scenes.mjs`,
captures dans `_captures/`, refaites avec le script de capture si l'ERP change).
