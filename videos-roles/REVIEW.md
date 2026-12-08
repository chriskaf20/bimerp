# Revue — vidéos « Rôles » BIM TRANS

## Ce qui a été livré
| Film | Durée | Contenu |
|---|---|---|
| 00-vue-ensemble | 76,6 s | Connexion, les 5 profils, accès interdit, changement de profil, matrice « Qui voit quoi » |
| 01-directeur-general | 54,1 s | Tableau de bord 5 hubs, direction générale, signature au parapheur, missions, Gantt, aperçu portail |
| 02-declarant-douane | 62,3 s | Dossier de transit (validation d'étape + notification client), relation client, logistique, congé, accès refusé |
| 03-chef-comptable | 61,3 s | Facturation, encaissement en trésorerie, paie, rapports, documents partagés |
| 04-responsable-rh | 59,9 s | Personnel, dossier employé, approbation de congé, présences, recrutement, matériel |
| 05-client | 53,6 s | Portail client, suivi d'expédition, demande de cotation, accès limité à ses propres dossiers |

## Choix créatifs
- Fil retenu : « Une journée de travail ». Chaque film suit une personne, de son besoin du moment à ses vrais écrans.
- Pistes écartées :
  - « Un même dossier vu par cinq personnes » : les films par rôle auraient été moins autonomes.
  - « Le menu qui se reconstruit » : plus graphique, mais moins concret pour un client.
- Tous les écrans sont de vraies captures de la démo (1440 × 900 @2x), sans maquette redessinée.
- Le cadre bleu n'entoure que de vrais éléments de l'interface.

## Mesuré / regardé / non vérifié
- **Mesuré :** `hyperframes check` passe sans erreur ni avertissement sur les 6 projets.
- **Regardé :**
  - Planches de revue de la vue d'ensemble et du film déclarant.
  - Avant / après de chaque clic sur le film déclarant.
  - Images décodées des MP4 finaux.
- **Non vérifié :** le son n'a pas été écouté, seulement placé (whoosh aux coupes, clic, pop, montée sous le logo). Pas de musique : le catalogue musical HeyGen demande une connexion (`npx hyperframes auth login`).

## Points faibles connus
- **Plan le plus faible :** la scène « Changer de profil en direct ». Le menu déroulant est petit dans la capture, et le zoom reste modéré pour garder le contexte.
- **Recadrages voulus :** certains infos `container_overflow` correspondent à des recadrages intentionnels de captures, marqués `data-layout-allow-overflow`.
- **Tenues voulues :** les longues tenues sur les textes (marquées `data-hold`) laissent le temps de lire. Elles ne sont pas des temps morts.

## Corrigé pendant la revue
- Avatars de l'ouverture qui chevauchaient le titre « Cinq profils » : réduits et décalés.
- Avatar « PM » qui touchait le nom « Patrick Mwamba » : réduit et poussé à droite (tous les films par rôle).
- Image 0 vide, ligne lue trop vite dans l'ouverture, contraste du rôle sous la bande, identifiants en double.
- Zooms trop faibles, resserrés à 1,3–2 sur les zones utiles.
