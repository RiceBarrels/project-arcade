# Lanaut — textes en français (brouillon de traduction v1)

- **Language / Langue :** French / français (fr)
- **Date :** 2026-10-20
- **Status / Statut :** machine-assisted draft — needs native-speaker review (brouillon assisté par machine, à faire relire par une personne de langue maternelle française). Aucune relecture par une personne de langue maternelle française n'a eu lieu.
- **Variété :** français international, compatible avec le français canadien. Les termes propres au Québec sont indiqués dans le tableau des termes à la fin du fichier lorsqu'ils diffèrent (p. ex. courriel, fin de semaine, pourriel).

> **Note du traducteur (ne fait pas partie du texte des pages) :** ce fichier est la traduction française de `docs/copy-en.md`. La numérotation des sections correspond exactement à la version anglaise. Les variables (`{amount}`, `{item}`, `{left}`, `{Lender}`, `{Name}`, `{n}`, `{email}`, `{listing / user}`) et les éléments entre crochets (`[contact email]`, `[Link to privacy policy]`) sont conservés tels quels, tout comme les chemins de liens (`/terms`, `/privacy`, `/lending/new`). Les termes restent à confirmer : voir le tableau « Termes à confirmer » à la fin du fichier. Les sections 8 et 15 sont des traductions fidèles de brouillons juridiques ; les mentions `DRAFT`, `TO CONFIRM` et `NEEDS LAWYER CONFIRMATION` (ces deux dernières entre crochets) y sont conservées.
>
> Version anglaise de référence : copy-en.md (version du 2026-11-01). Toute mise à jour de la version anglaise doit être reportée ici.

Ton : style jeu vidéo, amical, direct. Pas d'exagération, pas de promesses que le site ne peut pas tenir (en v1, le site ne gère aucun paiement et aucun litige). On tutoie l'utilisateur partout, sauf dans les pages juridiques (sections 8 et 15), qui le vouvoient (voir le tableau des termes).

## 1. Nom du site et slogan (DÉCIDÉ)

**Nom du site :** Lanaut (non traduit)
**Petite ligne sous le nom :** alpha (non traduit)
**Slogan :** Emprunte du matériel. Rends-le. Rejoue.

(Changement de nom du 2026-12-25 (owner) : Lanaut, en un seul mot, avec un L majuscule et sans å ; il ne se traduit jamais. Le logo indique « Låna ut ». Le nom de domaine et l'adresse d'expédition restent project-arcade.ricebarrel.com.)

**Avis alpha (pied de page ou petite bannière) :** Lanaut est en alpha. C'est une version préliminaire : les fonctionnalités et les données peuvent changer ou être réinitialisées.
**Version courte (infobulle du badge) :** Version préliminaire. Ça peut changer.
**Version longue (page À propos ou première visite) :** Tu arrives tôt. Lanaut est un projet communautaire en alpha : attends-toi à quelques imperfections, à des fonctionnalités qui changent et à une réinitialisation de temps en temps. Dis-nous ce qui ne marche pas ou ce qui n'est pas clair avec « Envoyer des commentaires » (voir la section 19).

Méta-description courte (environ 150 caractères) : Bibliothèque de prêt de matériel, communautaire et sans but lucratif. Parcours, rejoins la file, emprunte près de chez toi, fais circuler. Sans pub, sans frais de plateforme.

## 2. Bandeau d'accueil (hero)

**Titre :** Emprunte-le. Utilise-le. Fais-le circuler.

**Sous-titre :** Une bibliothèque de prêt communautaire pour le matériel. Découvre ce que les gens près de chez toi sont prêts à prêter, ajoute-le à ta file et récupère-le quand c'est ton tour.

**Bouton :** Propose ton matériel  (le seul bouton, au style principal plein. « Browse the catalogue » a été retiré du bandeau le 2026-11-01, quand Parcourir a été fusionné dans la page d'accueil.)

**Note sous le bandeau :** Sans but lucratif. Sans pub. Sans frais de plateforme.

## 3. Comment ça marche

**Titre de la section :** Comment ça marche

1. **Parcourir** — Trouve du matériel dans le catalogue : outils, appareils photo, matériel de camping, jeux, instruments et plus encore. Filtre par catégorie et par secteur.
2. **Rejoindre la file** — Ajoute ce que tu veux à ta file. Si l'objet est déjà prêté, tu gardes ta place dans la file. Dès qu'il est libre, c'est ton tour.
3. **Emprunter** — Le prêteur approuve ta demande et vous convenez d'un moment et d'un lieu pour la remise. Prends-le, utilise-le, profites-en.
4. **Rendre** — Rapporte-le dans l'état où tu l'as reçu. Le prêteur le marque comme rendu, et c'est au tour de la personne suivante dans la file.

**Phrase de conclusion :** Tu as quelque chose qui prend la poussière ? [Propose-le](/lending/new) et laisse quelqu'un d'autre en profiter.

## 4. Introduction de la page /lending/new (le formulaire d'annonce ; l'ancienne adresse /list redirige ici)

**Titre :** Propose ton matériel

**Intro :** Tu as du matériel que tu veux bien prêter ? Ajoute-le ici. Ça prend quelques minutes : un titre, quelques photos, son état et ton secteur.

**Textes d'aide des champs**
- **Gratuit ou payant :** Le prêt est gratuit par défaut. Si tu veux demander une petite somme, tu peux la fixer. Les frais éventuels sont convenus et payés directement entre toi et l'emprunteur, pas par ce site.
- **Montant de dédommagement :** Ce que l'emprunteur te doit si l'objet revient endommagé ou est perdu. Fixe un montant juste, comme le coût d'une réparation ou ce que coûterait un remplacement. Les emprunteurs le voient avant de faire une demande.
- **Secteur de récupération :** Choisis une ville ou un secteur général. N'indique pas ton adresse exacte dans l'annonce.

**Phrase rassurante :** Tu approuves chaque demande. Tu peux refuser, et tu peux retirer une annonce à tout moment.

**Bouton :** Publier l'annonce

## 5. Déclaration sans but lucratif

**Titre :** Pas pour le profit. Juste pour le prêt.

Ce site est géré comme un projet communautaire sans but lucratif. Il n'y a pas de publicité, pas de frais de plateforme et aucun paiement par le site. Nous ne prenons de commission sur rien, et nous ne vendons pas tes données. Les prêteurs peuvent choisir de demander une petite somme pour un objet ; elle est convenue et payée directement entre les deux personnes, pas par le site.

L'idée est simple : beaucoup d'objets utiles dorment dans un coin, et beaucoup de gens en ont besoin le temps d'un week-end. Nous aimerions relier les deux.

*(Note pour le responsable du site : avant le lancement, confirmer comment le projet est réellement géré et financé, et ajuster la phrase « nous ne vendons pas tes données » pour qu'elle corresponde à la vraie politique de confidentialité.)*

## 6. Explication du montant de dédommagement

**Titre :** C'est quoi, un montant de dédommagement ?

Chaque annonce a un montant de dédommagement. C'est ce que l'emprunteur accepte de devoir au prêteur si l'objet revient endommagé ou est perdu.

- **Les prêteurs** le fixent en proposant l'objet. Fixe un montant juste : le coût d'une réparation ou la valeur de remplacement.
- **Les emprunteurs** le voient avant de faire une demande, donc pas de surprise.
- **Si quelque chose tourne mal,** le prêteur marque l'objet comme endommagé au retour, et le montant de dédommagement s'applique.
- **Le paiement se règle entre vous deux.** Le site ne perçoit ni ne conserve d'argent et ne peut forcer aucun paiement. Parlez-en, soyez raisonnables et réglez ça directement.

L'usure normale n'est pas un dommage. En cas de doute, prends des photos à la remise et au retour.

**Version courte (infobulles / étape de validation de la demande) :** Montant de dédommagement : ce que tu devrais au prêteur si l'objet revient endommagé ou est perdu. À régler directement entre vous deux.

## 6a. Question sur le montant de dédommagement dans /lending/new

**Titre de la question :** Si cet objet est endommagé ou perdu, combien l'emprunteur devrait-il payer ?

**Libellé du champ :** Montant de dédommagement
**Indication du champ :** Saisis un montant. C'est ce que l'emprunteur accepte de te devoir si l'objet revient endommagé ou est perdu.

**Texte d'aide :** Pense au coût de réparation ou à la valeur de remplacement, selon ce qui est le plus juste. Les emprunteurs voient ce montant avant de faire une demande : un chiffre réaliste aide les gens à dire oui. Le site ne perçoit pas cet argent. Toi et l'emprunteur, vous le réglez directement.

**Validation :** Indique un montant de dédommagement, même petit.

## 6b. Case à cocher de confirmation de l'emprunteur

Affichée à l'étape de la demande, à côté du montant de dédommagement de l'objet.

**Case à cocher :** Je comprends que si cet objet revient endommagé ou est perdu, je devrai au prêteur le montant de dédommagement de {amount}, et que nous le réglerons directement entre nous.

**Aide sous la case :** Le site ne perçoit ni ne conserve aucun paiement.

**Erreur si la case n'est pas cochée :** Confirme le montant de dédommagement pour envoyer ta demande.

## 6c. FAQ : montant de dédommagement

**Qui fixe le montant de dédommagement ?**
Le prêteur, quand il propose l'objet. Tu le vois sur l'annonce avant de faire ta demande, donc tu le connais toujours à l'avance.

**Qui perçoit l'argent ? Le site encaisse-t-il des paiements ?**
Non. Le site ne perçoit, ne conserve ni ne transmet jamais d'argent. Si un objet est marqué comme endommagé ou perdu, l'emprunteur et le prêteur règlent le montant de dédommagement directement entre eux. Le site ne peut forcer aucun paiement, alors restez cordiaux et raisonnables.

**Comment fixer un montant juste ?**
Prends ce que coûterait la réparation ou le remplacement de l'objet, selon ce qui est le plus réaliste. Si l'objet est ancien, regarde le prix d'un modèle d'occasion comparable. Un montant trop élevé fait fuir les emprunteurs ; trop bas, et tu y perds si quelque chose tourne mal. Une courte note sur l'état de l'objet dans l'annonce aide les deux parties.

**Et si rien n'est endommagé ?**
Rien de spécial. Le montant de dédommagement n'est dû que si le prêteur marque l'objet comme endommagé ou perdu au retour. S'il revient en bon état, le prêteur le marque « Rendu en bon état » et personne ne paie rien. L'usure normale n'est pas un dommage.

## 7. Petits textes d'interface (facultatif)

- Catalogue vide : Rien ici pour l'instant. Lance-toi : propose le premier objet.
- File vide : Ta file est vide. Va trouver quelque chose de bien.
- Objet disponible : Disponible à l'emprunt
- Objet prêté : En prêt. Rejoins la file.
- Demande envoyée : Demande envoyée. Le prêteur te répondra.
- Rendu en bon état : Rendu sain et sauf. Bien joué.
- Rendu endommagé : Marqué comme endommagé. Le montant de dédommagement s'applique ; règle ça avec le prêteur.

## 8. /terms — conditions courtes et avertissement (BROUILLON)

> **DRAFT — needs review by a lawyer before launch.** (BROUILLON — doit être revu par un avocat avant le lancement.) Ceci est un texte de produit rédigé en langage clair, pas un avis juridique. La formulation, la juridiction, les limites de responsabilité et les règles d'âge doivent être vérifiées par un avocat qualifié.
>
> **Note du traducteur (ne fait pas partie du texte de la page) :** cette section est une traduction fidèle du brouillon anglais, sans modification de sens, et ne constitue pas un avis juridique. La version française doit elle aussi être revue par un avocat avant publication. Cette section vouvoie l'utilisateur (registre formel décidé pour les pages juridiques), alors que le reste du site le tutoie (voir le tableau des termes).

**Titre :** Conditions d'utilisation

**Dernière mise à jour :** 20 octobre 2026

> **TODO before launch:** (à faire avant le lancement) indiquer la vraie date de publication dans « Dernière mise à jour » pour les conditions (section 8) et pour la politique de confidentialité (section 15). La date actuelle, 20 octobre 2026, est provisoire. Mettre aussi à jour toutes les traductions. Ensuite, changer la date à chaque modification du contenu.

**La version courte :** Ce site aide des voisins à se prêter du matériel entre eux. Nous vous mettons en contact ; le reste se passe entre vous et l'autre personne.

1. **Nous sommes un tableau d'affichage, pas un prêteur.** Le site n'est ni le prêteur, ni l'emprunteur, ni une partie à un prêt, quel qu'il soit. Nous ne faisons que mettre les gens en relation.
2. **Nous ne détenons ni objets ni argent.** Nous ne prenons jamais possession du matériel, et nous ne percevons, ne détenons ni ne transférons aucun paiement, de quelque nature que ce soit.
3. **Nous ne garantissons rien au sujet des objets.** Nous n'inspectons, ne vérifions ni ne garantissons l'état, la sécurité, la qualité ou la légalité d'un objet, ni l'identité ou la fiabilité d'un utilisateur. Les descriptions des annonces sont rédigées par les utilisateurs.
4. **Vous devez avoir 18 ans ou plus** pour créer un compte, proposer des objets ou emprunter.
5. **Utilisation à vos propres risques.** Vous êtes responsable de décider si vous prêtez ou si vous empruntez, d'utiliser les objets en toute sécurité et de respecter les règles qui s'appliquent à vous. Vérifiez les objets avant de les utiliser, et ne prêtez ni n'empruntez rien de dangereux ou d'illégal.
6. **Le montant de dédommagement se règle entre vous.** Si un objet revient endommagé ou est perdu, l'emprunteur et le prêteur règlent directement le montant de dédommagement. Le site ne le perçoit pas, n'en impose pas le paiement et ne tranche pas les litiges qui s'y rapportent.
7. **Soyez une personne correcte.** Pas de fausses annonces, pas de harcèlement, rien d'illégal. Nous pouvons supprimer les annonces ou les comptes qui enfreignent ces règles.
8. **Signalements.** Si une annonce ou un utilisateur vous semble abusif, dangereux ou faux, utilisez le bouton Signaler. Nous examinerons les signalements, mais nous ne pouvons pas promettre de donner suite à chacun d'eux ni de régler les litiges entre utilisateurs. Pour les bugs et les idées, utilisez plutôt « Envoyer des commentaires ».
9. **Modifications.** Nous pouvons mettre à jour ces conditions. Continuer à utiliser le site signifie que vous acceptez la version en vigueur.
10. **Non autorisé en v1.** Par mesure de sécurité, ces catégories ne peuvent pas être proposées pour l'instant : outils électriques, véhicules, matériel d'escalade et équipement médical. Nous pouvons supprimer les annonces de ces catégories ou d'autres catégories à risque élevé.
11. **Les prêteurs sont responsables de la sécurité des objets.** Si vous proposez un objet, vous confirmez qu'il peut être prêté sans danger et qu'il est décrit avec exactitude. Les emprunteurs sont responsables de l'utiliser en toute sécurité pendant qu'ils l'ont.
12. **Confidentialité (une ligne, à confirmer par le responsable du site avant le lancement).** Nous ne recueillons que ce qui est nécessaire pour faire fonctionner le site, et nous ne vendons pas vos données. [Link to privacy policy]
13. **Sans but lucratif.** Le site est sans but lucratif. Le site lui-même ne facture aucuns frais, n'affiche aucune publicité et ne perçoit aucun paiement. Les prêteurs peuvent choisir de demander une petite somme pour un objet ; tous frais éventuels sont convenus et payés directement entre le prêteur et l'emprunteur, pas par le site. [NEEDS LAWYER CONFIRMATION: formulation concernant les frais.]

**Contact :** [contact email]

*(À faire pour le responsable du site / l'avocat : formulation de la limitation de responsabilité et de l'indemnisation, droit applicable, âge minimum selon la juridiction, lien vers la politique de confidentialité, forme juridique de l'organisme sans but lucratif, traitement des litiges.)*

## 9. Bouton et boîte de dialogue Signaler

**Libellé du bouton :** Signaler
**Infobulle du bouton :** Un problème avec cette annonce ou cet utilisateur ? Dis-le-nous.

**Titre de la boîte de dialogue :** Signaler {listing / user}
(Dans le code, deux phrases complètes : Signaler cette annonce / Signaler cet utilisateur)

**Intro :** Merci de nous le signaler. Dis-nous ce qui ne va pas et nous y jetterons un œil.

**Motif (un seul choix) :**
- Objet peu sûr ou dangereux
- Objet illégal ou interdit
- Annonce fausse ou trompeuse
- Objet non conforme à la description
- Harcèlement ou comportement abusif
- Spam
- Autre chose

**Libellé du champ Détails :** Autre chose à nous dire ? (facultatif)
**Texte indicatif du champ Détails :** Que s'est-il passé ? Reste factuel.

**Boutons :** Envoyer le signalement / Annuler

**Confirmation :** Signalement envoyé. Merci d'aider à garder Lanaut convivial.

**Confirmation avant l'envoi :** Envoyer ce signalement ? Nous allons l'examiner, mais nous ne pourrons peut-être pas te répondre personnellement.

**Petits caractères sous la boîte de dialogue :** Nous examinons les signalements en tant que petit projet sans but lucratif, donc les réponses peuvent prendre du temps. En cas d'urgence, contacte les services d'urgence locaux, pas nous. Plutôt un bug ou une idée ? Utilise « Envoyer des commentaires ».

## 10. Délai de réponse dans la file (48 h)

**Avis au prochain emprunteur dans la file (quand un objet devient disponible) :**
C'est ton tour ! Réponds dans les 48 heures pour réserver cet objet. Sans nouvelles de toi, il passe à la personne suivante dans la file.

**Bannière dans la liste de la file (pour la personne dont c'est le tour) :**
C'est ton tour : {item}. Il te reste {left} pour répondre et garder ta place.

**Boutons :** Je le prends / Passer pour l'instant

**Compte à rebours presque écoulé (moins de 6 h) :** Dernier appel : plus que {left} pour répondre.

**Message d'expiration :** Temps écoulé. Cet objet est passé à la personne suivante dans la file. Tu peux rejoindre la file de nouveau à tout moment.

**Explication (page de la file / FAQ) :**
Pourquoi 48 heures ? Pour que les objets ne restent pas inutilisés pendant que des gens sont loin de leur téléphone. Quand c'est ton tour, tu as 48 heures pour répondre. Si tu laisses passer le délai, l'objet passe à la personne suivante ; tu peux toujours rejoindre la file de nouveau.

## 11. Case à cocher de responsabilité pour la sécurité

Affichée à l'emprunteur lors de la demande (et au prêteur lors de la publication de l'annonce, avec une formulation adaptée).

**Case de l'emprunteur :** Je suis responsable de la sécurité de cet objet pendant que je l'ai. Je le vérifierai avant de l'utiliser et je l'utiliserai de façon appropriée.

**Case du prêteur (dans l'annonce) :** J'ai vérifié que cet objet peut être prêté sans danger et que ma description est exacte, à ma connaissance.

**Erreur si la case n'est pas cochée :** Confirme pour continuer.

**Ligne sous la case :** Le site n'inspecte ni ne garantit les objets. Vérifie l'objet avant qu'il parte, et de nouveau avant de l'utiliser.

## 12. Confirmation 18 ans et plus

**Case à l'inscription :** J'ai 18 ans ou plus.

**Texte d'aide :** Tu dois avoir au moins 18 ans pour utiliser ce site.

**Erreur si la case n'est pas cochée :** Tu dois avoir 18 ans ou plus pour nous rejoindre.

**Variante combinée à l'inscription :** Je confirme avoir 18 ans ou plus et j'accepte les [Conditions d'utilisation](/terms).

## 13. Marquage du retour : en bon état / endommagé

Affiché au prêteur quand l'emprunteur lui rend l'objet.

**Titre de l'invite :** Dans quel état est-il revenu ?

**Intro :** Vérifie l'objet et dis-le-nous. Cette étape clôt le prêt.

**Option 1 — En bon état**
- **Libellé :** Rendu en bon état
- **Description :** Tout va bien. Personne ne doit rien.
- **Confirmation :** Marqué comme rendu en bon état. Merci d'avoir prêté !

**Option 2 — Endommagé ou perdu**
- **Libellé :** Endommagé ou perdu
- **Description :** L'objet est revenu endommagé, ou n'est pas revenu. Le montant de dédommagement de {amount} s'applique.
- **Libellé du champ de note (obligatoire) :** Que s'est-il passé ?
- **Règle de la note :** La note est obligatoire quand des dommages sont signalés : au moins 10 caractères.
- **Erreur si la note est trop courte :** Décris les dommages en au moins 10 caractères.
- **Texte indicatif de la note :** p. ex. écran fissuré, pièces manquantes
- **Rappel :** Toi et l'emprunteur, vous réglez ça directement. Le site ne perçoit ni ne conserve aucun paiement. Les photos prises à la remise et au retour peuvent aider.
- **Confirmation :** Marqué comme endommagé. Le montant de dédommagement de {amount} s'applique ; règle ça avec l'emprunteur.

**Note sur l'usure normale :** L'usure normale n'est pas un dommage.

**Notification côté emprunteur (en bon état) :** {Lender} a marqué ton retour comme en bon état. C'est réglé. Bien joué.

**Notification côté emprunteur (endommagé) :** {Lender} a marqué ce retour comme endommagé. Le montant de dédommagement de {amount} s'applique. Contacte cette personne pour régler ça.

**Boîte de confirmation avant d'enregistrer « Endommagé » :** Marquer comme endommagé ? L'emprunteur sera informé que le montant de dédommagement s'applique. Tu peux ajouter une note sur ce qui s'est passé.
**Boutons :** Marquer comme endommagé / Retour

## 14. Descriptions des illustrations (pour les SVG, aucun emoji nulle part)

(Note interne pour le design et le développement, pas un texte de page. Les illustrations qui ne contiennent pas de texte n'ont pas besoin d'être localisées.)

Style (mis à jour le 2026-11-01) : les illustrations existantes gardent leur dessin tel qu'il est décrit ci-dessous. Aucune ombre, de quelque sorte que ce soit (ni formes décalées dessinées, ni ombres CSS sur le cadre de l'illustration). Elles utilisent toujours les couleurs du thème clair, y compris en mode sombre (le cadre de l'illustration porte une portée .theme-light) ; les couleurs viennent uniquement des jetons du thème dans app/globals.css (currentColor ou remplissages par jetons). Les contours épais sont autorisés dans nos propres SVG. Pas de dégradés, pas de lueur. Pas d'emoji dans les textes ni dans l'interface ; utiliser les icônes Lucide ou ces illustrations SVG. En mode sombre, la zone qui contient une illustration prend le fond du thème clair, pour que l'illustration ait le même aspect qu'en mode clair ; le reste de la carte reste sombre.

**Bandeau d'accueil :** Un comptoir de prêt avec une tente, une boîte à outils et un appareil photo posés dessus, prêts à être empruntés. (Mis à jour le 2026-12-25 pour correspondre au dessin de components/illustrations/hero.tsx.)

**Étape 1, Parcourir :** Une grille de cartes du catalogue (une tente, un ballon, une boîte, une tasse et une guitare), avec une grande loupe qui zoome sur un jeu (un bouton lecture). (Mis à jour le 2026-12-25 pour correspondre à components/illustrations/step-browse.tsx.)

**Étape 2, Rejoindre la file :** Trois personnages, de plus en plus grands, font la queue vers une boîte à couvercle. (Mis à jour le 2026-12-25 pour correspondre à components/illustrations/step-queue.tsx.)

**Étape 3, Emprunter :** Deux personnes face à face se passent une boîte scotchée, avec une flèche courbe au-dessus qui montre dans quel sens elle va. (Mis à jour le 2026-12-25 pour correspondre à components/illustrations/step-borrow.tsx.)

**Étape 4, Rendre :** Un colis entouré d'une grande flèche circulaire de retour, avec un badge en forme de coche. (Mis à jour le 2026-12-25 pour correspondre à components/illustrations/step-return.tsx.)

**Catalogue vide :** Un meuble vide à deux étagères et une loupe qui montre un point d'interrogation. (Mis à jour le 2026-12-25 pour correspondre à components/illustrations/empty-search.tsx.)

**File vide :** Deux poteaux de file reliés par une corde qui pend, personne dans la file, et une flèche qui indique la suite. (Mis à jour le 2026-12-25 pour correspondre à components/illustrations/empty-queue.tsx.)

## 15. Politique de confidentialité (BROUILLON)

> **DRAFT — needs lawyer review.** (BROUILLON — doit être revu par un avocat.) Description factuelle du fonctionnement du site, rédigée en langage clair, pas un avis juridique. Les éléments marqués **[TO CONFIRM]** (à confirmer) n'ont pas été confirmés par le responsable du site. Ne pas publier avant confirmation et révision.
>
> **Note du traducteur (ne fait pas partie du texte de la page) :** cette section est une traduction fidèle du brouillon anglais, sans modification de sens, et ne constitue pas un avis juridique. La version française doit elle aussi être revue par un avocat avant publication.

**Titre :** Politique de confidentialité

**Dernière mise à jour :** 25 décembre 2026

> **TODO before launch:** (à faire avant le lancement) indiquer la vraie date de publication dans « Dernière mise à jour » pour les conditions (section 8) et pour la politique de confidentialité (section 15). La date actuelle, 20 octobre 2026, est provisoire. Mettre aussi à jour toutes les traductions. Ensuite, changer la date à chaque modification du contenu.

**La version courte :** Nous recueillons ce dont nous avons besoin pour faire fonctionner la bibliothèque de prêt, nous le stockons chez notre fournisseur de base de données, et nous ne l'utilisons pas à des fins publicitaires.

### Ce que nous recueillons
- **Informations de compte :** votre adresse e-mail (vérifiée à l'inscription) et vos informations de connexion.
- **Profil :** nom affiché, ville ou secteur, et tout autre détail de profil que vous choisissez d'ajouter.
- **Annonces :** titres, descriptions, catégories, état, le lieu de rendez-vous que vous confirmez sur une carte (ses coordonnées exactes) et le texte de son adresse, le fait que vous ayez choisi ou non un secteur plus large, le secteur approximatif et le nom de secteur calculés à partir de ces éléments, prix que vous fixez (frais et montant de dédommagement) et photos que vous mettez en ligne. Voir « Localisation et cartes » ci-dessous. [NEEDS REVIEW: d'après la table item_locations et les colonnes approx_lat, approx_lng, approx_step et city de la table items dans supabase/23-item-locations.sql (appliqué).]
- **Historique des emprunts :** demandes, inscriptions dans les files, approbations, marquages de remise et de retour (en bon état ou endommagé) et notes associées. Le prêteur comme l'emprunteur peut marquer la remise, l'emprunteur peut marquer l'objet comme rendu, et le prêteur peut répondre qu'il n'est pas encore de retour ; nous stockons qui a marqué chaque étape et à quel moment, y compris une remise qui a été annulée. Chaque étape apparaît aussi sous forme de fiche de prêt dans votre conversation avec l'autre personne : l'étape concernée, le nom de l'objet, qui l'a touchée et à quel moment. [NEEDS REVIEW: d'après les colonnes handed_off_by et borrower_returned_at de la table loans et la table loan_cards dans supabase/27-loan-cards.sql, appliqué.]
- **Messages et discussions :** les messages que vous envoyez et recevez (le texte, qui l'a envoyé et à quel moment) et vos discussions, que nous appelons ici conversations : une par paire de membres. Pour chaque conversation, nous stockons ses deux membres, qui l'a commencée, de quelle manière (par un message, par une demande ou en rejoignant une file) et à quel moment ; c'est ainsi qu'est comptée la limite quotidienne de nouvelles conversations. Nous stockons aussi les membres que vous bloquez, ainsi que l'endroit jusqu'où vous avez lu dans chaque conversation, uniquement pour compter vos messages non lus. [NEEDS REVIEW: d'après les tables conversations, conversation_reads et blocks et les nouvelles colonnes de la table messages dans supabase/26-conversations.sql, appliqué.]
- **Signalements :** les signalements que vous envoyez, et ceux faits à votre sujet ou au sujet de vos annonces. Un signalement peut porter sur un message. Dans ce cas, une copie du texte de ce message est conservée avec le signalement, y compris si son expéditeur supprime ensuite son compte. [NEEDS REVIEW: d'après les colonnes reported_message_id et message_snapshot de la table reports dans supabase/26-conversations.sql, appliqué ; décision du responsable du site O4 du 2026-11-04.]
- **Commentaires :** si vous utilisez « Envoyer des commentaires », nous stockons votre message, le type choisi (bug, idée ou autre), la page sur laquelle vous vous trouviez et une courte note sur votre navigateur. Si vous avez ouvert une session, vos commentaires sont liés à votre compte. Si vous ajoutez des coordonnées pour vous répondre, nous les stockons aussi. [TO CONFIRM: champs exacts, d'après supabase/08-feedback.sql, qui n'existait pas encore au moment de la rédaction de ce texte.]
- **Données techniques de base :** lorsque vous visitez le site, nos fournisseurs d'hébergement et de mesure d'audience traitent des informations techniques de base, comme les pages que vous consultez, votre localisation approximative (pays ou région), ainsi que votre type de navigateur et d'appareil. Voir « Mesure d'audience et cookies » ci-dessous. [TO CONFIRM: journaux du serveur et traitement des adresses IP par Vercel et Supabase. NEEDS REVIEW.]

### Où elles sont stockées
Votre compte, votre profil, vos annonces, votre historique des emprunts, vos messages, vos conversations et vos photos sont stockés chez Supabase (base de données, authentification et stockage de fichiers). Les données sont stockées au Canada (région Supabase ca-central-1). Le site web est hébergé par Vercel. Avant qu'une photo soit mise en ligne, votre navigateur la réenregistre sous la forme d'un nouveau fichier image, ce qui supprime les données cachées qu'une photo peut contenir, comme sa position GPS et les informations sur l'appareil photo. Les photos restent stockées jusqu'à ce que vous les retiriez de l'annonce, que vous supprimiez l'annonce ou que vous supprimiez votre compte. [NEEDS REVIEW: d'après components/listing/photos.ts (la photo est redessinée sur un canevas et enregistrée sous la forme d'un nouveau fichier JPEG) et le nettoyage des photos dans components/listing/actions.ts, components/loans/actions.ts et components/settings/actions.ts.] [TO CONFIRM: tester avec une vraie photo prise avec un téléphone et contenant une position GPS.]

### Ce que les autres utilisateurs peuvent voir
Votre profil public est visible par n'importe qui, que la personne ait ouvert une session ou non. Il montre votre nom affiché, votre ville ou votre secteur (si vous l'avez ajouté), votre bio, le mois et l'année de votre inscription, ainsi que vos annonces avec leurs photos. Il montre aussi des décomptes simples : le nombre d'objets que vous avez proposés, prêtés et empruntés, le nombre d'objets rendus en bon état et le nombre d'objets endommagés ou perdus (en tant que prêteur et en tant qu'emprunteur). Il n'indique pas à qui vous avez prêté ni auprès de qui vous avez emprunté. [NEEDS REVIEW: vérifié par rapport à components/profile-stats.tsx et à la page de profil le 2026-10-20 ; à revérifier si le profil change.]

**L'enregistrement de votre profil est public (BROUILLON, à revoir).** L'enregistrement sur lequel repose votre profil peut être lu par n'importe qui, y compris par les personnes qui n'ont pas ouvert de session. Il contient votre nom affiché, votre ville ou votre secteur, votre bio, le lien vers votre image d'avatar si vous en avez une, la date de votre inscription, et indique si vous avez confirmé avoir 18 ans ou plus et à quel moment vous l'avez confirmé. N'indiquez dans votre bio ou votre ville rien que vous ne souhaitez pas rendre public. [NEEDS REVIEW: d'après la table profiles et la politique profiles_select (using true) dans supabase/02-rls.sql, ainsi que le droit SELECT sur profiles accordé à anon dans supabase/09-table-grants.sql. La question de savoir si la confirmation d'âge et le lien vers l'avatar doivent rester dans l'enregistrement public relève d'une décision du responsable du site ; rien n'a été modifié dans la base de données.]

**Décomptes que n'importe qui peut consulter (BROUILLON, à revoir).** Pour tout membre, n'importe qui peut consulter les décomptes suivants : les objets qu'il a proposés et qui ne sont pas masqués ; les prêts qu'il a terminés en tant que prêteur ; ses objets prêtés qui sont revenus endommagés ou perdus ; et, en tant qu'emprunteur, les objets qu'il a rendus en bon état et ceux qu'il a rendus endommagés ou perdus. [NEEDS REVIEW: d'après la fonction profile_stats dans supabase/06-queue-fixes.sql, exécutable par anon et authenticated (supabase/09-table-grants.sql) ; 6号 a confirmé qu'elle est publique de façon intentionnelle, y compris le décompte des objets empruntés rendus endommagés.]

**Files (BROUILLON, à revoir).** Le propriétaire d'un objet peut voir qui attend dans la file pour cet objet, ainsi que la note de chaque inscription dans la file, s'il y en a une. Les autres membres ne peuvent pas voir les inscriptions des uns et des autres dans les files. Le nombre de personnes qui attendent un objet est public. [NEEDS REVIEW: d'après la politique queue_select dans supabase/02-rls.sql et la fonction item_queue_length dans supabase/01-schema.sql, exécutable par anon.] Si un objet est en prêt, sa page indique à n'importe qui à quel moment son retour est prévu, sans nommer les personnes concernées. [NEEDS REVIEW: d'après la fonction item_return_time dans supabase/16-loan-return-date.sql, exécutable par anon ; elle renvoie uniquement la date de retour et indique si les deux personnes se sont mises d'accord, jamais de nom, de prêt ni de message.] Les photos que vous mettez en ligne pour une annonce sont publiques : toute personne qui dispose du lien d'une photo peut l'ouvrir, qu'elle ait ouvert une session ou non. [NEEDS REVIEW: d'après supabase/03-storage.sql, où le compartiment (bucket) item-photos est public.] N'indiquez pas d'adresse exacte dans le titre ou la description d'une annonce : c'est le champ de l'adresse de rendez-vous qui sert à cela, et seul l'emprunteur que vous approuvez la voit. [NEEDS REVIEW: remplace « Your exact address should not be put in listings. » pour la série G.] Les membres ayant ouvert une session peuvent voir le point de rendez-vous exact de chacune de vos annonces sous forme d'épingle sur une carte (pas l'adresse écrite), sauf s'il y a un blocage entre vous et ce membre ; voir « Localisation et cartes ». [NEEDS REVIEW: item_spots dans supabase/31-exact-spots.sql.] Votre adresse e-mail n'est jamais affichée publiquement ni montrée aux autres membres.

**Messages et conversations (BROUILLON, à revoir).** Tout membre ayant ouvert une session peut écrire à n'importe quel autre membre. Sur le site, une conversation, avec ses messages et ses fiches de prêt, ne peut être vue que par ses deux membres. Les messages ne sont pas chiffrés de bout en bout : les personnes qui gèrent le site peuvent les lire dans la base de données. [NEEDS REVIEW: d'après la sécurité au niveau des lignes (row-level security) des tables conversations, messages et loan_cards dans supabase/26-conversations.sql et 27-loan-cards.sql, appliqués.] Les modérateurs lisent un message signalé et la conversation qui l'entoure dans le tableau de bord de Supabase ; les autres conversations ne sont pas lues, sauf si la loi l'exige. Il n'y a ni accusés de lecture, ni indicateurs de saisie, ni statut en ligne : l'autre personne n'est pas avertie lorsque vous lisez ses messages. [NEEDS REVIEW: série des messages, sections 1.11 et 4.12 du plan ; à revérifier lorsque les mises à jour en direct seront ajoutées.]

**Blocage (BROUILLON, à revoir).** Vous pouvez bloquer n'importe quel membre. Dès lors, aucun de vous deux ne peut écrire à l'autre, demander à emprunter les objets de l'autre ni rejoindre les files de l'autre. Les demandes en cours entre vous sont fermées, et vos places dans les files de l'autre prennent fin. Si vous êtes le prêteur dans un prêt dont l'objet n'a pas encore été remis, ce prêt est annulé et votre adresse de rendez-vous n'est plus affichée. Les prêts dans lesquels vous êtes l'emprunteur, ainsi que les prêts dont l'objet a déjà été remis, continuent de fonctionner par leurs fiches jusqu'à leur fin ; pour un objet que vous avez prêté et qui a déjà été remis, l'emprunteur voit encore votre adresse de rendez-vous jusqu'à la fin du prêt. La personne que vous bloquez peut toujours voir votre profil public et vos annonces, lire vos anciens messages et vous signaler. Nous ne lui envoyons pas d'avis, mais elle peut s'en rendre compte, car ses messages, ses demandes et ses inscriptions dans vos files n'aboutissent plus. [NEEDS REVIEW: d'après block_member dans supabase/26-conversations.sql (appliqué) et la section 1.8 du plan des messages.]

### Localisation et cartes (DRAFT, needs review) (BROUILLON, à revoir)
**Ce que nous stockons au sujet de la localisation**
- Lorsque vous proposez un objet, vous choisissez un lieu de rendez-vous : l'endroit où vous le remettez, comme une bibliothèque, l'entrée d'un parc ou votre porte. Vous déplacez une carte sous une épingle fixe et vous confirmez l'endroit. Vous pouvez rechercher un lieu ou partir de votre position actuelle, et la carte peut aussi s'ouvrir d'elle-même sur le secteur où vous vous trouvez (voir « La localisation de votre appareil » ci-dessous). Nous remplissons ensuite une adresse pour cet endroit, que vous pouvez modifier, par exemple « Bibliothèque, porte nord ». Nous stockons l'endroit que vous confirmez (ses coordonnées exactes ; si la carte était sur votre position actuelle et que vous avez confirmé l'endroit à cette position, c'est l'endroit où vous vous trouviez), le texte de l'adresse et le fait que vous ayez choisi ou non un secteur plus large. Par l'intermédiaire du site, vous seul pouvez lire le texte de l'adresse (l'emprunteur que vous approuvez le reçoit, voir ci-dessous), et les membres ayant ouvert une session voient l'endroit lui-même (voir ci-dessous). Les personnes qui gèrent le site peuvent lire la base de données. [NEEDS REVIEW: d'après la table item_locations (le propriétaire ne peut lire que ses propres lignes, écrites uniquement via set_item_location) dans supabase/23-item-locations.sql (appliqué), et le sélecteur de carte du formulaire d'annonce (modifié le 2026-11-02 : le point stocké est l'endroit confirmé, et non plus le point du service d'adresses ; modifié le 2026-11-03 : la carte peut s'ouvrir d'elle-même sur la position actuelle, dézoomée, décision du responsable du site D5 ; depuis supabase/31-exact-spots.sql, item_spots donne aux membres ayant ouvert une session le point de chaque annonce de la carte publique, jamais le texte de l'adresse).]
- À partir de l'endroit que vous confirmez, nous calculons un secteur approximatif public et un nom de secteur (comme un quartier et une ville). Tout le monde peut les voir, y compris les visiteurs qui n'ont pas ouvert de session, et ces visiteurs ne voient que le secteur, jamais l'endroit lui-même. Le secteur est placé sur une grille décalée d'une valeur secrète, fixe pour chaque prêteur ; le point affiché peut donc se trouver jusqu'à environ 1,5 km de votre lieu de rendez-vous, ou environ 7 km si vous choisissez un secteur plus large. Le secteur plus large ne change que ce qui est montré aux personnes qui voient le secteur au lieu de l'endroit (voir le paragraphe suivant). Plusieurs annonces situées au même endroit partagent un même secteur. Si aucun nom de quartier ou de localité n'est trouvé pour votre endroit, le secteur plus large est utilisé automatiquement. Votre profil public montre les noms de secteur de vos annonces (pas ceux des annonces que vous avez retirées) avec votre nom. [NEEDS REVIEW: d'après location_offsets, item_location_cell et les colonnes approx_lat, approx_lng, approx_step et city de la table items dans supabase/23-item-locations.sql (appliqué), ainsi que les étapes d'attribution des noms dans components/listing/actions.ts ; ce que voient à la place les membres ayant ouvert une session : supabase/31-exact-spots.sql ; le profil ne montre que les annonces que n'importe qui peut voir, chaque carte d'annonce avec le nom de son secteur (app/[locale]/profile/[id]/page.tsx, components/item-card.tsx).]
- Les membres ayant ouvert une session peuvent voir sur la carte publique l'endroit exact que vous avez confirmé pour chacune de vos annonces, y compris pour les objets en prêt (mais pas pour les annonces que vous avez retirées). Il est affiché sous forme d'épingle sur la carte de l'accueil et sur la page de l'objet, qui montre aussi votre nom affiché, et le navigateur de ces membres reçoit les coordonnées exactes de l'endroit telles que vous les avez confirmées, pas seulement l'image d'une carte. Ils ne reçoivent pas le texte de l'adresse. Toute personne qui s'inscrit avec une adresse e-mail et confirme avoir 18 ans ou plus peut devenir membre, et un membre peut collecter en masse les endroits exacts de toutes les annonces, pas seulement les consulter un par un. Si vous bloquez un membre, ou si ce membre vous bloque, il ne voit que le secteur approximatif de vos annonces, comme un visiteur qui n'a pas ouvert de session. Un blocage n'annule pas le fait que ce membre ait déjà vu un endroit, et il pourrait encore le voir en ouvrant une session avec un autre compte. Cela s'applique à toutes les annonces qui ont un lieu de rendez-vous, y compris celles créées avant ce changement ; aucun réglage ne permet de le désactiver pour une annonce en particulier. L'endroit est souvent un domicile. Si vous préférez que les membres ne voient pas votre porte, choisissez un lieu public, comme une bibliothèque ou l'entrée d'un parc : vous pouvez modifier le lieu de rendez-vous d'une annonce à tout moment, et l'ancien endroit est écrasé (voir « Conservation et suppression des données »). [NEEDS REVIEW: d'après item_spots dans supabase/31-exact-spots.sql (membres ayant ouvert une session et confirmé avoir 18 ans ou plus, pas les utilisateurs anonymes ; annonces dont le statut n'est pas hidden et qui ont un secteur public ; aucun blocage, dans un sens ou dans l'autre, entre le membre et le prêteur, _blocked de 26 ; jusqu'à 1000 annonces par appel ; renvoie l'identifiant de l'objet et le point avec toute la précision stockée, sans adresse), lib/data/spots.ts, components/catalogue/map-panel.tsx et app/[locale]/item/[id]/page.tsx.]
- L'emprunteur que vous approuvez reçoit l'adresse exacte sous forme de texte sur la fiche de ce prêt, dans votre conversation avec lui, à partir du moment où vous approuvez, tant que l'objet est approuvé ou remis ; la fiche elle-même ne stocke aucune adresse. Il s'agit de l'adresse au moment de votre approbation : si vous la modifiez ensuite, il ne voit la modification que si vous touchez « Partager la nouvelle adresse ». Une fois l'objet rendu, ou la demande refusée ou annulée, il ne peut plus voir l'adresse sur le site, mais il a pu la noter. Comme les autres membres ayant ouvert une session, il peut voir l'endroit sur la carte tant que l'annonce y figure, sauf s'il y a un blocage entre vous (voir ci-dessus). [NEEDS REVIEW: d'après loan_meeting_places, loan_meeting_place et share_meeting_place dans supabase/23-item-locations.sql (appliqué) ; la fiche lit la copie de l'emprunteur et ne stocke aucune adresse (plan des messages 1.14, supabase/27-loan-cards.sql, appliqué) ; la dernière phrase remplace « They never get the coordinates. » pour supabase/31-exact-spots.sql.]
- Les annonces créées avant l'ajout des adresses de rendez-vous n'ont pas de secteur de rendez-vous tant que vous n'en ajoutez pas. Elles apparaissent toujours dans la liste et dans la recherche, mais pas sur la carte. La ville ou le secteur que vous saisissez dans votre profil n'est pas utilisé pour la carte. [NEEDS REVIEW]

**La localisation de votre appareil**
- Sur la page d'accueil, nous demandons à votre navigateur l'autorisation d'utiliser votre position à l'ouverture de la page, une fois qu'elle est chargée et pas pendant que les écrans de prise en main sont affichés. Nous ne le demandons pas sur cette page si, sur cet appareil, vous avez refusé auparavant (à cette question ou à l'un des boutons ci-dessous) ou si une question précédente est restée sans réponse. Votre appareil ne s'en souvient que tant que votre navigateur conserve les données de ce site : Safari peut les effacer après environ une semaine sans visite, et les fenêtres de navigation privée les oublient à leur fermeture. Votre navigateur peut aussi vous le redemander lors de visites ultérieures, selon ses propres règles (c'est le cas de Safari, sauf si le site est réglé sur Autoriser dans ses réglages). Lorsque vous touchez « Près de moi » ou « Utiliser ma position actuelle », nous demandons votre position à votre navigateur. « Plus proches » fait de même seulement si votre position n'est pas déjà connue dans cet onglet ; sinon, il utilise celle qui est connue. Si une question précédente, comme celle de la page d'accueil, attend encore votre réponse, le toucher attend cette réponse au lieu de demander une seconde fois. Vous pouvez refuser et tout le reste fonctionne quand même, et vous pouvez désactiver de nouveau cet accès dans les réglages de votre navigateur ou de votre appareil. [NEEDS REVIEW: la page d'accueil demande à l'ouverture, décision du responsable du site du 2026-11-03 ; l'indicateur qui fait sauter la demande est l'entrée pa:location-ask du stockage local (components/my-position.ts) ; l'effacement par Safari après 7 jours sans visite relève de sa protection contre le suivi ; les boutons : vérification de 4号 du 2026-11-03, contrôlée dans components/my-position.ts (readPosition), sortable-grid.tsx, area-map.tsx et listing/address-field.tsx : « Plus proches » utilise une position déjà connue dans l'onglet, « Près de moi » et « Utiliser ma position actuelle » appellent toujours readPosition, et un toucher rejoint une demande encore ouverte (jusqu'à 30 secondes).]
- Les deux cartes (la carte de l'accueil et celle du formulaire d'annonce) peuvent montrer votre position actuelle sous forme de point. Le point apparaît de lui-même à l'ouverture d'une carte si vous avez accepté la localisation sur ce site dans cet onglet (y compris sur la page d'accueil), ou si votre navigateur indique que vous l'avez déjà autorisée ; sinon, seulement après que vous avez touché « Utiliser ma position actuelle » ou « Près de moi ». Votre position est conservée dans la mémoire de cet onglet jusqu'à ce que vous le fermiez ou le rechargiez, et sert aux cartes, à la rangée « Près de toi » et au tri « Plus proches ». Elle ne nous est jamais envoyée, n'est jamais stockée et n'est jamais mise dans l'adresse de la page. [NEEDS REVIEW: point de position sur les deux cartes, ajouté le 2026-11-02 ; vérifié sur la version G le 2026-11-03 (4号, R4 point 8) : avec l'autorisation accordée, l'ouverture de l'onglet Carte lance watchPosition, et aucune URL ni aucun corps de requête ne contenait la position (fictive), quel que soit le scénario ; la barre d'adresse reste sur ?view=map. Conservée dans la mémoire de l'onglet et utilisée pour Près de toi : changement de localisation de l'accueil, 2026-11-03.]
- Si vous avez accepté la localisation sur ce site, l'onglet Carte de la page d'accueil s'ouvre centré sur votre secteur, arrondi à environ 11 km, et suffisamment dézoomé pour montrer au moins l'objet le plus proche, tel que la carte le montre (son épingle ou son secteur) ; ce calcul est fait dans votre navigateur. Le service de tuiles de carte (OpenFreeMap) peut alors connaître approximativement votre zone d'après les tuiles de carte qu'il envoie. Sur un ordinateur, la liste à côté de la carte demande aussi à notre site les fiches des objets visibles ; notre site peut donc savoir quels objets votre carte montre et, à partir de là, connaître approximativement votre zone. Dans le même cas, la carte du formulaire d'annonce s'ouvre d'elle-même sur le secteur où vous vous trouvez, dézoomée à l'échelle du quartier, et vous devez zoomer avant que « Choisir cet endroit » fonctionne. OpenFreeMap peut alors savoir approximativement où vous êtes (à quelques kilomètres près) d'après les tuiles de carte qu'il envoie pour ce secteur. Votre position elle-même ne nous est jamais envoyée. [NEEDS REVIEW: la carte du formulaire d'annonce s'ouvre sur le secteur actuel lorsque l'autorisation est déjà accordée, décision de l'utilisateur du 2026-11-02 après la revue de 4号 ; elle s'ouvre dézoomée et il faut zoomer avant « Choisir cet endroit », décision du responsable du site D5 du 2026-11-03 ; la carte de l'accueil se centre sur la position arrondie à 0,1 degré, avec un niveau de zoom de 10 ou moins, 2026-11-03 (components/area-map.tsx) ; depuis supabase/31, la distance à l'objet le plus proche est mesurée par rapport aux points de la carte, qui sont des endroits exacts pour un membre ayant ouvert une session (meCamera dans components/area-map.tsx) ; la liste à côté de la carte : les id des objets visibles (200 au plus) sont envoyés à loadMapCards dans components/catalogue/map-cards.tsx, depuis components/catalogue/map-view.tsx.]
- « Près de moi » sur la carte, la rangée « Près de toi » de la page d'accueil et le tri « Plus proches » : votre position reste dans votre navigateur et ne nous est jamais envoyée ni stockée. Votre navigateur calcule les distances à partir des secteurs approximatifs publics des annonces déjà présentes sur la page, y compris lorsque votre session est ouverte : « Près de toi » montre jusqu'à 12 des 120 annonces les plus récentes dont le secteur se trouve dans un rayon de 50 km autour de vous, les plus proches en premier ; « Plus proches » trie les 60 plus récentes qui correspondent, ou tous les objets d'une zone de la carte que vous avez choisie. Lorsque votre position est connue, les listes de résultats s'ouvrent triées par « Plus proches ». Lorsque vous touchez « Près de moi », la carte se déplace vers votre secteur, si bien que le service de tuiles de carte voit ce secteur, comme pour tout affichage de carte. Les photos des annonces affichées, et leurs pages si vous en survolez une ou la touchez, se chargent depuis notre site comme pour toute annonce à l'écran ; les annonces qui vous ont été montrées peuvent donc donner une indication de votre zone approximative. [NEEDS REVIEW: Près de toi et Plus proches par défaut lorsqu'une position est connue, changement de localisation de l'accueil du 2026-11-03 (lib/location.ts, components/catalogue/home-shelves.tsx et sortable-grid.tsx) ; les cartes d'annonces triées par position ne préchargent pas leurs pages lorsqu'elles apparaissent à l'écran. Vérifié le 2026-12-20 par rapport à supabase/31 : Près de toi (lieux issus de items.approx dans app/[locale]/page.tsx), Plus proches et le badge de distance (byDistance sur approx dans lib/location.ts) utilisent les secteurs publics pour tout le monde ; le bouton Près de moi déplace la carte vers la position arrondie à 0,1 degré (nearMeView dans components/area-map.tsx) et n'utilise aucun point d'objet.]
- « Utiliser ma position actuelle » sur le formulaire d'annonce : la carte se déplace vers votre position ; rien n'est encore envoyé. Lorsque vous touchez « Choisir cet endroit », l'endroit sous l'épingle (qui peut être votre position actuelle) est choisi comme point de rendez-vous de l'annonce (il est enregistré quand vous publiez ou enregistrez l'annonce), une version arrondie de cet endroit (environ 110 m ou moins) est envoyée au service d'adresses (voir « Partage ») pour trouver la rue (ou, si ce service est indisponible ou désactivé, au service de secours via notre serveur), et l'endroit exact est transmis à notre serveur pour calculer le secteur public. [NEEDS REVIEW: d'après le bouton Près de moi et le tri (components/area-map.tsx), le sélecteur de carte du formulaire d'annonce (modifié le 2026-11-02) et app/api/geocode/route.ts.]

**Cartes**
- Lorsqu'une carte est affichée, votre navigateur charge des tuiles de carte depuis OpenFreeMap. Ce service peut voir votre adresse IP, votre type de navigateur, l'adresse de notre site (pas la page) et la partie de la carte que vous regardez. Nous ne lui envoyons pas les données de votre compte ni de vos annonces. Consultez ses conditions sur openfreemap.org.
- Les tuiles de carte ne se chargent que lorsque vous ouvrez l'onglet Carte ou un lien vers la carte ; lorsque votre session est ouverte et que vous ouvrez la page d'un objet dont vous pouvez voir l'endroit exact (la carte de cet objet se charge avec la page) ; et sur le formulaire d'annonce tant que l'une de ses cartes est à l'écran : la carte du lieu de rendez-vous (sur ordinateur dès l'ouverture du formulaire, sur téléphone à l'étape du lieu de rendez-vous) et, sur téléphone, l'aperçu du secteur public dans l'écran récapitulatif, sur lequel s'ouvre la modification d'une annonce. Sinon, aucune requête de carte n'est effectuée, et l'onglet Liste montre les mêmes objets sous forme de texte. [NEEDS REVIEW: vérifié sur la version G le 2026-11-03 (4号, contrôle réseau) ; le cas de l'écran récapitulatif sur téléphone a été ajouté après la revue G (F14, components/list-form.tsx et components/listing/area-preview.tsx) ; la carte de la page de l'objet a été ajoutée avec supabase/31 (components/item-spot-map.tsx) et n'est pas encore couverte par un contrôle réseau.]
- Lorsque votre session est ouverte, la carte de la page d'un objet s'ouvre centrée sur le point de rendez-vous exact de cet objet, et sur la carte de l'accueil vous pouvez zoomer jusqu'au niveau de la rue autour des épingles. Les tuiles de carte qu'OpenFreeMap envoie pour ces affichages lui indiquent, avec votre adresse IP, la zone autour de l'endroit que vous regardez : une zone d'environ deux kilomètres de large ou moins. Il ne reçoit ni le point exact, ni l'adresse, ni l'indication de l'annonce dont il s'agit. [NEEDS REVIEW: la description des tuiles d'OpenFreeMap (tiles.openfreemap.org/planet, consultée le 2026-12-20) indique maxzoom 14, donc les affichages plus rapprochés réutilisent les tuiles de zoom 14, d'environ 2,4 km de large à l'équateur et plus petites vers les pôles ; la carte de la page de l'objet s'ouvre à un niveau de zoom de 16 sur l'endroit (START_ZOOM, components/spot-map.tsx) et la carte de l'accueil va jusqu'à un niveau de zoom de 18 pour les endroits exacts (SPOT_MAX_ZOOM dans components/area-map.tsx). Pas encore couvert par un contrôle réseau.]
- Sur la carte, un membre ayant ouvert une session voit chaque objet sous forme d'épingle à son point de rendez-vous exact (sous forme de secteur approximatif s'il y a un blocage entre ce membre et le prêteur), et un visiteur qui n'a pas ouvert de session voit chaque objet sous forme de secteur approximatif. Dans les deux cas, les objets sont regroupés lorsque plusieurs sont proches les uns des autres, et la carte ne montre jamais d'adresse de rendez-vous. Les mots recherchés, la catégorie et les filtres Gratuit et Disponible à l'emprunt s'appliquent à la carte comme à la liste. Si vous touchez « Rechercher dans ce secteur », l'adresse de la page inclut les limites de la zone visible de la carte, arrondies à environ la moitié de la largeur visible ; les adresses de page sont envoyées à notre outil de mesure d'audience sans cette partie (voir « Mesure d'audience et cookies »). Une adresse de page contenant ces limites parvient tout de même à nos fournisseurs d'hébergement et de base de données, comme toute requête de page, et peut apparaître dans leurs journaux. Il en va de même pour l'adresse de la requête que la carte envoie à notre site pour obtenir ses objets, qui contient les mêmes limites, mots recherchés et filtres. Chacune contient la zone que vous avez choisie, pas votre position, et rien ne les y ajoute automatiquement. [NEEDS REVIEW: nous n'avons pas vérifié si les journaux de l'hébergement et de la base de données conservent les adresses de page et les requêtes de la carte ; la requête de la carte est /api/map-view, avec les paramètres de l'adresse de la page elle-même plus la langue de la page (MapLoader dans components/catalogue/map-view.tsx, app/api/map-view/route.ts).] [NEEDS REVIEW: d'après map_points dans supabase/23-item-locations.sql (appliqué), item_spots dans supabase/31-exact-spots.sql, components/area-map.tsx, components/catalogue/map-panel.tsx et l'arrondi de la bbox dans la série G.]
- OpenFreeMap sert ses tuiles par l'intermédiaire d'un réseau de diffusion de contenu (Cloudflare) ; votre requête passe donc par celui-ci. [NEEDS REVIEW: tiles.openfreemap.org a répondu avec « server: cloudflare » lors du contrôle réseau du 2026-11-03.] [TO CONFIRM: où Cloudflare traite les requêtes, et combien de temps OpenFreeMap ou Cloudflare conservent les adresses IP ; nous ne le savons pas. NEEDS REVIEW.]
- Le service de carte est exploité par un tiers et fourni sans garantie de service. S'il n'est pas disponible, la carte ne se chargera pas et vous pourrez utiliser la liste à la place.
- Le serveur de carte n'a défini aucun cookie lors de notre vérification. [NEEDS REVIEW: contrôle réseau de la version G le 2026-11-03 (4号) ; à revérifier si le service de carte change.]

**Crédits.** Les données cartographiques proviennent des contributeurs d'OpenStreetMap et d'OpenMapTiles, et sont servies par OpenFreeMap. La recherche d'adresses utilise le service Nominatim d'OpenStreetMap, avec LocationIQ.com en secours. Les adresses et les noms de secteurs proviennent des données d'OpenStreetMap (© contributeurs d'OpenStreetMap, ODbL 1.0).

Pour toute question sur les cartes ou sur vos données de localisation : [contact email].

### Mesure d'audience et cookies (DRAFT, needs review) (BROUILLON, à revoir)
Nous utilisons Vercel Web Analytics pour compter les visites des pages, afin de voir quelles parties du site sont utilisées. D'après la documentation de Vercel (page « Privacy and Compliance », dernière mise à jour : 2026-06-26) :
- Ce service n'utilise pas de cookies tiers. Les visiteurs sont distingués les uns des autres au moyen d'une valeur de hachage (hash) créée à partir de la requête entrante.
- Les informations de session du visiteur ne sont pas stockées de façon permanente ; elles sont supprimées au bout de 24 heures.
- Ce service ne recueille pas d'informations qui permettraient à quiconque de vous suivre d'un site web ou d'une application à l'autre, et il ne sert qu'à établir des statistiques d'ensemble.
- Chaque page vue peut inclure : l'heure, le chemin de la page, la page de provenance, la localisation approximative (pays, région, ville), le système d'exploitation et sa version, le navigateur et sa version, ainsi que le type d'appareil (mobile, tablette ou ordinateur de bureau).

Avant l'envoi d'une page vue, nous retirons du chemin de la page les identifiants d'objets, de conversations, de prêts et de membres, et nous supprimons les paramètres de requête ainsi que tout ce qui suit le signe #. Les liens de nos e-mails (les pages /auth/... qui s'ouvrent lorsque vous cliquez sur un lien d'inscription ou de réinitialisation du mot de passe) ne sont pas du tout transmis, et les autres pages ne sont transmises que sous la forme de leur chemin, par exemple /en/login. Lorsque la page d'accueil est ouverte avec une recherche ou des filtres, la page vue est transmise sous la forme /{language}/results/ suivi de la catégorie, de « free » (gratuit) ou « ready » (disponible), de « search » (recherche) si des mots ont été saisis et de « area » (secteur) si un secteur de la carte a été choisi, jamais les mots ni le secteur eux-mêmes. Nous n'envoyons pas votre identifiant d'utilisateur. Nous ne pouvons pas modifier la page de provenance, que l'outil de mesure d'audience inclut de lui-même. [NEEDS REVIEW: d'après la vérification du code faite par le développeur le 2026-10-20 ; le chemin /results/ d'après la vérification de la version G faite par 4号 le 2026-11-03 ; les identifiants de conversations et de membres (/messages/{id}, /messages/with/{id}) d'après la vérification de scrubUrl dans components/analytics.tsx pour la série des messages, faite par 4号 le 2026-11-05.]

Nous n'utilisons pas ces données pour afficher de la publicité, et nous ne les vendons pas.

Cookies : le site ne définit que les cookies nécessaires à son fonctionnement (deux types, plus un troisième pendant la bêta privée).
- Un cookie de connexion, défini par notre fournisseur de connexion (Supabase), maintient votre session ouverte. Il peut être divisé en plusieurs parties.
- Un cookie de langue mémorise la langue que vous avez choisie. Il dure 1 an.
- Tant que le mot de passe de la bêta privée est activé, un cookie d'accès appelé pa_access mémorise que vous avez saisi le mot de passe. Il dure 30 jours et ne contient aucune information personnelle. Nous cessons de le définir lorsque le mot de passe est désactivé. [NEEDS REVIEW: vérifié dans le code le 2026-11-03 (4号, R4 point 14) : pa_access dure 30 jours (lib/access.ts) et n'est défini que par /access/check lorsque SITE_ACCESS_PASSWORD est défini ; le cookie de langue dure 1 an (components/locale-switcher.tsx).]

Le site enregistre aussi votre réglage « Vibrer au toucher », votre choix de thème (Clair ou Sombre ; rien n'est enregistré si vous le laissez sur Système), votre progression dans les écrans de prise en main, le fait que la page d'accueil doive ou non éviter de vous demander votre position (enregistré lorsque vous refusez ou qu'une question reste sans réponse, supprimé lorsque vous acceptez ; il ne contient aucune position) et, après une recherche d'adresse, l'heure de la dernière recherche (pour que les recherches restent espacées d'au moins une seconde) dans le stockage local de votre navigateur, sur votre propre appareil. Pour la session en cours, il peut aussi noter que les recherches sont passées au service de secours. Il ne s'agit pas de cookies, et ces données ne nous sont pas envoyées. [NEEDS REVIEW: les deux entrées liées aux recherches d'après la vérification de la version G faite par 4号 le 2026-11-03 ; l'entrée de localisation (pa:location-ask) issue du changement de localisation de l'accueil, 2026-11-03.]

Tant que votre session est ouverte, le site conserve aussi une copie des pages d'objets que vous avez consultées (les 20 dernières, et uniquement des annonces que n'importe qui peut voir) et de vos pages Moi, Mes prêts et Ma file dans le stockage local de votre navigateur, sur votre appareil, afin de pouvoir afficher cette copie, estompée, pendant le chargement d'une page. La copie contient votre propre profil (nom affiché, ville, date de votre inscription, bio et décomptes), ce qui était affiché pour chaque objet (titre, statut, catégorie, état, frais et montant de dédommagement, description et texte public du secteur avec le rayon de son cercle), l'étape et le titre de l'objet de chacun de vos prêts, le titre, la catégorie et le statut de chacune de vos annonces, l'étape de chaque objet dont vous avez rejoint la file (en attente, votre tour, temps écoulé ou réservé) avec son titre et sa catégorie, le moment où vous avez vu chaque page pour la dernière fois, une forme brouillée de votre identifiant d'utilisateur et de l'identifiant de chaque page d'objet conservée (pour savoir à qui appartient la copie et à quel objet elle correspond), et l'adresse web de la première photo de chaque objet. Cette adresse est publique et contient les identifiants internes du prêteur et de l'objet. Pour une annonce que n'importe qui peut voir, c'est la même adresse que celle que la page de l'objet montre à chaque visiteur. La copie ne contient ni les noms des autres membres, ni les messages, ni les adresses de rendez-vous ou les coordonnées, ni votre position, ni les comptes à rebours, ni les dates de retour, ni votre place dans une file, ni le nombre de personnes qui attendent. Rien n'est conservé tant que votre session est fermée. Sur cet appareil, tout est supprimé lorsque vous fermez votre session, lorsque vous supprimez votre compte et lorsqu'un autre membre ouvre une session ici. Si vous supprimez votre compte, une copie présente sur vos autres appareils est supprimée la première fois que le site y est ouvert après la fin de votre session, ce qui peut prendre jusqu'à environ une heure. Une copie n'est jamais affichée plus de 7 jours après la dernière fois que vous avez vu cette page, et une copie plus ancienne est supprimée la prochaine fois que vous ouvrez le site ; si vous n'ouvrez plus le site, elle reste jusqu'à ce que votre navigateur efface les données de ce site. Il ne s'agit pas d'un cookie, et cette copie ne nous est pas envoyée. [NEEDS REVIEW: d'après docs/next-batch-plan.md, partie C (« Answers to 5号's cache questions » et les listes d'éléments autorisés), vérifié par rapport à lib/last-seen.ts et components/last-seen/ par 1号 et par rapport à la partie C par 4号 (S1, S2, M1, M3 ; S3 iii sur le moment où les anciennes copies sont supprimées), 2026-11-06. « Jusqu'à environ une heure » repose sur la durée de vie par défaut du jeton de connexion, soit 3600 secondes.]

Nous ne définissons pas de cookies publicitaires ni de cookies de suivi intersites. [NEEDS REVIEW: d'après la vérification du code faite par le développeur le 2026-10-20 ; à revérifier à chaque ajout.] La carte est traitée dans « Localisation et cartes » ci-dessus.

[TO CONFIRM: à vérifier auprès de Vercel ou dans le tableau de bord, car ce n'est pas indiqué dans la page de documentation ci-dessus : (1) si les adresses IP sont stockées ou seulement utilisées brièvement pour déterminer la localisation approximative ; (2) combien de temps les données agrégées de mesure d'audience sont conservées ; (3) où les données de mesure d'audience sont stockées et traitées. Ne publier aucune affirmation sur ces points avant vérification.]

### Comment nous les utilisons
Pour faire fonctionner le site : afficher les annonces avec leurs secteurs approximatifs (pour les membres ayant ouvert une session, avec leurs points de rendez-vous exacts) et sur la carte, montrer d'abord les annonces près de chez vous (calculé dans votre navigateur), gérer les files et les demandes, transmettre l'adresse de rendez-vous à l'emprunteur que vous approuvez, permettre aux membres de s'écrire, traiter les signalements et les blocages, et assurer la sécurité du site. [NEEDS REVIEW: lieux de rendez-vous ajoutés pour la série G ; annonces près de chez vous ajoutées le 2026-11-03 ; messages entre tous les membres et blocage ajoutés avec la série des messages ; points de rendez-vous exacts pour les membres ayant ouvert une session, ajoutés avec supabase/31.]

### Ce que nous ne faisons pas
- Nous ne vendons pas vos données.
- Nous n'affichons pas de publicité.
- Le site ne prend aucun paiement, donc nous ne recueillons aucune information de carte ou de compte bancaire.

### Partage
Nous partageons des données avec les fournisseurs de services nécessaires au fonctionnement du site (comme les fournisseurs de base de données et d'hébergement). Nous pouvons divulguer des informations si la loi l'exige. [TO CONFIRM / lawyer: liste complète des sous-traitants.]

**Tuiles de carte (OpenFreeMap) (BROUILLON, à revoir).** Lorsqu'une carte est affichée, votre navigateur demande des tuiles de carte à OpenFreeMap, un service tiers, et ce service peut voir votre adresse IP. Nous ne lui envoyons pas les données de votre compte ni de vos annonces. Voir « Localisation et cartes » ci-dessus. [NEEDS REVIEW: OpenFreeMap reçoit les adresses IP des visiteurs, et non des données de compte ; il ne figure donc pas parmi les sous-traitants mentionnés ci-dessus.]

**Recherche d'adresses (Nominatim d'OpenStreetMap, avec LocationIQ en secours) (BROUILLON, à revoir).** Pour trouver des lieux et des adresses sur le formulaire d'annonce, votre navigateur contacte directement Nominatim, le service de recherche d'adresses géré par l'OpenStreetMap Foundation (Royaume-Uni). Il ne le fait que lorsque vous appuyez sur « Rechercher », lorsque vous touchez « Choisir cet endroit », et une fois lorsque vous passez à la suite après le lieu de rendez-vous (« Suivant » ou « Terminé » à cette étape, ou « Publier » ou « Enregistrer ») pour trouver le nom du secteur ; jamais pendant que vous tapez, lorsque la carte bouge ou au chargement d'une page. Nominatim reçoit : ce que vous tapez dans le champ de recherche ; lorsque vous touchez « Choisir cet endroit », l'endroit sous l'épingle arrondi à environ 110 m ou moins (au niveau de la rue, vous ajoutez donc vous-même le numéro de rue ; rien n'est envoyé si la carte est encore sur le résultat de recherche) ; et le centre du secteur approximatif, pour trouver son nom. Comme c'est votre navigateur qui fait ces requêtes, l'OpenStreetMap Foundation et son réseau de diffusion de contenu (Fastly) peuvent voir votre adresse IP, votre type de navigateur et d'appareil, le réglage de langue de votre navigateur et le fait que la requête provient de notre site. La politique de confidentialité de l'OpenStreetMap Foundation s'applique à ces données (https://osmfoundation.org/wiki/Privacy_Policy) ; elle indique que la Fondation peut analyser les requêtes de recherche pour améliorer OpenStreetMap, par exemple pour repérer des adresses manquantes. Nous ne recevons pas ses journaux et ne les contrôlons pas. [NEEDS REVIEW: Nominatim côté navigateur, décidé par le responsable du site le 2026-11-03 ; faits tirés de la politique de confidentialité de l'OSMF (dernière modification le 2026-01-25 : les enregistrements comprennent l'adresse IP, le type de navigateur et d'appareil et la page de provenance ; données stockées au Royaume-Uni et aux Pays-Bas ; aucune durée de conservation indiquée pour Nominatim) et de la politique d'utilisation de Nominatim (https://operations.osmfoundation.org/policies/nominatim/). L'arrondi d'environ 110 m et les déclencheurs ont été vérifiés dans le code et sur la version G par 4号 le 2026-11-03.] [TO CONFIRM: le rôle de Fastly et la durée de conservation de ses journaux ; si l'OSMF considère un point arrondi comme une donnée personnelle au sens de sa politique d'utilisation. NEEDS REVIEW.]

Si Nominatim n'est pas disponible, est désactivé ou ne trouve aucun nom pour votre secteur, les recherches passent par notre serveur vers LocationIQ, exploité par Unwired Labs (India) Pvt Ltd. C'est alors notre serveur qui envoie la requête : LocationIQ voit donc notre serveur, et non votre adresse IP, et nous ne lui envoyons ni votre nom ni les informations de votre compte. La politique de confidentialité de LocationIQ indique que LocationIQ stocke les adresses IP et des statistiques sur les requêtes qu'il reçoit, sans indiquer de durée de conservation ni de lieu de stockage des données. [TO CONFIRM: à vérifier dans la politique de confidentialité de LocationIQ (https://locationiq.com/privacy, « Last updated May 22, 2020 », consultée le 2026-11-02 : « We also collect and store IP addresses to check for abuse », ainsi que des statistiques d'utilisation de l'API, comme le nombre de requêtes et leurs horodatages) : combien de temps il les conserve et où elles sont traitées. NEEDS REVIEW.] Ce sont les deux seuls services d'adresses que nous utilisons. Nous pouvons stocker les adresses et les noms de secteurs qu'ils renvoient, à condition de créditer OpenStreetMap. [NEEDS REVIEW: OSMF Geocoding Guideline (approuvée le 2017-08-24 : les résultats « may be stored (either permanently or temporarily) », avec crédit à OpenStreetMap) et https://locationiq.com/tos (« You can store response data forever ») ; les données sous-jacentes sont celles d'OpenStreetMap, ODbL 1.0.] Notre serveur conserve en mémoire les noms de secteurs qu'il recherche pendant 24 heures au maximum, un par secteur public, sans aucune donnée d'utilisateur. Votre navigateur ne conserve les résultats de recherche que dans la mémoire de l'onglet ouvert (voir « Mesure d'audience et cookies » pour les deux entrées qu'il stocke). [NEEDS REVIEW: d'après le code, confirmé par le coordinateur le 2026-11-03 : cache en mémoire par cellule publique, jusqu'à 5000 entrées par instance de serveur.]

**Envoi des e-mails (Resend) (BROUILLON, à revoir).** Nous utilisons Resend pour envoyer les e-mails liés à votre compte : vérification de votre adresse e-mail, réinitialisation de votre mot de passe et avis de sécurité. Ces e-mails proviennent de no-reply@project-arcade.ricebarrel.com. Pour les envoyer, Resend reçoit votre adresse e-mail et le contenu du message. Nous utilisons Resend uniquement pour envoyer les e-mails qui concernent votre compte, et Resend ne reçoit votre adresse e-mail qu'à cette fin. Nous n'envoyons pas d'e-mails promotionnels. La politique de confidentialité de Resend indique que Resend transfère des données vers les États-Unis et les y traite. [TO CONFIRM: auprès de Resend : (1) si Resend agit en tant que sous-traitant pour notre compte et si un accord de traitement des données est en place ; (2) combien de temps Resend conserve le contenu des e-mails envoyés et les journaux (sa politique de confidentialité n'indique aucune durée) ; (3) les sous-traitants ultérieurs de Resend (Resend en publie la liste sur resend.com/legal/subprocessors). L'avocat doit vérifier la formulation relative aux transferts internationaux.]

### Conservation et suppression des données
*Commentaires :* si vous supprimez votre compte, vos commentaires sont conservés, mais ne vous sont plus liés. [TO CONFIRM: correspond à `user_id ON DELETE SET NULL` dans supabase/08-feedback.sql ; reste à préciser la durée de conservation et si les coordonnées de réponse sont elles aussi supprimées.]

Vous pouvez supprimer votre compte vous-même dans les paramètres de votre compte. Dans ce cas, votre profil, vos objets et leurs photos, votre place dans les files, vos blocages et les blocages d'autres membres à votre égard, ainsi que l'endroit jusqu'où vous avez lu dans chaque conversation sont supprimés. Vos demandes en attente et approuvées sont fermées, et le texte des messages que vous avez envoyés est remplacé par « [message supprimé] » dans chaque conversation, sauf la copie conservée avec un signalement concernant l'un de vos messages. L'historique des emprunts (nom de l'objet, dates, montant de dédommagement, notes sur les dommages et statut), les fiches de prêt de vos conversations (elles affichent « Compte supprimé » au lieu de votre nom), les messages envoyés par l'autre personne dans vos conversations et les signalements sont conservés, mais ne vous sont plus liés. Vos conversations sont conservées pour l'autre personne. Vous ne pouvez pas supprimer votre compte tant que l'un de vos objets est remis à une autre personne. Si vous avez emprunté un objet et que vous l'avez encore plus de 30 jours après la remise, vous pouvez quand même supprimer votre compte : le dossier de cet emprunt reste ouvert pour que le prêteur puisse le clore, mais il n'affiche plus votre nom, la note jointe à votre demande ni vos messages. [NEEDS REVIEW: affirmation juridique. Fondé sur supabase/13-loan-integrity.sql (delete_my_account), qui a été exécuté.] [TO CONFIRM: durée de conservation des journaux et des dossiers conservés. L'avocat doit vérifier toute obligation légale de conservation. Fondé sur supabase/05-messages-and-deletion.sql, qui a été exécuté.] [NEEDS REVIEW: blocages, marques de lecture, fiches de prêt et copie jointe au signalement, d'après supabase/26-conversations.sql et 27-loan-cards.sql (appliqués) et la décision du responsable du site O4.]

*Messages :* il n'y a pas d'expiration automatique. Les messages deviennent « [message supprimé] » lorsque leur expéditeur supprime son compte.

*Adresses de rendez-vous :* lorsque vous modifiez un lieu de rendez-vous (l'endroit ou son adresse), l'ancien est écrasé ; aucune version antérieure n'est conservée. L'adresse est conservée tant qu'une annonce est retirée, et supprimée lorsque vous supprimez l'annonce ou votre compte. La copie de l'emprunteur est supprimée lorsque l'objet est rendu (en bon état ou endommagé) ou que la demande est refusée ou annulée. Les compteurs qui limitent les recherches d'adresses conservent votre identifiant d'utilisateur pour le jour de la recherche et le lendemain, et sont supprimés la prochaine fois que le site utilise son service d'adresses de secours après cette période. [NEEDS REVIEW: d'après les suppressions en cascade et le déclencheur loan_meeting_places dans supabase/23-item-locations.sql (appliqué), set_item_location (une ligne item_locations par annonce, mise à jour sur place), ainsi que geocode_usage.] [TO CONFIRM: combien de temps les sauvegardes de Supabase conservent les données supprimées.]

### Vos choix
Vous pouvez modifier votre profil et vos annonces dans l'application, y compris le lieu de rendez-vous d'une annonce (l'endroit et son adresse) et le fait qu'elle affiche ou non un secteur plus large aux personnes qui voient le secteur au lieu de l'endroit, et supprimer votre compte à tout moment. Vous pouvez bloquer un membre depuis son profil ou depuis votre conversation avec lui, et le débloquer dans les Paramètres du compte. Vous pouvez refuser l'accès à votre position, ou le désactiver de nouveau dans les réglages de votre navigateur ou de votre appareil. Si la page d'accueil a cessé de vous le demander et que vous voulez qu'elle vous le demande de nouveau, touchez « Près de moi » ou « Plus proches » et autorisez la localisation, ou effacez les données de ce site dans votre navigateur. [NEEDS REVIEW: choix liés à l'adresse de rendez-vous et à la localisation ajoutés pour la série G ; nouvelle demande ajoutée le 2026-11-03 ; blocage ajouté avec la série des messages.] Pour toute autre question sur vos données, contactez-nous à [contact email].

### Âge
Le site s'adresse aux personnes de 18 ans ou plus. Nous ne recueillons pas sciemment de données auprès de personnes de moins de 18 ans.

### Modifications
Nous pouvons mettre à jour cette politique, et nous modifierons la date ci-dessus le cas échéant.

### Contact
[contact email]

*(À faire pour l'avocat : lois applicables en matière de protection des données (p. ex. RGPD / RGPD du Royaume-Uni / CCPA selon les utilisateurs), formulation de la base légale et des droits, transferts internationaux, avis sur les cookies, durées de conservation, liste des sous-traitants.)*

## 16. Messagerie, suppression de compte, vérification de l'adresse e-mail, connexion

Pas d'emoji ; utiliser les icônes Lucide.

### 16a. Messagerie interne

**Titre de la page :** Messages
**État vide :** Pas encore de messages. Quand une demande est approuvée, tu peux discuter ici avec l'autre personne.
**En-tête de la conversation :** {Name} au sujet de {item}
**Texte indicatif du champ :** Écris un message
**Bouton d'envoi :** Envoyer
**Avis en haut d'une conversation :** Les messages restent sur le site. Ton adresse e-mail n'est jamais montrée à l'autre personne. Utilise la messagerie pour convenir d'un moment et d'un lieu pour la remise.
**Conseil de sécurité :** Si tu peux, choisis un lieu public pour la rencontre, et ne partage pas d'informations personnelles inutiles.
**Conversation verrouillée (avant l'approbation) :** La messagerie s'ouvre dès que le prêteur approuve la demande.
**Bannière de prêt terminé :** Ce prêt est terminé. Vous pouvez toujours vous écrire au sujet d'une réclamation pour dommage.
**Notification de nouveau message :** {Name} t'a envoyé un message au sujet de {item}.
**Erreur :** Impossible d'envoyer ton message. Réessaie.
**Lien de signalement dans la conversation :** Signaler cette conversation

### 16b. Supprimer le compte

**Entrée (paramètres du compte, zone de danger) :**
- **Titre :** Supprimer le compte
- **Texte :** Supprime définitivement ton compte. Cette action est irréversible.
- **Bouton :** Supprimer mon compte

**Boîte de dialogue de confirmation**
- **Titre :** Supprimer ton compte ?
- **Corps :** Ton profil et tes photos seront supprimés. Tes objets seront retirés. Ton historique des emprunts reste sur le site, mais il est anonymisé : il n'est donc plus lié à toi.
- **Avertissement s'il y a des prêts en cours :** Tu as des objets en prêt ou en cours de traitement. Termine-les ou annule-les avant de supprimer ton compte.
- **Libellé du champ de confirmation :** Saisis DELETE pour confirmer
- **Boutons :** Supprimer mon compte / Garder mon compte
- **Succès :** Ton compte a été supprimé. Merci d'avoir fait partie de Lanaut.
- **Erreur :** Impossible de supprimer ton compte. Réessaie ou contacte-nous à [contact email].

(Confirmé par le responsable du site : les objets que tu as proposés sont supprimés avec ton compte. Voir 17.7 pour la formulation actuelle de la boîte de dialogue.)

### 16c. Vérifie ton adresse e-mail

**Titre :** Consulte tes e-mails
**Corps :** Nous avons envoyé un lien de vérification à l'adresse e-mail utilisée pour ton inscription. Clique dessus pour activer ton compte. (Remplacé par la section 17.3 : l'adresse n'est jamais affichée.)
**Sous-texte :** Tu ne le trouves pas ? Vérifie ton dossier spam.
**Boutons :** Renvoyer l'e-mail
**Renvoyé :** E-mail de vérification renvoyé. Il peut mettre une minute à arriver.
**Limite de fréquence :** Attends un peu avant de demander un autre e-mail.
**Titre de la page de succès :** Adresse e-mail vérifiée
**Corps de la page de succès :** C'est bon, tu es des nôtres. Commence à parcourir le catalogue, ou propose ton premier objet.
**Boutons de la page de succès :** Parcours le catalogue / Propose ton matériel
**Lien expiré :** Ce lien a expiré. Demande un nouvel e-mail de vérification.
**Message de blocage (si un utilisateur non vérifié essaie d'emprunter ou de proposer un objet) :** Vérifie d'abord ton adresse e-mail. Ça ne prend qu'un instant.

### 16d. Connexion / Inscription

**Connexion**
- **Titre :** Te revoilà
- **Champs :** E-mail / Mot de passe
- **Bouton :** Se connecter
- **Liens :** Mot de passe oublié ? / Première visite ? Crée un compte
- **Erreur :** L'e-mail ou le mot de passe est incorrect.
- **Erreur de compte non vérifié :** Vérifie d'abord ton adresse e-mail. Renvoyer l'e-mail de vérification.

**Inscription**
- **Titre :** Rejoins Lanaut
- **Sous-titre :** Sans but lucratif, sans pub, sans frais de plateforme.
- **Champs :** Nom affiché / E-mail / Mot de passe / Ville ou secteur
- **Indication pour le mot de passe :** Au moins 8 caractères.
- **Case 18 ans et plus :** J'ai 18 ans ou plus.
- **Ligne des conditions :** J'accepte les [Conditions d'utilisation](/terms) et la [Politique de confidentialité](/privacy).
- **Bouton :** Créer un compte
- **Lien :** Tu as déjà un compte ? Connecte-toi
- **Erreurs :** Cet e-mail est déjà enregistré. / Saisis une adresse e-mail valide. / Le mot de passe est trop court. / Tu dois avoir 18 ans ou plus pour nous rejoindre.

**Mot de passe oublié**
- **Titre :** Réinitialise ton mot de passe
- **Corps :** Saisis ton adresse e-mail et nous t'enverrons un lien pour en définir un nouveau.
- **Bouton :** Envoyer le lien de réinitialisation
- **Confirmation :** Si un compte existe pour cette adresse, un lien de réinitialisation est en route. Il provient de no-reply@project-arcade.ricebarrel.com, alors vérifie aussi ton dossier spam ou courrier indésirable. [NEEDS REVIEW]

## 17. Textes d'interface, 3e série (connexion, inscription, vérification, messages, paramètres, aperçu)

Règle : le site n'affiche jamais l'adresse e-mail d'un utilisateur, y compris la sienne. Les textes ci-dessous parlent de « ton adresse e-mail » ou de « l'adresse utilisée pour ton inscription » et n'affichent jamais l'adresse elle-même. Cette règle remplace tout texte ci-dessus qui affiche {email} (voir 16c).

### 17.1 /login

**Titre :** Te revoilà
**Sous-titre :** Connecte-toi pour voir ta file et tes demandes.
**Libellés :** E-mail / Mot de passe
**Bouton :** Se connecter
**Liens :** Mot de passe oublié ? / Première visite ? Crée un compte
**Erreurs**
- Identifiants incorrects : Cet e-mail ou ce mot de passe n'est pas correct. Réessaie.
- Non vérifié : Vérifie ton adresse e-mail avant de te connecter. Renvoyer l'e-mail de vérification
- Trop de tentatives : Trop d'essais. Attends quelques minutes, puis réessaie.
- Générique : Un problème est survenu. Réessaie.

### 17.2 /signup

**Titre :** Rejoins Lanaut
**Sous-titre :** Sans but lucratif, sans pub, sans frais de plateforme.
**Libellés :** Nom affiché / Ville (facultatif) / E-mail / Mot de passe
**Indication pour le mot de passe :** Au moins 8 caractères.
**Case 18 ans et plus :** J'ai 18 ans ou plus. (réutiliser la section 12)
**Ligne des conditions :** J'accepte les [Conditions d'utilisation](/terms) et la [Politique de confidentialité](/privacy).
**Bouton :** Créer un compte
**Lien :** Tu as déjà un compte ? Connecte-toi
**Erreurs**
- Mot de passe trop court : Ton mot de passe doit contenir au moins 8 caractères.
- Format d'e-mail invalide : Saisis une adresse e-mail valide.
- Case 18 ans et plus non cochée : Tu dois avoir 18 ans ou plus pour nous rejoindre.
- Échec générique : Nous n'avons pas pu créer ton compte. Vérifie les informations saisies et réessaie.

**À l'envoi (toujours le même message, que l'e-mail soit déjà enregistré ou non, pour ne jamais révéler qui a un compte) :** Presque fini. Si cette adresse peut servir à l'inscription, tu recevras bientôt un e-mail de notre part. Suis le lien qu'il contient pour terminer.

### 17.3 /check-email

**Titre :** Consulte tes e-mails
**Corps :** Nous avons envoyé un lien de vérification à l'adresse utilisée pour ton inscription. Clique dessus pour activer ton compte.
**Astuce :** Tu ne le trouves pas ? Vérifie ton dossier spam ou courrier indésirable. Nos e-mails proviennent de no-reply@project-arcade.ricebarrel.com. [NEEDS REVIEW]
**Titre du formulaire de renvoi :** Rien reçu ?
**Libellé du champ de renvoi :** E-mail
**Aide pour le renvoi :** Saisis l'adresse e-mail utilisée pour ton inscription et nous t'enverrons le lien de nouveau.
**Bouton de renvoi :** Renvoyer l'e-mail
**Renvoi réussi (même message, que l'adresse existe ou non) :** Si un compte en attente de vérification existe pour cette adresse, un nouveau lien est en route. Ça peut prendre une minute.
**Limite de fréquence :** Attends un peu avant de demander un autre e-mail.

### 17.4 Échec de la vérification (lien expiré ou invalide)

**Titre :** Ce lien n'a pas fonctionné
**Corps :** Le lien de vérification a expiré ou n'est plus valide. Demandes-en un nouveau et réessaie.
**Accès au renvoi :** Saisis ton adresse e-mail et nous t'enverrons un nouveau lien. (même formulaire qu'en 17.3)
**Bouton :** Envoyer un nouveau lien
**Lien secondaire :** Retour à la connexion

### 17.5 Déconnexion et en-tête

**Bouton de l'en-tête (non connecté) :** Se connecter
**Bouton de déconnexion :** Se déconnecter
**Message de déconnexion (toast) :** Déconnexion réussie. À la prochaine !

### 17.6 Messagerie interne

(Une conversation par prêt, ouverte seulement après l'approbation du prêteur.)

**Titre de /messages :** Messages
**Intro de /messages :** Une conversation par prêt. Utilise-la pour convenir d'un moment et d'un lieu pour la remise.
**État vide :** Pas encore de conversations. Les demandes que tu envoies ou reçois s'affichent ici.
(Modifié le 2026-10-31 : une conversation existe désormais dès l'envoi d'une demande ; on ne peut y écrire qu'après l'approbation du prêteur. L'ancien état vide, « Once a lender approves a request, you can chat here. », a été remplacé.)
**Statut de la ligne, demande encore sans réponse (vu par le prêteur) :** En attente de ta réponse
**Statut de la ligne, demande encore sans réponse (vu par l'emprunteur) :** En attente de la réponse du prêteur
**Ligne de la liste, prêt en cours :** une des trois lignes de date de retour de la section 30.4 (Date de retour pas encore convenue / Date de retour proposée : {date} (pas encore convenue) / Date de retour convenue : {date})
**Ligne de la liste, l'autre personne a proposé une date :** En attente de ta réponse
**Ligne de la liste :** {Name} au sujet de {item}
**Titre de la conversation :** {item} avec {Name}
**Texte indicatif du champ :** Écris un message
**Bouton d'envoi :** Envoyer
**Avis de sécurité (haut de la conversation) :** L'autre personne ne peut pas voir ton adresse e-mail. Garde la discussion sur le site.
**Rappel sur les informations sensibles :** Ne partage pas de mots de passe, d'informations de paiement ni de numéros de pièce d'identité dans les messages.
**Conseil pour la rencontre :** Si tu peux, choisis un lieu public pour la rencontre.
**Bannière de prêt terminé :** Ce prêt est terminé. Vous pouvez toujours vous écrire au sujet d'une réclamation pour dommage.
(Décision du responsable du site : les conversations restent ouvertes après la fin d'un prêt. Il n'y a pas d'état en lecture seule pour les prêts terminés.)
**Pas encore approuvée (vu par l'emprunteur) :** La messagerie s'ouvre dès que le prêteur approuve la demande.
**Pas encore approuvée (vu par le prêteur, sur la page de la carte de demande) :** La messagerie s'ouvre dès que tu approuves la demande.
**Erreur :** Impossible d'envoyer ton message. Réessaie.

### 17.7 /settings

**Titre :** Paramètres

**Section Profil**
- **Titre :** Profil
- **Libellés :** Nom affiché / Ville / Bio
- **Texte indicatif de la bio :** Une ligne ou deux sur toi et le matériel que tu aimes. N'indique pas de coordonnées.
- **Bouton :** Enregistrer les modifications
- **Succès :** Profil enregistré.
- **Erreur :** Impossible d'enregistrer tes modifications. Réessaie.

**Section Supprimer le compte**
- **Titre :** Supprimer le compte
- **Texte :** Supprime définitivement ton compte. Cette action est irréversible. Avant de confirmer, tu verras exactement ce qui est supprimé et ce qui est conservé.
- **Bouton :** Supprimer mon compte

**Boîte de dialogue de confirmation**
- **Titre :** Supprimer ton compte ?
- **Corps :** Cette action est irréversible.
- **Titre de la partie supprimée :** Ce qui sera supprimé
- **Liste de ce qui est supprimé :**
  - Ton profil
  - Tous tes objets et leurs photos
  - Ta place dans toutes les files
  - Tes demandes en attente et approuvées (elles seront fermées automatiquement)
  - Le texte des messages que tu as envoyés (remplacé par « [message supprimé] »)
  - Les notes que tu as écrites en demandant des objets
- **Titre de la partie conservée :** Ce qui sera conservé (et ne sera plus lié à toi)
- **Liste de ce qui est conservé :**
  - L'historique des emprunts : nom de l'objet, dates, montant de dédommagement, notes sur les dommages et statut. Si tu as encore un objet emprunté, cet emprunt reste ouvert pour que le prêteur puisse le clore, sans ton nom.
  - Les messages envoyés par l'autre personne dans tes conversations
  - Les signalements
- **Avertissement prêts en cours (bloque la suppression), texte unique, à utiliser si le code ne peut pas distinguer les prêteurs des emprunteurs :** Un prêt est encore en cours. Les prêteurs peuvent supprimer leur compte une fois leurs objets revenus. Les emprunteurs peuvent supprimer le leur 30 jours après la remise.
- **Avertissement prêts en cours, deux variantes, à utiliser si le code peut les distinguer :**
  - Prêteur : Tu as des objets actuellement remis. Termine ces prêts avant de supprimer ton compte.  (le texte existant, inchangé)
  - Emprunteur, moins de 30 jours après la remise : Tu empruntes un objet qui a été remis il y a moins de 30 jours. Rends-le, ou réessaie une fois que 30 jours se seront écoulés depuis la remise.
- **Invite de confirmation :** Saisis DELETE pour confirmer.
- **Texte indicatif du champ :** DELETE
- **Boutons :** Supprimer mon compte / Annuler
- **Indication en cas de saisie différente :** Saisis DELETE exactement comme indiqué pour continuer.
- **Succès :** Ton compte a été supprimé. Merci d'avoir fait partie de Lanaut.
- **Erreur :** Impossible de supprimer ton compte. Réessaie.

### 17.8 Mode aperçu

**Avis affiché après chaque envoi quand les écritures réelles sont désactivées :** Aperçu seulement : rien n'a encore été envoyé ni enregistré.
**Bannière (facultative, haut de page) :** Mode aperçu. Tu peux faire le tour, mais rien n'est encore enregistré.

### 17.9 Révision des textes écrits par les développeurs

Conservés tels quels sauf indication contraire. La formulation recommandée est en gras. (Entre guillemets droits : l'original anglais ; entre parenthèses : la traduction française.)

**Messages**
- "Write a message before sending." (Écris un message avant de l'envoyer.) : correct. Variante : **Écris d'abord un message.**
- "Messages can be up to 2,000 characters." (Les messages peuvent contenir jusqu'à 2 000 caractères.) : correct. Afficher le compteur en direct près de la limite, p. ex. **{n} / 2 000**.
- "No messages yet." (Pas encore de messages.) : correct. Ajouter : **Dis bonjour et fixez ensemble un moment et un lieu.**
- "This request is closed, so messaging is off." (Cette demande est fermée, la messagerie est donc désactivée.) : remplacer par **Cette demande est fermée, tu ne peux donc plus envoyer de nouveaux messages.** (affiché uniquement pour les demandes refusées ou annulées)
- "The other person deleted their account, so new messages can't be sent." (L'autre personne a supprimé son compte, il n'est donc plus possible d'envoyer de nouveaux messages.) : correct. Version plus courte facultative : **Le compte de l'autre personne a été supprimé, tu ne peux donc plus envoyer de nouveaux messages.**
- Les messages d'un compte supprimé s'affichent ainsi : **[message supprimé]** (depuis le lot messages, le 2026-11-05, l'écran affiche la traduction de la clé « [message removed] » du dictionnaire ; la base de données garde le texte anglais)
- Bannière de conversation d'exemple : **Conversation d'exemple. Rien ici n'est réel ni enregistré.**

**Mot de passe oublié**
- "That link has expired. Request a new one below." (Ce lien a expiré. Demandes-en un nouveau ci-dessous.) : correct, à garder.
- "Your password has been updated." (Ton mot de passe a été mis à jour.) : à garder tel quel. (La suggestion précédente « You can sign in now » est retirée : le parcours de réinitialisation laisse l'utilisateur connecté sur /profile. Facultatif : **Ton mot de passe a été mis à jour. Ta session est ouverte.**)
- Libellé d'expéditeur pour les messages d'un compte supprimé : **Compte supprimé**

**Erreur au niveau de la page**
- Titre : **Un problème est survenu**
- Corps : **Nous n'avons pas pu charger cette page pour le moment. Réessaie dans un instant.** (à garder tel quel)
- Bouton : **Réessayer** ; lien : **Retour à l'accueil**

### 17.10 Autres textes des développeurs (paramètres et messages)

Révisés en les comparant à components/messages et components/settings. Le ton correspond partout ; ces textes sont désormais officiels.

**Validation du profil :** Saisis un nom affiché. / Le nom affiché peut contenir au maximum 60 caractères. / La ville peut contenir au maximum 80 caractères. / La bio peut contenir au maximum 500 caractères.
**Boutons pendant le traitement :** Suppression... (trois points simples, pas de caractère d'ellipse spécial si le code l'évite)
**Libellés des messages :** Toi / Compte supprimé
**Badge de statut du prêt pour un retour endommagé :** **Endommagé ou perdu** (approuvé par le responsable du site, correspond à la section 13).

**Résolu (décision du responsable du site) :** la messagerie reste ouverte après qu'un prêt a été rendu ou marqué comme endommagé, avec la bannière de prêt terminé de la section 17.6. La politique SQL le permet déjà ; l'interface et les textes y correspondent maintenant.

## 18. Mobile : prise en main après l'inscription et barre inférieure

Pas d'emoji. Les illustrations suivent le style de la section 14.

### 18.1 Prise en main (4 écrans, on peut les passer)

**Lien Passer (en haut à droite de chaque écran) :** Passer
**Progression :** 1 sur 4 (des points suffisent, pas besoin de texte)
**Bouton de fin du dernier écran, à la place de Suivant :** Commencer à explorer

**Écran 1 : Bienvenue**
- **Titre :** Bienvenue sur Lanaut
- **Texte :** Une bibliothèque de matériel sans but lucratif, gérée par des voisins. Le site lui-même ne facture rien. Il est en alpha, donc certaines choses peuvent changer.
- **Bouton :** Suivant
- **Illustration :** Le bandeau d'accueil (le comptoir de prêt), repris tel quel. (Mis à jour le 2026-12-25 pour correspondre à components/mobile/onboarding.tsx.)

**Écran 2 : Emprunter et rendre**
- **Titre :** Rejoins la file, emprunte, rends
- **Texte :** Ajoute ce que tu veux à ta file. Quand c'est ton tour, tu as 48 heures pour répondre ; ensuite, tu récupères l'objet et tu le rapportes.
- **Bouton :** Suivant
- **Illustration :** Trois petits personnages en file pour un seul objet sur un socle, avec un badge rond en forme d'horloge marqué 48 au-dessus du premier de la file. (Mis à jour le 2026-12-25 pour correspondre à components/illustrations/onboarding.tsx.)

**Écran 3 : Montant de dédommagement**
- **Titre :** C'est quoi, un montant de dédommagement ?
- **Texte :** C'est ce que tu devrais au prêteur si un objet revient endommagé ou est perdu. Vous le réglez directement entre vous ; le site ne touche jamais d'argent.
- **Bouton :** Suivant
- **Illustration :** Une boîte scotchée avec une fissure sur le devant et une étiquette de prix au bout d'une ficelle, sans pièces ni carte. (Mis à jour le 2026-12-25 pour correspondre à components/illustrations/onboarding.tsx.)

**Écran 4 : Sécurité et 18 ans et plus**
- **Titre :** Reste en sécurité
- **Texte :** Tu dois avoir 18 ans ou plus. Discute uniquement par la messagerie du site ; ton adresse e-mail n'est jamais montrée à personne.
- **Bouton :** Commencer à explorer
- **Illustration :** Une bulle de dialogue portant un bouclier avec une coche, à côté d'une enveloppe avec un cadenas, barrée d'une croix.

### 18.2 Barre inférieure mobile

Libellés, dans l'ordre : **Accueil** / **Mes prêts** / **Messages** / **Moi**
(Changement de navigation du 2026-10-31, décision de l'utilisateur. Icônes Lucide (components/mobile/bottom-nav.tsx) : House, Handshake, MessagesSquare, UserRound. Les quatre onglets ont le même aspect : Mes prêts n'est plus mis en évidence en rouge. Messages se trouve à côté de Moi. Les quatre libellés existent déjà dans le code (« Accueil », « Mes prêts », « Messages », « Moi ») ; aucun nouveau texte.)
(Parcourir et la file ne sont plus des onglets. Il n'y a plus de page Parcourir séparée (2026-11-01) : les résultats du champ de recherche et des pastilles remplacent les rangées d'objets sur la page d'accueil elle-même, et les rangées reviennent quand les filtres sont retirés. /browse redirige vers la page d'accueil (section 31). La file s'ouvre depuis le bouton rond en haut à droite de la barre supérieure de l'accueil, intitulé « Ma file » (section 31.1). Ancienne barre, supprimée : Home / Browse / Lending / Queue / Me.)
Pour une personne non connectée, toucher Mes prêts, Messages ou Moi mène à la connexion, puis ramène à la page de départ (?next=), comme avant. Une page d'objet (/item/{id}) fait partie de l'onglet Accueil.

### 18.3 Entrées de la page « Moi »

La page Moi n'existe que pour les personnes connectées (pour une personne non connectée, l'onglet Moi mène à la connexion). De haut en bas : carte de profil, statistiques, un avis quand des demandes sont en attente (section 30.6), puis le lien Mes prêts (titre : Mes prêts, sous-titre : Tes annonces et ce que tu as prêté ; section 30.1). (Le bloc Apparence a quitté la page Moi le 2026-11-01 ; c'est maintenant une page à part, section 35, ouverte depuis Paramètres.)

Lignes sur téléphone, dans cet ordre :
- **Ma file** (sous-titre : Ta place dans toutes les files)  (les deux existent déjà ; sinon, le bouton de la file ne se trouve que dans la barre supérieure de l'accueil)
- **Paramètres** (sous-titre : Profil et compte)  (existant)
- **Langue** (sous-titre : la langue actuelle, écrite dans sa propre langue, p. ex. « English », « Français » ; ouvre la page Langue, section 32)  (libellé existant ; le sous-titre est le nom de la langue dans sa propre langue, fourni par le code, pas un texte traduit)
- **Envoyer des commentaires** (sous-titre : Tu as trouvé un bug ou tu as une idée ?)  (existant, section 19)
- **Se déconnecter**  (existant)
(Supprimée le 2026-10-31 : la ligne « Messages » / « Chat with lenders and borrowers », car Messages est maintenant un onglet de la barre inférieure. La clé « Chat with lenders and borrowers » n'existe plus dans le code ; l'ancien libellé d'onglet « Queue » non plus (le titre « Queue » de la page de l'objet utilise sa propre clé). Les visiteurs non connectés accèdent à la page Langue depuis le pied de page, ou directement à l'adresse /{locale}/language, qui est publique.)

### 18.4 Paramètres : Cet appareil

**Titre de la section :** Cet appareil
**Libellé de l'interrupteur :** Vibrer au toucher
**Description :** Une courte vibration quand tu touches un bouton. Réglage enregistré sur cet appareil uniquement.
**Message pour navigateur non compatible :** Ce navigateur ne peut pas faire vibrer l'appareil. Certains appareils, dont les iPhone et les iPad, ne le prennent pas en charge.
(Les trois premiers textes sont conservés tels que le développeur les a écrits. Seul le message de non-compatibilité a changé, pour éviter une affirmation catégorique sur les iPhone et les iPad qui pourrait cesser d'être vraie.)

## 19. Envoyer des commentaires (bugs et idées)

Distinct de Signaler. Signaler sert uniquement aux abus concernant les objets et les utilisateurs (section 9). « Envoyer des commentaires » sert aux bugs, aux idées et à tout le reste concernant le site lui-même.

**Libellé de l'entrée (pied de page, page Moi, menu) :** Envoyer des commentaires
**Ligne sous l'entrée (page Moi) :** Tu as trouvé un bug ou tu as une idée ?

**Titre de la boîte de dialogue :** Envoyer des commentaires
**Intro :** Lanaut est en alpha, alors tes remarques nous aident vraiment. Dis-nous ce qui ne marche pas, ce qui n'est pas clair ou ce qui manque.

**Type (un seul choix) :** Bug / Idée / Autre
**Libellé du message :** Qu'as-tu en tête ?
**Texte indicatif du message (Bug) :** Que s'est-il passé, et à quoi t'attendais-tu ? Sur quelle page étais-tu ?
**Texte indicatif du message (Idée) :** Qu'est-ce qui rendrait le site meilleur ?
**Texte indicatif du message (Autre) :** Dis-nous ce que tu veux.
**Libellé du champ de réponse (facultatif) :** Comment pouvons-nous te répondre ? (facultatif)
**Aide du champ de réponse :** Remplis ce champ seulement si tu veux une réponse. Nous ne l'utiliserons pour rien d'autre. N'indique ni mot de passe ni informations de paiement.
**Note :** L'adresse e-mail de ton compte n'est jamais affichée ici. Si tu veux une réponse par e-mail, saisis l'adresse que tu veux que nous utilisions.

**Boutons :** Envoyer des commentaires / Annuler
**Succès :** Merci ! Tes commentaires ont été envoyés.
**Erreurs**
- Message vide : Écris d'abord un message.
- Trop long : Ton message est trop long. Raccourcis-le. [limit TBD by the builder] (limite à définir par le développeur)
- Échec de l'envoi : Impossible d'envoyer tes commentaires. Réessaie.
- Trop d'envois : Trop d'envois. Attends quelques minutes, puis réessaie.

**Où ça apparaît :** ajouter aussi une ligne dans les petits caractères de la boîte de dialogue Signaler (section 9) : Plutôt un bug ou une idée ? Utilise « Envoyer des commentaires ».

**Note sur la confidentialité (à ajouter à la section 15 une fois le stockage des commentaires confirmé) :** Les commentaires que tu envoies sont stockés avec ton compte et, le cas échéant, avec les coordonnées de réponse que tu saisis. [TO CONFIRM by the builder and owner: ce qui est stocké et pendant combien de temps.]

## 20. Discord (non traduit : anglais uniquement, sur décision du coordinateur)

La section 20 de copy-en.md est conservée en anglais uniquement.

## 21. Pages juridiques traduites : avis de traduction non officielle (à faire revoir par un avocat)

> **Needs lawyer review.** (Doit être revu par un avocat.) Source : docs/i18n-legal-notice.md (7号). La formulation ci-dessous utilise "applies" (« s'applique »). Si un avocat préfère "prevails" (« prévaut »), la modifier dans les 10 langues. Le texte de N1 est déjà utilisé dans le code de la page sous la forme d'une seule chaîne avec un lien ; ne pas modifier le texte de sa clé sans prévenir 1号 (project-arcade-46).

Affiché uniquement sur les pages /terms et /privacy traduites, jamais sur les pages en anglais.

**N1 (bandeau, au-dessus de la mention DRAFT) :** Ceci est une traduction non officielle. Si elle diffère de la version anglaise, la version anglaise s'applique.
**N1 avec lien (clé de dictionnaire exacte utilisée par le code) :** Ceci est une traduction non officielle. Si elle diffère de la <link>version anglaise</link>, la version anglaise s'applique.
**N2 (texte du lien) :** Lire la version anglaise
**N3 (libellé court, p. ex. métadonnées de la page ou sélecteur de langue des pages juridiques) :** Traduction non officielle

## 22. Internationalisation et textes système (révisé le 2026-10-20)

Révision des textes provisoires du développeur. Conservés sauf indication contraire. Le texte français à afficher dans l'interface est donné en gras après « Français : ». Registre de l'interface : tutoiement (voir le tableau « Termes à confirmer », ligne « address form »).

**Language** (libellé du sélecteur de langue) : à garder tel quel. Français : **Langue**
**N1 avec lien** : à garder, comme à la section 21. Français : **Ceci est une traduction non officielle. Si elle diffère de la <link>version anglaise</link>, la version anglaise s'applique.**
**Page pas encore traduite** : à garder. Simple et amical. Français : **Cette page n'est pas encore disponible dans ta langue, elle s'affiche donc en anglais.**
**Last updated: {date}** : à garder. Formater la date dans la langue de l'utilisateur (p. ex. « 20 octobre 2026 »). Français : **Dernière mise à jour : {date}**
**Unités du compte à rebours :** à garder sous forme de clés d'unités. Français : **{h} h {m} min**, et **{m} min** quand il reste moins d'une heure (p. ex. « 5 h 30 min », « 45 min »). Ne pas ajouter « restant » ni « left » aux unités. La durée n'apparaît que dans deux phrases complètes (section 10), où « left » est rendu par la phrase elle-même : **Il te reste {left} pour répondre et garder ta place.** et **Dernier appel : plus que {left} pour répondre.** (Note du traducteur, absente de l'anglais : de préférence, une espace insécable entre le nombre et l'unité.)
**Page 404 (texte visible, remplace la suggestion précédente) :** garder le grand « 404 ».
- **Titre :** Rien sur cette étagère
- **Corps :** Cette page ou cet objet n'existe pas, ou a été retiré.
- **Bouton principal :** Retour à l'accueil  (texte existant. Modifié le 2026-11-01 : « Browse the catalogue » a été retiré ici, car les deux boutons menaient à la page d'accueil depuis que Parcourir y est fusionné.)
**Titre de l'onglet du navigateur pour la page 404 :** Page introuvable
**Méta-description de la page 404 :** La page ou l'objet que tu cherchais n'existe pas, ou a été retiré.
(La suggestion précédente, « Page not found » comme titre visible avec un nouveau corps, a été retirée : le texte visible actuel correspond au ton du site, convient aussi bien aux pages qu'aux objets et est déjà en place.)
(La page d'erreur générale utilise déjà « Un problème est survenu », avec Réessayer et Retour à l'accueil, section 17.9.)

## 23. /lending/new : sélecteur de photos personnalisé

Remplace le contrôle « Choisir des fichiers » du navigateur par un bouton dans la langue du site. Garder le libellé existant « Photos » et l'indication existante « Quelques photos nettes aident les emprunteurs à dire oui. 8 au maximum. » (déjà dans le code : la limite d'envoi n'est donc pas répétée ici ; l'indication ne mentionne aucune taille maximale, on n'en ajoute donc pas).

**Bouton (aucune photo choisie) :** Choisir des photos
**Bouton (photos déjà choisies) :** Changer les photos
(Le sélecteur de fichiers du navigateur remplace la sélection précédente à chaque fois : « Changer » est donc exact ; « Ajouter d'autres photos » ne le serait pas.)
**État, aucune photo choisie :** Aucune photo choisie pour l'instant
**État, photos choisies (pluriel : one / many / other) :**
- one : {count} photo choisie
- many : {count} de photos choisies
- other : {count} photos choisies
**Libellé pour lecteur d'écran du bouton :** Choisir des photos pour ton annonce
**Libellé pour lecteur d'écran du bouton (photos déjà choisies):** Changer les photos de ton annonce

**Messages d'erreur (utilisés par le code ; un seul s'affiche à la fois) :**
- Trop de photos : Tu peux ajouter jusqu'à 8 photos. Choisis-en moins.
- Pas une image : Choisis uniquement des fichiers image.
- Aucune photo choisie (une photo est désormais obligatoire pour publier, décision de l'utilisateur du 2026-10-24 ; affiché sous le champ « Photos » quand on appuie sur « Publier l'annonce » sans photo) : Ajoute au moins une photo.
(Le libellé « Photos » et l'indication « Quelques photos nettes aident les emprunteurs à dire oui. 8 au maximum. » restent tels quels : l'indication se lit toujours bien et n'a pas besoin de dire « obligatoire ».)

## 24. Apparence / mode sombre

Où c'est affiché (depuis le 2026-11-01) : sur une page à part, /{locale}/appearance (section 35), ouverte depuis la ligne « Apparence » de Paramètres ; et sous forme de menu de thème dans le pied de page (section 27). La page Moi et l'en-tête sur ordinateur ne l'ont plus. Libellés courts ; les trois options forment un choix unique (groupe de boutons radio). Les textes ci-dessous sont communs à la page et au menu du pied de page.

**Titre :** Apparence
**Courte explication sous le titre :** Choisis l'apparence du site sur cet appareil.
(Le réglage est enregistré sur cet appareil uniquement, comme celui de la vibration ; la ligne dit donc « sur cet appareil ».)

**Options (libellé visible et description d'une ligne) :**
- Système : « Système suit le réglage de ton appareil. »
- Clair : « Clair utilise toujours le thème clair. »
- Sombre : « Sombre utilise toujours le thème sombre. »
(Le nom accessible de chaque bouton radio est son libellé visible : exactement « Système », « Clair », « Sombre ». La description y est rattachée avec aria-describedby. Les libellés distincts « Utiliser ... » pour lecteur d'écran ont été abandonnés : « Utiliser le thème de ton appareil » ne contenait pas le mot visible « Système », ce qui ne respecte pas le critère WCAG 2.5.3 (Étiquette dans le nom) pour le contrôle vocal. L'option sélectionnée est annoncée par le groupe de boutons radio lui-même.)
(Note du traducteur, absente de l'anglais : « Clair » et « Sombre » sont au masculin et s'accordent avec « thème », ce qui convient aux libellés seuls comme au nom accessible du menu du pied de page, « Thème : Clair » par exemple.)

**Libellé du groupe pour lecteur d'écran (groupe de boutons radio) :** Thème

**Ligne de Paramètres :** Apparence (sous-titre : le choix actuel, c'est-à-dire « Système », « Clair » ou « Sombre »)  (tous deux existants ; icône Lucide SunMoon, décorative)

(Supprimé le 2026-11-01 avec le bouton de l'en-tête sur ordinateur : "Change theme", qui n'existe plus dans le code ni dans les dictionnaires. "Theme: {theme}" a été supprimé en même temps, puis rétabli le jour même comme nom accessible du menu de thème du pied de page, section 27.)

## 25. Page d'accès à la bêta

Affichée à toute personne qui n'a pas le cookie d'accès, tant que le mot de passe de la bêta privée est activé. Courte et amicale ; aucun emoji.

**Titre de l'onglet du navigateur :** Bêta privée
**Titre de la page :** Bêta privée
**Introduction :** Lanaut est en bêta privée. Saisis le mot de passe d'accès pour continuer.

**Formulaire**
- Libellé du champ : Mot de passe d'accès
- Texte indicatif (placeholder) : Saisis le mot de passe
- Bouton d'envoi : Continuer
- Bouton d'envoi pendant la vérification : Vérification...
- Erreur (mot de passe incorrect) : Ce mot de passe n'est pas correct. Réessaie.
- Erreur (autre problème) : Un problème est survenu. Réessaie.
(La ligne du mot de passe incorrect est celle des consignes, complétée par « Réessaie. » ; l'erreur « trop d'essais » a été retirée, car le code n'a pas de limite de tentatives, seulement une courte pause fixe après un mauvais mot de passe : ce cas ne se produit donc jamais.)

**Lecteur d'écran**
- Champ du mot de passe : le libellé visible « Mot de passe d'accès » est son nom accessible (le texte indicatif n'est pas un libellé).
- Erreur : annoncée dès qu'elle apparaît (role="alert"), et rattachée au champ avec aria-describedby.
- Bouton d'envoi : son texte visible est son nom ; pas de libellé distinct.
- Page : garder « Bêta privée » comme h1.

**Ligne « pas de mot de passe » (PAS encore sur la page ; mise en attente par 1号 jusqu'à ce que le contact soit décidé) :** Tu n'as pas le mot de passe ? Contacte-nous à [contact email] et nous verrons ce que nous pouvons faire. [TO CONFIRM: adresse de contact, même élément provisoire que sur les pages des conditions d'utilisation et de confidentialité ; ne pas encore écrire de vraie adresse. Confirmer aussi qui peut accorder l'accès.]
(Variante plus courte : Tu n'as pas le mot de passe ? Contacte-nous à [contact email].)

**Note (pour la page de confidentialité) :** le cookie d'accès est décrit à la section 15, Cookies.

## 26. Nouveautés (page publique du journal des modifications)

Une page publique qui liste ce qui a changé sur le site, du plus récent au plus ancien. Une phrase par entrée, des mots simples, aucun détail interne. Chaque texte est autonome et se traduit donc seul. Les dates sont affichées par le code dans la langue du visiteur (les dates ISO ci-dessous sont la source). Les faits viennent de l'historique git et des sections ci-dessus ; ils ont été vérifiés par rapport au contenu des commits, pas par rapport au site en ligne.

**Titre de la page et h1 :** Nouveautés
**Titre de l'onglet du navigateur :** Nouveautés
**Introduction (une ligne) :** Lanaut est un projet sans but lucratif, encore en alpha. Voici ce que nous avons changé jusqu'à présent.
**État vide (aucune entrée) :** Rien à afficher pour l'instant. Reviens bientôt.
**Libellé du lien dans le pied de page :** Nouveautés
**Libellé de la date à côté de chaque groupe de versions :** utiliser la date formatée pour le visiteur ; aucun mot en plus.
**Libellé du groupe pas encore publié :** À venir

### Groupes de versions (du plus récent au plus ancien)

**2026-12-25** (changement de nom en Lanaut, section 43 de docs/copy-en.md ; approuvé par l'owner le 2026-12-25 ; la date est provisoire : si la publication a lieu après ce jour, elle est changée à la publication)
- Titre : Un nouveau nom : Lanaut
- Le site s'appelle maintenant Lanaut et a un nouveau logo.
- L'adresse du site ne change pas, pas plus que ton compte, tes annonces, tes files et tes messages.

**2026-12-25** (deuxième phase de la carte : publiée avec la deuxième phase ; date provisoire, fixée à la publication ; voir la section 42.5 de docs/copy-en.md)
- Titre : Lieux de rendez-vous exacts
- En te connectant, tu vois maintenant le lieu de rendez-vous exact de chaque objet sur la carte et sur sa page. Les visiteurs non connectés ne voient toujours qu'un secteur approximatif.
- Tu prêtes quelque chose ? Les membres connectés voient maintenant le lieu de rendez-vous exact de tes annonces, y compris les anciennes. Les membres que tu as bloqués, ou qui te bloquent, ne voient que le secteur approximatif.
- Si tu préfères ne pas montrer ta porte, modifie l'annonce et déplace son lieu de rendez-vous vers un endroit public, comme une bibliothèque ou l'entrée d'un parc.

**2026-12-25**
- Titre : Une carte plus grande
- La carte remplit maintenant l'écran. Sur un ordinateur, la liste à côté montre les objets visibles à mesure que tu déplaces la carte.
- Les couleurs de la carte suivent maintenant celles du site, et plus de rues et de chemins s'affichent quand tu zoomes.
- Le passage entre « Liste » et « Carte » se fait maintenant en glissant, et la carte reste où tu l'avais laissée quand tu y reviens.

**2026-11-12**
- Titre : Connexion étape par étape, et un nouveau bouton « Moi »
- La connexion et l'inscription posent maintenant une seule question par écran. Touche « Retour » ou balaie pour revenir en arrière et changer une réponse.
- Sur téléphone, « Moi » est maintenant un bouton rond dans la barre supérieure, et la barre inférieure a trois onglets.
- Sur téléphone, changer d'onglet fait maintenant passer d'une page à l'autre en fondu.
- Tant que ta session est ouverte, les pages des objets et tes pages Moi, Mes prêts et Ma file affichent, légèrement estompé, ce que tu as vu la dernière fois pendant qu'elles se chargent. Cette copie reste sur ton appareil et est effacée quand tu te déconnectes.

**2026-11-06**
- Titre : Discute avec n'importe quel membre
- Tu peux maintenant écrire à n'importe quel membre depuis son profil. Vous partagez tous les deux une seule discussion pour tout.
- Les demandes, les approbations, les remises et les retours apparaissent maintenant dans cette discussion sous forme de fiches auxquelles tu réponds d'un toucher.
- Tu peux bloquer un membre depuis son profil ou ta discussion, et signaler un message.
- Une pastille sur Messages indique combien de discussions demandent ton attention.

**2026-11-06**
- Titre : Un style plus épuré, et des paramètres à de nouveaux endroits
- Le site a un style plus épuré, avec moins de bordures et de cadres.
- La page Paramètres s'appelle maintenant Paramètres du compte. Apparence se trouve désormais sur la page Moi, ou, sur ordinateur, dans le menu sous ton nom.
- La page Langue affiche le nom de chaque langue dans cette langue et dans la tienne, et te demande confirmation avant de changer.
- Sur téléphone, « Retour » te ramène maintenant là où tu étais sur la page.

**2026-11-04**
- Titre : Lieux de rendez-vous, carte et objets près de toi
- Chaque annonce a maintenant un lieu de rendez-vous. Déplace la carte sous l'épingle, touche « Choisir cet endroit », puis ajoute le numéro si ça aide. Les autres ne voient qu'un secteur approximatif tant que tu n'as pas approuvé leur demande.
- La carte montre les objets par secteur approximatif. Si tu autorises la localisation, elle s'ouvre sur ton secteur, et une nouvelle rangée « Près de toi » sur l'accueil te montre les objets proches.
- L'accueil te demande maintenant ta position à l'ouverture. Si tu refuses, tout le reste marche quand même. Ta position reste sur ton appareil.
- Quand ta position est connue, les listes de résultats s'ouvrent triées par « Plus proches », et chaque fiche indique à peu près à quelle distance se trouve l'objet.
- Sur téléphone, proposer un objet se fait maintenant une question à la fois, avec une vérification de tout à la fin. Touche « Retour » ou balaie pour revenir en arrière et changer une réponse.
- Tu peux annuler ta propre demande tant que l'objet ne t'a pas été remis.

**2026-11-04**
- Titre : Une nouvelle page Mes prêts et des dates de retour
- Il y a une nouvelle page Mes prêts. Elle affiche ce qui est à remettre, ce qui est prêté en ce moment et tes annonces.
- Tu peux maintenant modifier une annonce après l'avoir publiée, y compris ses photos.
- Chaque prêt a maintenant une date de retour. Le prêteur la propose en approuvant la demande, et l'emprunteur l'accepte ou en suggère une autre. Par la suite, chacun de vous peut proposer une nouvelle date.
- Les demandes s'ouvrent maintenant sous forme de conversation, et c'est là que tu y réponds. On peut écrire dès que le prêteur a approuvé la demande.
(Source de référence : content/changelog.ts, repris mot pour mot le 2026-10-31 ; le troisième point a été réécrit le même jour, quand la conception de la date de retour a changé. Aucun point ne promet que quelqu'un répondra ou rendra un objet à temps. Le libellé « À venir » n'est toujours utilisé par aucun groupe.)

**2026-11-04**
- Titre : Désormais en alpha : prêter et emprunter pour de vrai
- Le site est maintenant en alpha : les annonces, les demandes, les files, les messages, les retours et les signalements fonctionnent désormais pour de vrai. Attends-toi à quelques imperfections.
- Propose ton matériel avec des photos. Les informations de localisation sont supprimées des photos avant leur mise en ligne.
- Les prêteurs peuvent maintenant approuver ou refuser les demandes et remettre les objets, ainsi que retirer, republier ou supprimer leurs annonces.
- La page Parcourir affiche une carte qui indique combien d'objets compte chaque ville, et quand tu proposes du matériel, tu choisis ta ville dans une liste.
- Le sélecteur de langue ouvre maintenant un menu qui fonctionne de la même façon sur tous les appareils.
(Source de référence pour ces cinq points et le titre : content/changelog.ts, rédigé par 1号 le 2026-10-24 ; repris ici mot pour mot. Le troisième point a été scindé en deux phrases le 2026-10-24, puis remplacé le 2026-10-31 par « Les prêteurs peuvent maintenant approuver ou refuser les demandes et remettre les objets, ainsi que retirer, republier ou supprimer leurs annonces. ». Ce groupe n'avait jamais été publié (il sort dans la même version que le groupe du 2026-10-31) ; il a donc été corrigé avant la publication au lieu d'être gardé à titre d'historique.)

**2026-10-23**
- Titre : Accès à la bêta privée
- Pendant la bêta privée, les visiteurs saisissent un mot de passe d'accès avant de pouvoir voir le site.
- Tu n'as besoin de le saisir qu'une fois par appareil, et ça reste valable un certain temps.
(Ce groupe s'appelait « À venir » jusqu'à la mise en ligne de la page du mot de passe, le 2026-10-23. « Pour un certain temps » est voulu : le cookie dure 30 jours, mais la durée exacte n'est pas une promesse faite aux utilisateurs. Le libellé « À venir » n'est plus utilisé par aucun groupe ; garder le texte, car la page peut l'afficher de nouveau pour un futur groupe pas encore publié.)

**2026-10-22**
- Titre : Mode sombre et japonais
- Choisis un thème Système, Clair ou Sombre avec le bouton de thème ou dans tes paramètres.
- Le site existe maintenant aussi en japonais, il est donc disponible en 12 langues.
- Le site n'apparaît pas dans les moteurs de recherche tant que nous sommes en alpha.
- La page « Consulte tes e-mails » indique maintenant l'adresse d'où proviennent nos e-mails.
- Quand tu supprimes ton compte, la saisie de DELETE fonctionne maintenant aussi avec des lettres pleine chasse.

**2026-10-20 (deuxième version)**
- Titre : Plus de langues et des pages juridiques
- Le site est maintenant disponible en 11 langues, avec un sélecteur de langue.
- Les pages des conditions d'utilisation et de confidentialité sont maintenant disponibles dans toutes les langues, sous forme de traductions non officielles du texte anglais.
- Le choix des photos d'une annonce se fait maintenant avec un bouton dans ta langue.
- Nous comptons maintenant les visites de façon simple et anonyme, sans cookies publicitaires.

**2026-10-20 (première version)**
- Titre : Pensé pour les téléphones
- Une barre inférieure et une barre de retour rendent le site plus facile à utiliser sur un téléphone.
- Tu peux ajouter le site à ton écran d'accueil, comme une application.
- Nouvelles icônes et nouvelle icône pour l'onglet du navigateur.
- Un lien « Envoyer des commentaires » te permet de nous indiquer un bug ou de partager une idée.
- De courts écrans de bienvenue expliquent le fonctionnement du site lors de ta première connexion.
- Tu peux activer ou désactiver la vibration au toucher dans tes paramètres.

**2026-10-19 (deuxième version)**
- Titre : Un nouveau nom
- Le site a reçu un nouveau nom et l'étiquette pre-alpha.
- Un emprunteur et un prêteur peuvent maintenant s'envoyer des messages.
- Les mots de passe doivent maintenant contenir au moins 8 caractères.
- Illustrations redessinées pour la page d'accueil et la page Parcourir.

**2026-10-19 (première version)**
- Titre : La première version
- Parcours le matériel que les membres de ta communauté veulent bien prêter.
- Propose ton propre matériel gratuitement ou contre une petite somme, avec un montant de dédommagement.
- Rejoins la file d'un objet que tu aimerais emprunter.
- Les prêteurs approuvent les demandes, et chaque prêt a sa propre conversation.
- Les profils montrent un nom affiché et une ville.
- Tu peux signaler un objet ou une personne.

(Règles pour les versions publiées le même jour : le code doit afficher uniquement la date. Les mentions « (première version) » et « (deuxième version) » ci-dessus sont destinées au coordinateur et ne font pas partie du texte. Afficher le titre sous la date, pour que les groupes du même jour restent dans le bon ordre : du plus récent au plus ancien.)
(Note du traducteur, absente de l'anglais : dans le dictionnaire, les guillemets « » sont suivis et précédés d'une espace insécable, comme dans le reste de fr.json ; depuis le 2026-11-01, ce fichier fait de même. « Pleine chasse » est le terme typographique français pour les caractères « full-width ». Le titre de la page reste « Nouveautés » sans ponctuation, pour tenir dans le pied de page.)

---

## 27. Menu de thème du pied de page (remplace le panneau de thème de l'en-tête sur ordinateur)

Le bouton de thème de l'en-tête sur ordinateur et son panneau ont été supprimés le 2026-11-01. Le thème se choisit maintenant sur la page Apparence (section 35) ou depuis le pied de page. Aucun nouveau texte : tout ce qui suit existe déjà dans la section 24.

**Menu de thème du pied de page (un menu déroulant, comme le menu de langue du pied de page)**
- Le bouton affiche une icône (soleil / lune / écran, décorative), le choix actuel (« Système », « Clair » ou « Sombre ») et un chevron.
- Son nom accessible : Thème : {theme}  ({theme} = Système / Clair / Sombre, les mêmes mots que les options de la section 24 ; p. ex. « Thème : Clair »). Le texte visible est le choix actuel, et le nom le contient (WCAG 2.5.3). Ce texte avait été supprimé avec le bouton de l'en-tête et a été rétabli le 2026-11-01 pour le menu du pied de page ; les traductions précédentes ont été rétablies telles quelles.
- Titre du menu : Thème
- Choix : Système / Clair / Sombre, chacun avec sa description d'une ligne de la section 24. Le choix sélectionné est signalé par une coche (décorative) et annoncé par le rôle radio.
(L'ancien bouton du pied de page qui passait d'un thème à l'autre parmi les trois n'existe plus.)

**Entrées du pied de page (aspect seulement, aucun changement de texte) :** Conditions d'utilisation, S'inscrire, Nouveautés, Envoyer des commentaires, le menu de langue et le menu de thème sont tous de simples boutons sans soulignement, avec des zones tactiles de 44 px.

## 28. Carte de la page Parcourir (phase 1)

Source : docs/map-plan.md, approuvé pour la phase 1 par l'utilisateur. Cette section couvre les neuf mentions obligatoires de la section 11 de ce plan, ainsi que le sélecteur et les états qui les entourent. Textes courts et autonomes ; aucun emoji. Tout ce qui a une portée juridique est marqué **needs review** (à revoir). La carte montre uniquement des villes (des cercles avec un nombre d'objets), jamais une adresse ni un repère par objet.

Mise à jour 2026-11-01 : Parcourir a été fusionné dans la page d'accueil ; la bascule Liste / Carte et la carte se trouvent donc maintenant sur la page d'accueil.

Statut : textes uniquement. Rien ici n'est en ligne. Ne pas intégrer la section 28.2 à la section 15 (la page de confidentialité) avant la mise en ligne de la carte, car la page de confidentialité ne doit décrire que ce que le site fait réellement.

### 28.1 Textes d'interface

**Bascule Liste / Carte**
- Nom accessible de la bascule (liste d'onglets) : Mode d'affichage
- Onglet 1 : Liste
- Onglet 2 : Carte
(L'onglet Liste reste l'affichage par défaut et sert d'alternative textuelle à la carte.)
(Depuis le 2026-11-01, la bascule est toujours en haut de la page d'accueil, aussi bien avec les rangées d'objets qu'avec des résultats. Chaque onglet a une icône Lucide décorative (List, Map ; aria-hidden). Une exception : tant que supabase/22 n'est pas appliqué, il n'y a pas de bascule sous Gratuit ni sous Disponible à l'emprunt. Le choix est conservé dans l'adresse (?view=map), mais changer d'onglet n'ajoute pas d'étape à l'historique du navigateur.)

**Carte**
- Nom accessible de la zone de la carte (aria-label) : Carte des villes où des objets sont disponibles
- Ligne d'aide sous la carte : La carte montre des villes, pas des adresses. Chaque cercle indique le nombre d'objets proposés dans cette ville.
- Renvoi vers la version texte : Utilise l'onglet Liste pour une version texte.
- Chargement : Chargement de la carte...
- Erreur (échec de WebGL, du script ou des tuiles ; garder la liste visible en dessous) : La carte n'a pas pu se charger. Utilise plutôt la liste.
- Vide (aucune ville n'a encore d'objets) : Aucun objet sur la carte pour l'instant.
- Vide pour un secteur (vue liste, après filtrage par ville) : Aucun objet dans ce secteur pour l'instant.
(Les deux lignes « vide » diffèrent volontairement : la première concerne toute la carte, la seconde une seule ville.)

**Liste « Objets par secteur » (de vrais liens, sous la carte, affichée aussi quand la carte ne se charge pas)**
- Titre : Objets par secteur
- Texte du lien pour chaque ville (pluriel : one / many / other) :
  - one : {area} : {count} objet
  - many : {area} : {count} d'objets
  - other : {area} : {count} objets
- {area} est le nom de la ville tel qu'il est enregistré ; ne pas le traduire. Chaque lien mène à la liste des objets filtrée sur cette ville.

**Ligne de décompte au-dessus de la liste quand une ville est choisie (lue à voix haute quand elle change)**
- Quand tous les objets de la ville sont affichés : la même ligne « {area} : {count} objet / objets » que ci-dessus.
- Quand la ville a plus d'objets que la liste n'en affiche (nouveau, 2026-11-01 ; le pluriel suit {count}, le total ; {shown} est le nombre d'objets listés, les plus récents en premier) :
  - one : {area} : les {shown} plus récents sur {count} objet
  - many : {area} : les {shown} plus récents sur {count} d'objets
  - other : {area} : les {shown} plus récents sur {count} objets
- Nom accessible du lien : le texte visible, sans libellé supplémentaire.

**Sélecteur de ville (formulaire d'annonce ; remplace le champ de texte libre « Secteur de récupération »)**
- Libellé : Ville
- Texte indicatif (fermé) : Choisis ta ville
- Texte indicatif du champ de recherche (ouvert) : Cherche une ville
- Aucun résultat : Aucune ville trouvée. Essaie une autre orthographe.
- Modèle d'option, avec une région (par exemple « Portland, Oregon, United States ») : {city}, {region}, {country}
- Modèle d'option, sans région (par exemple « Singapore, Singapore » ; utilisé seulement quand le lieu n'a pas de nom de région dans les données, pour que la partie vide et sa virgule n'apparaissent jamais) : {city}, {country}
- Ligne d'aide sous le sélecteur : Nous n'enregistrons que la ville que tu choisis, jamais ton adresse postale.
- Erreur quand rien n'est choisi : Choisis une ville.

**Solution de repli quand aucun lieu n'est choisi ou que la ville manque**
- Option en bas de la liste : Ma ville n'est pas dans la liste
- Libellé du champ de texte après l'avoir choisie : Ta ville
- Aide du champ de texte : Elle s'affichera sur ton annonce, mais pas sur la carte.
(Les annonces existantes avec une ville en texte libre apparaissent uniquement dans la liste, pas sur la carte, jusqu'à ce que leur propriétaire choisisse une ville. Aucun texte supplémentaire n'est nécessaire pour cela.)

**Libellés des contrôles de la carte (transmis à MapLibre par son option `locale`, pour qu'ils suivent la langue de la page)**
Vérifié dans maplibre-gl 6.13.0 tel qu'installé : la bibliothèque accepte un objet `locale` avec ces identifiants, et définit l'aria-label du canevas à partir de `Map.Title`. Seuls les contrôles que nous affichons ont besoin de textes.
- NavigationControl.ZoomIn : Zoom avant
- NavigationControl.ZoomOut : Zoom arrière
- Map.Title (nom accessible du canevas) : Carte
- AttributionControl.ToggleAttribution : Afficher les crédits de la carte
- AttributionControl.MapFeedback : non utilisé (masquer ce lien ; il pointe vers la page de commentaires de la bibliothèque, pas vers la nôtre)
- NavigationControl.ResetBearing : inutile (la rotation est désactivée pour une carte des villes) ; si le bouton boussole est affiché, utiliser : Réorienter vers le nord
- Inutiles sauf activation ultérieure : plein écran, géolocalisation (non utilisée : notre propre bouton Près de moi s'en charge ; modifié le 2026-11-03, l'ancienne raison « nous ne demandons pas la position » n'est plus vraie), globe, relief, échelle, texte d'aide des gestes coopératifs.
(Les libellés de zoom reprennent les mots anglais de la bibliothèque ; la traduction est donc le mot habituel pour « zoom in » / « zoom out ».)
**« Carte des villes où des objets sont disponibles » peut-il servir de libellé au canevas ?** Oui, mais la page annoncerait alors deux fois le même nom long (le conteneur de la zone et le canevas qu'il contient). Recommandation : garder « Carte des villes où des objets sont disponibles » sur le conteneur de la zone et utiliser le court « Carte » pour le canevas (Map.Title). « Carte » est le même mot que l'onglet Carte : c'est donc une seule entrée du dictionnaire.

**Attribution et crédits**
- Contrôle d'attribution sur la carte et ligne de crédits sous la carte : OpenFreeMap, © OpenMapTiles, © OpenStreetMap contributors
  - Formulation retenue, et pourquoi : la page d'accueil d'OpenFreeMap indique que l'attribution est obligatoire, et sa page de conditions indique « none specified ». Le plan suit la page la plus stricte. Cette ligne nomme les trois (OpenFreeMap, OpenMapTiles, OpenStreetMap), avec les signes © que demandent les licences d'OpenMapTiles et d'OpenStreetMap. MapLibre ajoute son propre contrôle à partir du fichier de style ; ce contrôle doit rester visible et son texte doit correspondre à cette ligne. [TO CONFIRM: la chaîne d'attribution exacte dans le JSON de style qu'utilise 1号 ; si elle diffère, c'est le JSON de style qui l'emporte. NEEDS REVIEW.]
- Crédit dans le pied de page ou la page À propos pour les données des villes : Données des villes provenant de GeoNames, sous licence CC BY 4.0.
  (Lier le nom GeoNames à geonames.org et « CC BY 4.0 » à la page de la licence ; les cibles des liens relèvent du code, pas du texte.)

### 28.2 Mentions pour la page de confidentialité (à intégrer à la section 15 lors de la mise en ligne de la carte)

Toutes les lignes ci-dessous sont **needs review** (à faire revoir par un avocat). Elles décrivent le plan, pas du code en ligne. Les deux premières sont les lignes exactes proposées dans le plan ; les autres ont été rédigées à partir des sections 2 et 11 du plan.

**Dans « Ce que nous recueillons », remplacer « secteur de récupération » dans la puce Annonces par :** la ville que vous choisissez pour la récupération (choisie dans une liste publique de villes).
(Texte actuel de la section 15 : « Annonces : titres, descriptions, catégories, état, secteur de récupération, prix que vous fixez... ». La puce du profil « ville ou secteur » ne change pas : c'est un champ de profil en texte libre, qui n'alimente pas la carte.)

**Nouvelle sous-section « Localisation et cartes » (NEEDS REVIEW)**

Ce que nous stockons au sujet de la localisation
- Chaque annonce est liée à une ville provenant d'une liste publique de villes. Nous ne stockons pas d'adresses postales, de positions GPS ni la localisation de votre appareil.
- Nous ne demandons jamais votre position à votre navigateur.
- Les seules coordonnées géographiques présentes dans notre base de données sont les points centraux des villes de cette liste. Aucune information sur l'endroit où se trouve un visiteur.
- La carte montre un cercle par ville avec un nombre d'objets. Elle ne montre jamais de repère pour un objet ou une personne en particulier.

Cartes
- Lorsque vous ouvrez l'onglet Carte, votre navigateur charge des tuiles de carte depuis OpenFreeMap. Ce service peut voir votre adresse IP, votre type de navigateur, la page d'où vous venez et la partie de la carte que vous regardez. Nous ne lui envoyons pas les données de votre compte ni de vos annonces. Consultez ses conditions sur openfreemap.org.
- Les tuiles de carte ne se chargent que lorsque vous ouvrez l'onglet Carte, pas au chargement de la page. [Vérifié par 1号 le 2026-11-01 : sur la vue Liste de la page d'accueil, aucun serveur de carte n'est contacté au chargement de la page ; les tuiles de carte ne sont demandées qu'après l'ouverture de Carte.]
- OpenFreeMap utilise un réseau de diffusion de contenu (Cloudflare) pour servir les tuiles ; votre requête peut donc passer par celui-ci. [TO CONFIRM: le rôle de Cloudflare et le lieu de traitement des requêtes ; la conservation des adresses IP par OpenFreeMap ou Cloudflare ne nous est pas connue. NEEDS REVIEW.]
- Si vous n'ouvrez pas l'onglet Carte, aucune requête de carte n'est effectuée. L'onglet Liste montre les mêmes objets sous forme de texte.
- Service de carte : le service est exploité par un tiers, sans garantie de service. S'il n'est pas disponible, la carte ne se chargera pas et vous pourrez utiliser la liste à la place.

Cookies et carte
- [TO CONFIRM: si le serveur de carte définit un cookie. Nous n'en connaissons aucun. Cela doit être vérifié avec le panneau réseau et consigné dans « Mesure d'audience et cookies » avant le lancement. NEEDS REVIEW.]

Crédits
- Les données des villes proviennent de GeoNames et sont sous licence CC BY 4.0. Les données cartographiques proviennent d'OpenMapTiles et des contributeurs d'OpenStreetMap, et sont servies par OpenFreeMap.

Pour toute question sur les cartes ou sur vos données de localisation : [contact email]. [NEEDS REVIEW]

**Modifications des lignes existantes de la page de confidentialité lors de la mise en ligne de la carte (NEEDS REVIEW)**
- Dans « Partage » (le paragraphe qui nomme Resend et les fournisseurs d'hébergement), ajouter OpenFreeMap comme destinataire des adresses IP des visiteurs lorsque l'onglet Carte est ouvert. Ne pas l'ajouter à la liste des sous-traitants qui reçoivent des données de compte : il n'en reçoit aucune.
- La phrase « Il ne s'agit pas d'un cookie, et ces données ne nous sont pas envoyées » (stockage local) ne change pas. Si la carte ou la vue liste mémorise le dernier onglet dans le stockage local, l'ajouter à cette phrase ; cela ne figure pas dans le plan, donc aucun texte n'est rédigé ici.
- Les conditions d'utilisation (section 8) n'ont pas besoin de changer pour la carte ; ne pas y ajouter de promesse concernant la carte.

### 28.3 Note pour 7号 (traducteur)

Garder exactement tel quel (ne pas traduire, translittérer ni adapter) :
- Noms de services et de données : OpenFreeMap, OpenMapTiles, OpenStreetMap, GeoNames, Cloudflare, CC BY 4.0, openfreemap.org, geonames.org.
- Les signes © et la ligne « OpenFreeMap, © OpenMapTiles, © OpenStreetMap contributors » dans son ensemble : c'est un crédit de licence. Seul le mot « contributors » peut être traduit si l'usage juridique local l'exige ; en cas de doute, garder toute la ligne en anglais et ne rien ajouter. [NEEDS REVIEW]
- Variables : {area}, {count}, {city}, {region}, {country}, ainsi que l'élément littéral [contact email]. Les noms de villes, de régions et de pays dans {city}, {region}, {area} proviennent des données ; ils ne figurent donc pas dans les dictionnaires.

À traduire normalement : les libellés des onglets (Liste, Carte), tous les autres textes de la section 28.1 et les mentions de confidentialité de la section 28.2 (les lignes de confidentialité doivent aussi être relues par un avocat dans chaque langue). Pluriels : « {area} : {count} objet / objets » a besoin des formes plurielles de chaque langue, comme à la section 23.
Le nombre de marqueurs changera quand cette section sera reportée : les documents de textes gagnent les marqueurs [TO CONFIRM] et [NEEDS REVIEW] écrits ci-dessus. Les reporter tels quels ; m'indiquer les nouveaux nombres.

## 29. Textes trouvés dans le code et pas encore présents dans ce fichier (révision en attente)

Liste établie à partir de la liste de clés du développeur (80 nouvelles clés ; 73 n'étaient pas dans ce fichier, 7 y étaient déjà). Les textes sont repris exactement comme dans le code, pour que les dictionnaires et ce fichier concordent. Ils ne sont PAS encore passés par la révision des textes : les notes ci-dessous sont ma première lecture, et tout ce que je signale reste dans le code jusqu'à ce que j'en décide autrement. Quand un texte reprend une règle du SQL, le fichier concerné est indiqué. Aucune formulation juridique n'est inventée ici.

### 29.1 Textes par domaine

**Prêts et demandes (côté emprunteur)**
- Tu as déjà demandé à emprunter cet objet.
- Cette personne a déjà demandé l'objet. Réponds plutôt à sa demande.
- Quelqu'un est déjà dans la file pour cet objet. Rejoins plutôt la file.
- Tu es déjà dans la file pour cet objet.
- Cet objet n'est pas disponible pour le moment.
- Ce n'est pas encore disponible. Réessaie plus tard.
- Impossible d'envoyer ta demande. Réessaie.
- Tu as 10 demandes en cours. Attends quelques réponses avant d'en faire d'autres.  (supabase/13 : 10 demandes en cours)
- Tu as demandé cet objet trop souvent. Réessaie dans quelques jours.  (supabase/13 : 3 demandes par objet en 7 jours)
- Demandé le {date}
- Proposé
- Proposé le {date}

**Prêts et demandes (côté prêteur ; depuis le 2026-10-31, la carte de demande se trouve dans la conversation du prêt, voir la section 30.5)**
- {name} veut emprunter « {item} ».
- Approuver
- Refuser
- Refuser cette demande ?
- {name} verra que tu as dit non.
- Demande refusée.
- Demande approuvée. Tu peux maintenant écrire à {name} au sujet de la remise.
- Ci-dessus, mets-toi d'accord sur une date de retour et, dans les messages ci-dessous, sur un moment et un lieu pour la remise. Marque l'objet comme remis une fois que la personne l'a reçu.  (depuis le 2026-10-31 ; la ligne précédente, « Agree a handoff time and place in Messages... », a été supprimée)
- Marquer comme remis
- Marquer comme remis ?
- Fais-le une fois que {name} a l'objet. À son retour, vérifie-le dans « Prêtés en ce moment ».
- Marqué comme remis.
- Annuler le prêt
- Annuler ce prêt ?
- {name} verra que le prêt a été annulé, et ton objet est de nouveau libre.
- Prêt annulé.
- Cet objet est retiré ou déjà prêté. Republie l'annonce, ou refuse la demande.
- Tu peux signaler des dommages à partir d'une heure après la remise.  (supabase/13 : damage_too_soon, 1 heure)

**File**
- « {item} » est proposé à {name}, la personne suivante dans la file.
- Si cette personne ne répond pas, tu peux passer à la personne suivante et lui proposer l'objet.
- Passer cette proposition ?
- {name} perd son tour, et la personne suivante dans la file reçoit la proposition.
- Tour passé. La personne suivante dans la file reçoit la proposition.
- Tu peux attendre dans 20 files au maximum à la fois.  (supabase/14 : 20 inscriptions actives dans les files)
- Impossible de mettre à jour ta file. Réessaie.

**Tes annonces**
- Publiée
- Retirée
- Retirer
- Annonce retirée : {title}.
- Les annonces retirées ne sont visibles que par toi. Tu peux les republier à tout moment.
- Republier
- Annonce republiée : {title}.
- Supprimer cette annonce
- Supprimer cette annonce ?
- Cette action supprime « {title} » et ses photos, et toute personne qui attend dans sa file perd sa place. C'est irréversible. Pour mettre l'annonce en pause, retire-la plutôt.
- Annonce supprimée : {title}.
- Impossible de supprimer l'annonce. Réessaie.
- Cet objet a une demande ou un prêt en cours. Réponds d'abord à la demande ou termine le prêt, ou retire plutôt l'annonce.
- Cet objet est prêté en ce moment. Termine d'abord le prêt.
- Voir ton annonce
- Impossible de publier ton annonce. Réessaie.
- Ton annonce est enregistrée, mais pas encore publique.
- Ton annonce est enregistrée, mais pas encore publique : {count} photos n'ont pas pu être envoyées.
- Tu peux avoir jusqu'à 25 annonces actives. Retires-en une d'abord.  (supabase/11 : 25 actives)
- Tu as atteint 60 annonces. Supprimes-en une d'abord.  (supabase/11 : 60 au total)
- Tu as ajouté beaucoup d'annonces au cours de la dernière heure. Réessaie plus tard.  (supabase/11 : 10 par heure)

**Photos**
- Ajoute au moins une photo.  (erreur sous le champ « Photos » ; une annonce doit désormais avoir au moins 1 photo)
- Préparation des photos…
- Envoi de la photo {n} sur {total}…
- Publication…
- Chaque photo peut faire jusqu'à 25 Mo. Choisis-en une plus petite.  (components/listing/photos.ts : limite à l'entrée)
- Nous n'avons pas pu lire une de tes photos. Essaie une photo JPEG, PNG ou WebP.
- Tu as atteint la limite de photos. Supprime une annonce dont tu n'as plus besoin, puis réessaie.  (supabase/12 : 150 photos)

**Messages et signalements**
- Cette conversation a atteint sa limite de messages.  (supabase/13 : 300 par conversation)
- Tu as envoyé beaucoup de messages au cours de la dernière heure. Attends un peu, puis réessaie.  (supabase/13 : 30 par heure)
- Impossible d'envoyer ton signalement. Réessaie.
- Tu l'as déjà signalé. Merci, nous allons y jeter un œil.  (supabase/13 : un seul signalement ouvert par personne et par cible)
- Tu as envoyé beaucoup de signalements aujourd'hui. Réessaie demain.  (supabase/13 : 10 par jour)

**Comptes supprimés (affichés quand l'autre personne a supprimé son compte)**
- (objet supprimé)
- {item} avec un compte supprimé
- Compte supprimé au sujet de « {item} »
- Un compte supprimé veut emprunter « {item} ».
- « {item} » est proposé à un compte supprimé, le suivant dans la file.
- <b>Un compte supprimé</b> a emprunté « {item} ». Vérifie l'objet et dis-le-nous. Cette étape clôt le prêt.
- Demande approuvée.  (confirmation quand le compte de l'autre personne est supprimé : la version sans nom de « Demande approuvée. Tu peux maintenant écrire à {name} au sujet de la remise. »)
- La demande sera marquée comme refusée.  (version sans nom de « {name} verra que tu as dit non. »)
- Fais-le une fois que l'objet a été remis. À son retour, vérifie-le dans « Prêtés en ce moment ».  (version sans nom de « Fais-le une fois que {name} a l'objet... »)
- Le prêt sera annulé, et ton objet est de nouveau libre.  (version sans nom de « {name} verra que le prêt a été annulé... »)
- Ce tour est sauté, et la personne suivante dans la file reçoit la proposition.  (version sans nom de « {name} perd son tour... »)
(Le libellé « Compte supprimé » lui-même figure déjà dans les sections 16 et 17.6. Ces onze textes (six qui nomment le compte supprimé, cinq versions sans nom de lignes côté prêteur dans components/incoming-requests.tsx) reprennent les mêmes mots dans des phrases complètes, l'ordre des mots peut donc être adapté selon la langue. « <b>...</b> » est une balise de mise en forme : la garder dans la traduction autour des mêmes mots.)

**Ensemble du site (formulation alpha)**
- {site} est un projet sans but lucratif, encore en alpha. Voici ce que nous avons changé jusqu'à présent.
- {site} est en alpha, alors tes remarques nous aident vraiment. Dis-nous ce qui ne marche pas, ce qui n'est pas clair ou ce qui manque.
(Le mot qui désigne l'étape dans le code est maintenant « alpha » ; ce fichier dit déjà alpha dans les sections 1, 18, 19 et 20 (la section 20 reste en anglais dans la version française). L'introduction de la section 26 et une ligne du journal des modifications ont été mises à jour en conséquence ; l'ancienne ligne du journal « porte l'étiquette pre-alpha » décrit la version du 2026-10-19 et reste telle quelle, à titre d'historique.)

### 29.2 Première lecture : points à régler (rien n'a été modifié dans le code)
- « Take down » / « Taken down » (en français « Retirer » / « Retirée ») est le mot utilisé pour masquer une annonce. Le garder partout (ne pas le mélanger avec « hide » ou « unlist », en français « masquer » ou « dépublier ») ; l'action « Relist » (« Republier ») est son contraire.
- « Offered » (« Proposé ») n'a pas de complément. Il désigne un état de la file. Vérifier qu'il se lit clairement à côté de « Offered {date} » (« Proposé le {date} »).
- Les messages de limite disent « beaucoup » au lieu de donner des chiffres pour les limites de fréquence (annonces par heure, messages par heure, signalements par jour). Ça convient : les chiffres peuvent changer dans le SQL sans modification des textes. Là où le code affiche un chiffre (10 demandes en cours, 25 annonces actives, 60 annonces, 20 files, 25 Mo), ces chiffres doivent correspondre au SQL. Si une limite change dans le SQL, modifier aussi le texte.
- « Couldn't ... Please try again. » (« Impossible de ... Réessaie. ») est le style d'erreur commun et correspond au reste du site.
- Orthographe : décidé le 2026-10-24 d'écrire « handoff » partout (sans trait d'union) ; « handed off » reste pour le statut. Les trois lignes qui disaient « hand-off » (avertissements de prêt en cours de 17.7, phrase sur la suppression du compte de la section 15) ont été modifiées. (En français, le terme reste « remise » / « remis » ; cette décision ne change rien à la traduction.)

### 29.3 Limites d'usage équitable (DRAFT, needs review) (BROUILLON, à revoir ; pour les conditions d'utilisation ou une FAQ, pas pour content/legal)
Pour que le site reste équitable et pour empêcher les abus, nous limitons ce qu'une même personne peut faire en peu de temps, comme le nombre d'annonces, de demandes, de messages ou de signalements qu'elle peut envoyer. Ces limites peuvent changer, et nous pouvons retirer du contenu ou restreindre un compte qui abuse du site.
(Deuxième option, plus courte, pour une FAQ : Pour que tout reste équitable, chaque personne a des limites sur le nombre d'annonces, de demandes, de messages et de signalements qu'elle peut faire à la fois ou en peu de temps. Si tu en atteins une, attends un moment et réessaie.)
[NEEDS REVIEW: formulation juridique, en particulier « nous pouvons retirer du contenu ou restreindre un compte ». Les limites elles-mêmes se trouvent dans supabase/11, 12, 13 et 14, dont aucun n'a encore été exécuté. Ne pas mettre de chiffres exacts dans les conditions d'utilisation ; ils peuvent changer.]

## 30. Mes prêts, date de retour, modification d'une annonce et carte de demande (série de textes d'interface du 2026-10-31)

Rédigé à partir des 64 nouveaux textes et des 7 textes supprimés listés par 1号 (g-keys.txt ; 1号 a ensuite appliqué mes reformulations, h-keys.txt, le 2026-10-31, et cette section montre maintenant la formulation définitive du code) et à partir de la lecture du code (en lecture seule : app/[locale]/lending/, app/[locale]/item/[id]/edit/, components/incoming-requests.tsx, components/request-form.tsx, components/list-form.tsx, components/borrowing/shared.ts, components/listing/shared.ts, components/messages/thread-view.tsx). Chaque texte ci-dessous est repris du code. Plus rien ici n'attend de modification. Argent : rien ici ne perçoit ni ne conserve de paiement, et aucune ligne ne promet que quelqu'un répondra, remettra un objet ou le rendra à temps.

### 30.1 Page Mes prêts (/lending, réservée aux personnes connectées)

L'onglet « Proposer » (« List ») s'appelle maintenant « Mes prêts » (« Lending »). C'est l'onglet du prêteur : ce qui est à remettre, ce qui est prêté en ce moment et les annonces de la personne.

**Titre de la page, titre de l'onglet du navigateur, lien de l'en-tête, onglet de la barre inférieure :** Mes prêts
**Sous-titre :** Ce que tu as prêté et tes annonces.
**Bouton (ouvre le formulaire d'annonce, 30.2) :** Propose ton matériel
**Titre, demande approuvée en attente de la remise :** À remettre
**Titre, objet remis :** Prêtés en ce moment
**Ligne courte quand rien n'est prêté (affichée sous « Prêtés en ce moment » quand quelque chose est à remettre) :** Aucun de tes objets n'est prêté en ce moment.
**État vide (rien à remettre et rien de prêté) :** Aucun de tes objets n'est prêté en ce moment. Pour prêter quelque chose, appuie sur « Propose ton matériel ».
(Sous ces sections, la page affiche « tes annonces » à partir du bloc existant Mes annonces ; ses textes se trouvent à la section 29.1, « Tes annonces ».)

**Carte d'un prêt à remettre**
- Titre de la carte avec un nom : {item}, pour {name}
- Titre de la carte, compte de l'emprunteur supprimé : {item}, pour un compte supprimé
- Ligne de retour : une des trois lignes de 30.4 (Date de retour pas encore convenue / Date de retour proposée : {date} (pas encore convenue) / Date de retour convenue : {date})
- Indication : Mets-toi d'accord sur la date de retour et la remise dans Messages, puis marque l'objet comme remis au même endroit.
- Bouton (mène à la conversation du prêt, 30.5) : Ouvrir la demande
(Dans « {item}, pour {name} », {name} est un lien vers le profil de l'emprunteur. La date est affichée avec l'abréviation du fuseau horaire, p. ex. « 7 nov. 2026, 17:00 EST ».)

**Entrée de la page « Moi » (téléphones) et lien du profil**
- Titre : Mes prêts
- Sous-titre : Tes annonces et ce que tu as prêté

### 30.2 Page du formulaire d'annonce (/lending/new)

Le formulaire et les textes de sa page ne changent pas (section 4 : titre « Propose ton matériel », l'intro, la phrase rassurante, les textes d'aide des champs). Seule l'adresse a changé, de /list à /lending/new ; /list redirige. Sur téléphone, la barre de retour ramène à Mes prêts.

### 30.3 Modifier une annonce (/item/{id}/edit, réservé au propriétaire)

Le propriétaire d'une annonce voit « Modifier l'annonce » sur la page de l'objet à la place du bouton de demande. Ce lien ouvre le même formulaire qu'en 30.2, déjà rempli.

**Lien sur la page de l'objet et titre de la page (h1, onglet du navigateur, barre de retour) :** Modifier l'annonce
**Bouton sur chaque carte de Mes annonces (page Mes prêts) :** Modifier
**Bloc des photos, libellé de la liste pour lecteur d'écran :** Photos de cette annonce
**Bouton pour enlever une photo conservée (icône seule ; libellé pour lecteur d'écran) :** Enlever la photo {n}
**Ligne sous les photos conservées (pluriel : one / many / other) :**
- one : {count} photo conservée. Les nouvelles photos s'ajoutent à la suite.
- many : {count} de photos conservées. Les nouvelles photos s'ajoutent à la suite.
- other : {count} photos conservées. Les nouvelles photos s'ajoutent à la suite.
**Quand toutes les photos conservées ont été enlevées :** Aucune photo conservée. Ajoutes-en au moins une ci-dessous.
**Libellé du champ de visibilité et nom du groupe de boutons radio :** Visibilité
(Les options sont les libellés existants « Publiée » et « Retirée », avec le texte d'aide existant « Les annonces retirées ne sont visibles que par toi. Tu peux les republier à tout moment. »)
**Quand l'objet est prêté (remplace les options) :** Cet objet est prêté en ce moment, tu ne peux donc pas le retirer avant la fin du prêt. Tu peux quand même modifier les autres détails.
(Modifié le 2026-10-31 : l'ancienne formulation « ...it stays on loan until the loan is finished » disait deux fois la même chose et n'indiquait pas ce que la personne ne peut pas faire.)
**Après l'enregistrement :** Modifications enregistrées.
**Lien après l'enregistrement :** Retour à tes annonces
**Republication refusée, l'annonce n'a pas de photos (affiché sur la carte de l'annonce dans Mes annonces, et renvoyé par l'action Republier) :** Cette annonce n'a pas de photos, elle ne peut donc pas être republiée. Modifie-la d'abord pour ajouter une photo.
(Remplace « This listing has no photos, so it can't be relisted. Delete it and list it again with photos. », qui n'est plus vrai puisqu'une annonce peut maintenant être modifiée.)
(Les textes existants pour l'enregistrement restent : Enregistrer les modifications / Enregistrement… / Impossible d'enregistrer tes modifications. Réessaie.)

### 30.4 Date de retour (chaque prêt en a une ; les deux personnes se mettent d'accord dessus)

Fonctionnement (décision de l'utilisateur du 2026-10-31, remplace la première version de cette section) :
- L'emprunteur ne choisit pas de date quand il fait sa demande. Le prêteur propose une date de retour en approuvant la demande.
- L'emprunteur l'accepte ou en suggère une autre. Ensuite, chacune des deux personnes peut proposer une nouvelle date dans la conversation du prêt, et l'autre personne l'accepte ou en suggère une autre.
- Une fois convenue, la date convenue reste valable tant que l'autre personne n'a pas accepté une nouvelle proposition. Une nouvelle proposition ne la supprime jamais ; elle est affichée à part, et il y a au plus une proposition en attente à la fois (décision de l'utilisateur F3, supabase/18-return-time-stands.sql ; formulation en 30.4f, dans le code depuis le 2026-11-01).
- « Marquer comme remis » ne fonctionne qu'une fois que les deux personnes se sont mises d'accord sur une date de retour et que cette date est encore à venir. Une proposition en attente ne le bloque pas. Après la remise, prolonger le prêt revient simplement à faire une nouvelle proposition.
- La date se situe au maximum 30 jours à partir de maintenant. Elle est affichée dans le fuseau horaire de la personne qui la consulte.
- La page de l'objet indique à tout le monde, sans aucun nom, quand le retour de l'objet est prévu (30.4d).
- C'est un arrangement entre les deux personnes : le site ne l'impose pas, n'envoie pas de rappels à son sujet et ne facture rien en cas de retard (supabase/16-loan-return-date.sql : « Display only: there is NO overdue enforcement, reminder or penalty »). [NEEDS REVIEW: (1) confirmer avec l'avocat que les conditions d'utilisation (section 8) n'ont pas besoin d'une phrase indiquant que la date de retour est un arrangement entre les personnes. (2) La page de l'objet affiche la date de retour prévue à n'importe qui, y compris aux visiteurs qui n'ont pas ouvert de session (supabase/16 : item_return_time est accordé à anon). La section 15, « Ce que les autres utilisateurs peuvent voir », le dit maintenant (ajouté le 2026-10-31 sur décision de l'utilisateur, comme brouillon en attente de la relecture de l'avocat) ; les conditions d'utilisation (section 8) n'ont pas changé.]

**30.4a Boîte de dialogue d'approbation (prêteur)**
- Titre : Approuver cette demande ?
- Texte : Propose une date de retour. L'emprunteur peut l'accepter ou en suggérer une autre dans les messages.
- Libellé du champ : Date limite de retour
- Bouton de date, rien de choisi : Choisir une date  (pas de libellé distinct pour lecteur d'écran ; le texte visible sert de nom)
- Bouton de date, libellé pour lecteur d'écran, date choisie : Date de retour : {date}  ({date} est écrit de la même façon que la date visible sur le bouton)
- Calendrier, boutons précédent / suivant : Mois précédent / Mois suivant
- Liste des heures, texte indicatif et libellé pour lecteur d'écran : Heure
- Liste des minutes, texte indicatif : Min
- Liste des minutes, libellé pour lecteur d'écran : Minutes
- Indication sous le champ : 30 jours maximum à partir d'aujourd'hui. Les heures sont indiquées dans ton fuseau horaire ({zone}).
- Indication avant que la page soit chargée dans le navigateur : 30 jours maximum à partir d'aujourd'hui.
- Boutons : Approuver / Retour
- Après l'approbation : Demande approuvée. Tu peux maintenant écrire à {name} au sujet de la remise.  (version sans nom : Demande approuvée.)
(Règle du fuseau horaire : {zone} et le fuseau affiché après chaque date sont toujours l'abréviation courte, p. ex. EST. Si la langue de la page n'a qu'un décalage pour ce fuseau (p. ex. GMT-5, GMT+1), l'abréviation anglaise courante est utilisée quand elle existe, sinon le décalage. Source : timeZoneLabel dans components/request-form.tsx.)

**30.4b Bloc de la date de retour sur la carte de demande (les deux personnes, dans la conversation du prêt)**
La première ligne du bloc indique où en est la date :
- Rien de proposé : Date de retour pas encore convenue
- Proposée par la personne qui consulte : Date proposée par toi : {date}
- Proposée par l'autre personne : Date proposée par {name} : {date}  (le nom n'est pas un lien ici)
- Proposée par une personne dont le compte est supprimé : Date proposée par un compte supprimé : {date}
- Les deux sont d'accord : Date de retour convenue : {date}
Une note en dessous, selon la situation :
- Rien de proposé : Propose une date de retour. L'autre personne peut l'accepter ou en suggérer une autre.
- Proposée par la personne qui consulte, en attente : {name} n'a pas encore répondu.  (affiché seulement quand le compte de l'autre personne existe encore)
- Proposée par l'autre personne : En attente de ta réponse
- La date proposée est passée : Cette date proposée est passée. Suggère une autre date.
- Convenue, date passée, vue de l'emprunteur : La date de retour convenue est passée. Mets-toi d'accord sur une nouvelle date avant la remise.  (le prêteur voit la même phrase comme erreur à côté de « Marquer comme remis », 30.4c)
- Convenue, date passée, objet remis : La date de retour est passée.
Boutons :
- Accepter cette date  (seulement pour la personne qui n'a pas proposé la date)
- Proposer une date de retour  (rien de proposé pour l'instant)
- Modifier ta proposition  (la personne qui consulte a proposé la date et elle n'est pas encore convenue)
- Suggérer une autre date  (tous les autres cas)
Champ de proposition :
- Libellé du champ : Nouvelle date de retour
- Note, quand une date convenue existe : La date convenue reste valable tant que l'autre personne n'a pas accepté la nouvelle.
- Boutons : Envoyer la proposition / Retour
- Confirmations : Proposition envoyée. / Date de retour convenue.

**30.4c Marquer comme remis (prêteur)**
- La boîte de dialogue affiche : Date de retour convenue : {date}
- Si aucune date n'est encore convenue, l'erreur est : Tu pourras marquer l'objet comme remis une fois que vous serez d'accord sur une date de retour.
- Si la date convenue est passée : La date de retour convenue est passée. Mets-toi d'accord sur une nouvelle date avant la remise.

**30.4d Formes sur une ligne dans les listes et sur la page de l'objet**
Les trois mêmes lignes qu'en 30.4b, utilisées dans la liste Messages, la carte À remettre, Prêtés en ce moment et la page de l'objet :
- Date de retour pas encore convenue
- Date de retour proposée : {date} (pas encore convenue)
- Date de retour convenue : {date}
Sur la page de l'objet, affiché à tout le monde et sans aucun nom (le compte à rebours est calculé dans le navigateur du visiteur et mis en forme par le code dans la langue de la page, p. ex. « dans 3 jours », « dans 5 heures » ; ne pas le traduire séparément) :
- Convenue et encore à venir : Retour prévu le {date} ({countdown})
- Même cas, avant que l'heure du navigateur soit connue : Retour prévu le {date}
- Convenue, date passée : La date de retour est passée.
- Seulement proposée : Date de retour proposée : {date} (pas encore convenue)
- Rien de proposé : Date de retour pas encore convenue

**30.4e Erreurs (sous le champ ou dans la carte)**
- Rien de choisi : Choisis une date et une heure de retour.
- Dans le passé : Choisis une date et une heure de retour à venir.
- À plus de 30 jours : La date de retour doit se situer dans les 30 prochains jours.
- Prêt déjà terminé : La date de retour ne peut plus être modifiée une fois le prêt terminé.
- Prêt d'autres personnes : Seuls le prêteur et l'emprunteur peuvent modifier la date de retour.
- Tu as proposé la date toi-même, tu ne peux donc pas l'accepter : C'est toi qui as proposé cette date. C'est à l'autre personne de l'accepter.
- L'autre personne l'a modifiée pendant que tu regardais : La date de retour a été modifiée entre-temps. Vérifie la nouvelle date.
- Un emprunteur fixe une date en faisant sa demande (impossible depuis les écrans ; message de sécurité) : Le prêteur propose la date de retour en approuvant la demande.

**30.4f La date convenue reste valable (F3, dans le code depuis le 2026-11-01)**

Contrat : supabase/18-return-time-stands.sql (3号). La carte affiche jusqu'à deux lignes : la date convenue (s'il y en a une) et, en dessous, la proposition en attente (s'il y en a une). Avant le premier accord, il n'y a que la proposition. Les lignes qui ne figurent pas ici ne changent pas.

États de la carte (première ligne / deuxième ligne / note / boutons) :
- Convenue, rien en attente : Date de retour convenue : {date} / (aucune) / (aucune) / Suggérer une autre date
- Convenue, proposition de la personne qui consulte en attente : Date de retour convenue : {date} / Nouvelle date proposée par toi : {date} / {name} n'a pas encore répondu. / Modifier ta proposition
- Convenue, proposition de l'autre personne en attente : Date de retour convenue : {date} / Nouvelle date proposée par {name} : {date} / En attente de ta réponse / Accepter la nouvelle date, Suggérer une autre date
- Convenue, proposition en attente venant d'un compte supprimé : Date de retour convenue : {date} / Nouvelle date proposée par un compte supprimé : {date} / En attente de ta réponse / Accepter la nouvelle date, Suggérer une autre date
- Pas convenue, proposition de la personne qui consulte : Date proposée par toi : {date} / (aucune) / {name} n'a pas encore répondu. / Modifier ta proposition
- Pas convenue, proposition de l'autre personne : Date proposée par {name} : {date} / (aucune) / En attente de ta réponse / Accepter cette date, Suggérer une autre date
- Pas convenue, proposition venant d'un compte supprimé : Date proposée par un compte supprimé : {date} / (aucune) / En attente de ta réponse / Accepter cette date, Suggérer une autre date
- Rien de convenu et rien de proposé (seulement les prêts plus anciens) : Date de retour pas encore convenue / Propose une date de retour. L'autre personne peut l'accepter ou en suggérer une autre. / Proposer une date de retour
(« {name} n'a pas encore répondu. » n'est pas affiché quand le compte de l'autre personne est supprimé, comme avant. Une date en attente qui est passée affiche la note existante « Cette date proposée est passée. Suggère une autre date. » et aucun bouton Accepter ; la date convenue au-dessus reste valable.)

Nouveaux textes :
- Nouvelle date proposée par toi : {date}
- Nouvelle date proposée par {name} : {date}  (le nom n'est pas un lien, comme dans « Date proposée par {name} : {date} »)
- Nouvelle date proposée par un compte supprimé : {date}
- Accepter la nouvelle date  (bouton quand une date convenue existe ; « Accepter cette date » reste pour le premier accord)

Textes modifiés (ancien -> nouveau ; les anciens n'existent plus dans le code ni dans les dictionnaires) :
- Sous le champ de proposition quand une date convenue existe : « This replaces the agreed time until the other person accepts the new one. » -> « La date convenue reste valable tant que l'autre personne n'a pas accepté la nouvelle. »
- Date convenue passée avant la remise (note de l'emprunteur, et erreur du prêteur à côté de « Marquer comme remis », 30.4c) : « The agreed return time has passed. Propose a new one before the handoff. » -> « La date de retour convenue est passée. Mets-toi d'accord sur une nouvelle date avant la remise. »  (une proposition seule ne débloque plus la remise ; elle doit être acceptée)

Inchangés et toujours corrects : la ligne de la boîte de dialogue de remise « Date de retour convenue : {date} » et son erreur « Tu pourras marquer l'objet comme remis une fois que vous serez d'accord sur une date de retour. » ; les lignes des listes en 30.4d (les listes affichent la date convenue quand il y en a une, sinon la proposition ; la liste Messages ajoute « En attente de ta réponse » quand une proposition de l'autre personne est en attente) ; la page de l'objet (la date convenue ou, avant l'accord, la proposition, jamais une proposition plus récente en attente) ; « La date de retour est passée. » après la remise ; la boîte de dialogue d'approbation ; les erreurs de 30.4e.

### 30.5 Carte de demande dans la conversation du prêt

La carte de demande du prêteur est passée de la page du profil à la conversation du prêt, au-dessus des messages (/messages/{loanId}). Les demandes en attente apparaissent aussi dans la liste Messages (30.6). La messagerie ne s'ouvre qu'après l'approbation du prêteur.

**Titre de la carte, vue du prêteur**
- En attente ou approuvée : {name} veut emprunter « {item} ».  (existant)
- Objet remis : {name} a « {item} » en ce moment.
- Tout autre cas (demande refusée ou annulée, objet rendu) : {name} a demandé à emprunter « {item} ».
**Titre de la carte, vue de l'emprunteur**
- Objet remis : Tu empruntes « {item} » à {name}.
- Tout autre cas : Tu as demandé à emprunter « {item} » à {name}.
**Les mêmes lignes quand l'autre personne a supprimé son compte**
- Un compte supprimé veut emprunter « {item} ».  (existant, section 29.1)
- Un compte supprimé a « {item} » en ce moment.
- Un compte supprimé a demandé à emprunter « {item} ».
- Tu empruntes « {item} » à un compte supprimé.
- Tu as demandé à emprunter « {item} » à un compte supprimé.
(Dans les lignes avec {name}, le nom est un lien vers le profil de la personne.)

**Indication sur la carte**
- Prêteur, demande approuvée : Ci-dessus, mets-toi d'accord sur une date de retour et, dans les messages ci-dessous, sur un moment et un lieu pour la remise. Marque l'objet comme remis une fois que la personne l'a reçu.
- Prêteur, objet remis : À son retour, vérifie-le dans Mes prêts, sous « <link>Prêtés en ce moment</link> ».
  (« <link>...</link> » est un lien vers la page Mes prêts : garder la balise autour des mots « Prêtés en ce moment ».)
- Emprunteur, demande approuvée : Ci-dessus, mets-toi d'accord sur une date de retour et, dans les messages ci-dessous, sur un moment et un lieu pour la remise.
**Sur la page de l'objet, la boîte de demande de l'emprunteur, après l'approbation du prêteur :** Le prêteur a approuvé ta demande et proposé une date de retour. Dans Messages, accepte-la ou suggères-en une autre, et mets-toi d'accord sur un moment et un lieu pour la remise.
**Une fois la date de retour convenue et encore à venir (d'après le test dans le navigateur fait par 1号 le 2026-10-31, dans le code depuis le 2026-11-01 ; les indications ci-dessus restent pour les cas où aucune date n'est encore convenue ou où la date convenue est passée) :**
- Prêteur, demande approuvée : Dans les messages ci-dessous, mets-toi d'accord sur un moment et un lieu pour la remise. Marque l'objet comme remis une fois que la personne l'a reçu.
- Emprunteur, demande approuvée : Dans les messages ci-dessous, mets-toi d'accord sur un moment et un lieu pour la remise.
- Page de l'objet, la boîte de demande de l'emprunteur : Ta demande est approuvée et la date de retour est convenue. Dans Messages, mets-toi d'accord sur un moment et un lieu pour la remise.
(Aucun texte existant ne convient : l'ancien « Agree a handoff time and place in Messages... » a été supprimé et ne figure dans aucun dictionnaire.)
**Note sous la conversation tant que la demande est en attente, vue du prêteur :** La messagerie s'ouvre dès que tu approuves la demande.
**Note sous la conversation tant que la demande est en attente, vue de l'emprunteur :** La messagerie s'ouvre dès que le prêteur approuve la demande.
**Titre de la section des propositions de file pour tes objets :** Propositions de file pour tes objets
**État vide des propositions de file :** Aucune proposition en attente pour le moment.
(Supprimés le 2026-10-31 : « Requests for your items » et « No requests right now. », car les demandes n'ont plus leur propre liste. Les textes de file existants restent : Proposé / Proposé le {date} / « {item} » est proposé à {name}, la personne suivante dans la file. / Passer.)

### 30.6 Liste Messages et profil

**Liste Messages : état vide :** Pas encore de conversations. Les demandes que tu envoies ou reçois s'affichent ici.
**Liste Messages : statut sous une conversation dont la demande est encore sans réponse**
- Tu es le prêteur : En attente de ta réponse
- Tu es l'emprunteur : En attente de la réponse du prêteur
**Liste Messages : prêt en cours :** la ligne de date de retour de 30.4d ; quand l'autre personne a proposé une date, une deuxième ligne indique : En attente de ta réponse
**Profil : bloc de lien vers Messages (affiché seulement quand quelque chose est en attente ; pluriel : one / many / other)**
- one : {count} demande en attente de ta réponse
- many : {count} de demandes en attente de ta réponse
- other : {count} demandes en attente de ta réponse
- one : {count} proposition de file encore sans réponse
- many : {count} de propositions de file encore sans réponse
- other : {count} propositions de file encore sans réponse
(La page du profil ne liste plus les demandes ; les deux lignes forment un seul lien vers Messages.)

### 30.7 Propositions de formulation (toutes appliquées)

1号 a appliqué le 2026-10-31 les six propositions de ma première lecture (contenu de h-keys.txt) ; les sections 30.1 à 30.6 montrent la formulation définitive du code :
1. Erreur quand la date de retour manque -> « Choisis une date et une heure de retour. »
2. Texte de verrouillage quand l'objet est prêté -> « Cet objet est prêté en ce moment, tu ne peux donc pas le retirer avant la fin du prêt. Tu peux quand même modifier les autres détails. »
3. « La date de retour ne peut plus être modifiée une fois le prêt terminé. »
4. Bouton de date : pas de libellé distinct quand il est vide ; le libellé de la date choisie reprend le texte du bouton (WCAG 2.5.3).
5. Le bouton de Mes prêts est « Propose ton matériel » (et l'état vide dit : appuie sur « Propose ton matériel »).
6. Le fuseau horaire est toujours affiché sous forme d'abréviation courte (EST), voir la règle en 30.4.

Deuxième lecture (refonte de la date de retour, 2026-10-31) : les 31 nouveaux textes ont été relus et conviennent tous tels quels (simples, sans emoji, sans promesse de remise, de paiement ou de retour à temps, « handoff » écrit en un seul mot, aucun nom sur la page publique de l'objet). 1号 a appliqué les trois reformulations le 2026-10-31 (la formulation définitive se trouve en 30.5) :
1. Boîte de l'emprunteur sur la page de l'objet, demande approuvée -> « Le prêteur a approuvé ta demande et proposé une date de retour. Dans Messages, accepte-la ou suggères-en une autre, et mets-toi d'accord sur un moment et un lieu pour la remise. »
2. Indication du prêteur sur la carte, demande approuvée -> « Ci-dessus, mets-toi d'accord sur une date de retour et, dans les messages ci-dessous, sur un moment et un lieu pour la remise. Marque l'objet comme remis une fois que la personne l'a reçu. »
3. Indication de l'emprunteur sur la carte, demande approuvée -> « Ci-dessus, mets-toi d'accord sur une date de retour et, dans les messages ci-dessous, sur un moment et un lieu pour la remise. »

### 30.8 Note pour 7号 (traducteur)

À traduire normalement : tout ce qui précède. Tout est définitif. Anciennes formulations qui n'existent plus et ne doivent pas être traduites : « List an item », « Choose a return date », « Please choose the date and time you'll return it by. », « Return by {date} », « No return time set yet. », « Set return time », « Change return time », « Save return time », « Return time changed. », « Only the lender can change the return time. », « This return time has passed. Set a new one. » et « Agree the handoff in Messages, then mark it as handed off there. ».
- Pluriels (formes one / other en anglais) : « {count} photo(s) kept ... » (30.3), « {count} request(s) waiting for your answer », « {count} queue offer(s) not answered yet » (30.6). Utiliser les formes plurielles de chaque langue, comme à la section 23 (en français : one / many / other).
- « <link>Out on loan</link> » (30.5) : garder les balises autour des mots qui nomment le titre « Prêtés en ce moment ». Dans chaque langue, les mots entre les balises doivent correspondre à la traduction du titre « Out on loan » et du nom de page « Lending » (en français : « Prêtés en ce moment » et « Mes prêts »).
- « Min » (30.4) est l'abréviation de « Minutes » et doit rester courte ; « Heure » est le libellé d'une liste d'heures.
- Ces deux textes sont des fragments de phrase construits à partir de trois éléments ; l'ordre des mots peut changer selon la langue : {item}, pour {name} (30.1) ; Un compte supprimé a « {item} » en ce moment. (30.5)
- « À remettre » (« Ready to hand over ») est un titre qui désigne l'action (remettre), pas le nom « remise » (« handoff »). Garder « remise » pour le nom partout ailleurs.
- Les dates des lignes de date de retour (« Date de retour convenue : {date} » et les autres) sont mises en forme par le code ; ne pas traduire la date. « ({countdown}) » dans « Retour prévu le {date} ({countdown}) » est une durée relative (p. ex. « dans 3 jours ») produite par le code dans la langue de la page : garder les parenthèses et la variable.
- « Date limite de retour » (« Return by ») est toujours utilisé, mais seulement comme libellé du champ dans la boîte de dialogue d'approbation.
- « En attente de ta réponse » (« Waiting for your answer ») sert à deux endroits (une demande qui attend la réponse du prêteur, et une date proposée qui attend ta réponse) : une seule traduction pour les deux convient.

## 31. Page d'accueil : recherche, filtres rapides et rangées d'objets (changement de navigation du 2026-10-31)

Décision de l'utilisateur du 2026-10-31 : la page d'accueil (téléphones et ordinateur) est organisée comme l'accueil d'une application d'achat en ligne, dans notre propre style. De haut en bas : un champ de recherche, une rangée de pastilles, des rangées d'objets, puis les sections existantes. Les textes marqués « existant » se trouvent déjà dans le code et les dictionnaires ; les réutiliser tels quels. Formulation définitive de 1号, 2026-11-01. Mise à jour 2026-11-01 : Parcourir a été fusionné dans la page d'accueil ; les résultats de la recherche et des pastilles remplacent les rangées d'objets sur place, et /browse redirige vers /. Nouvelles clés de cette section et de la section 32 : « Quick filters », « Just listed », « {count} free item(s) », « {count} item(s) ready to borrow » et la description de la page Langue.

### 31.1 Barre supérieure (téléphones)

**Bouton de la file (rond, icône seule, en haut à droite de la barre supérieure de l'accueil)**
- Libellé pour lecteur d'écran : Ma file  (existant : lien de l'en-tête et titre de la page de la file)
- Icône : Lucide ListOrdered, comme dans le lien de l'en-tête sur ordinateur, décorative (aria-hidden). Pas de badge de nombre.

### 31.2 Champ de recherche

Toute la largeur, en haut de la page. Les résultats s'affichent sur place, sur la page d'accueil.
- Libellé (lecteurs d'écran) : Rechercher du matériel  (existant)
- Texte indicatif : Cherche des tentes, appareils photo, jeux…  (existant)
- Bouton d'envoi (icône seule ; libellé pour lecteur d'écran) : Rechercher  (existant)
(Un vrai champ de recherche qui envoie vers /?q=..., tel que construit par 1号. Une nouvelle recherche conserve la catégorie en cours et abandonne la ville et Gratuit / Disponible à l'emprunt. Elle ouvre toujours la vue Liste, car la carte n'est pas filtrée par les mots recherchés (une recherche sur la Carte donnerait l'impression que rien ne se passe). Pareil sur téléphone et sur ordinateur. Mêmes textes que la recherche de l'en-tête sur ordinateur. Le bandeau d'accueil n'a plus son propre champ de recherche.)

### 31.3 Pastilles (une seule rangée, défilement horizontal)

Dans l'ordre : **Tout**, **Gratuit**, **Disponible à l'emprunt**, puis les 8 catégories (Outils à main, Appareils photo, Camping, Jeux, Instruments, Sports, Cuisine, Fêtes et événements, toutes existantes). Chaque pastille affiche sur place les résultats de ce filtre.
- Tout  (existant ; aussi sur téléphone depuis le 2026-11-01, comme sur ordinateur. Sélectionnée quand aucun filtre n'est actif. Avec des mots recherchés, elle les conserve et retire la catégorie.)
Dans la vue d'une ville (une ville choisie sur la carte), aucune pastille n'est marquée comme sélectionnée, car toucher une pastille quitte cette ville. La ville compte comme un filtre, donc Tout n'est pas sélectionnée non plus.
- Gratuit  (existant : le libellé de prix « Gratuit » sur les cartes d'objet et dans le formulaire d'annonce ; même sens, des objets qu'on peut emprunter sans frais)
- Disponible à l'emprunt  (existant : le libellé d'état de l'objet ; choisi le 2026-10-31 plutôt qu'un nouveau « Available now », pour rester cohérent avec la rangée « À emprunter dès maintenant » et n'exiger aucune nouvelle traduction)
- Nom du groupe pour lecteurs d'écran (nav) : Filtres rapides  (nouveau)
Adresses : Gratuit ouvre /?free=1, Disponible à l'emprunt ouvre /?ready=1, une catégorie ouvre /?category={slug}.
**Ligne de décompte au-dessus des résultats (lue à voix haute quand elle change), seulement avec ?free=1 ou ?ready=1 et sans mots recherchés ni catégorie (pluriel : =0 / one / many / other, comme dans le dictionnaire) :**
- =0 : Aucun objet gratuit
- one : {count} objet gratuit
- many : {count} d'objets gratuits
- other : {count} objets gratuits
- =0 : Aucun objet disponible à l'emprunt
- one : {count} objet disponible à l'emprunt
- many : {count} d'objets disponibles à l'emprunt
- other : {count} objets disponibles à l'emprunt
(nouveau ; avec une catégorie ou des mots recherchés, les lignes de décompte existantes s'appliquent, p. ex. « {count} objets dans la catégorie {category} »)

### 31.4 Rangées d'objets

Chaque rangée a un titre, des cartes qui défilent horizontalement et, sauf Tout juste publiés, un lien « Tout voir » (existant). Une rangée sans objet n'est pas affichée ; aucun texte de rangée vide n'est donc nécessaire.
- À emprunter dès maintenant  (existant ; Tout voir ouvre /?ready=1)
- Tout juste publiés  (nouveau : les annonces les plus récentes ; pas de lien Tout voir, retiré le 2026-11-01 par décision de l'utilisateur)
- Une rangée par catégorie qui contient des objets, avec le nom de la catégorie comme titre  (existant ; Tout voir ouvre /?category={slug})
- Près de toi  (nouveau le 2026-11-03, la première rangée quand elle est affichée : jusqu'à 12 des 120 annonces les plus récentes dont le secteur public se trouve dans un rayon de 50 km autour de ta position, les plus proches en premier, avec un badge de distance. Affichée uniquement quand la localisation est autorisée et qu'au moins une annonce est aussi proche, même si elle reprend une rangée plus bas (une exception à la règle de non-répétition, décision du responsable du site D3). Pas de lien Tout voir. Calculée dans le navigateur ; voir section 15, « La localisation de votre appareil ».)
**Catalogue vide (aucun objet, les rangées sont remplacées par un seul encadré) :** Rien ici pour l'instant. Lance-toi : <link>propose le premier objet</link>.  (existant, section 7)

### 31.5 Le reste de la page

Sous les rangées, sans changement : le bandeau d'accueil (section 2), les compteurs (objets proposés / membres / frais de plateforme), Comment ça marche (section 3) et la section sans but lucratif (section 5). Le bandeau d'accueil perd son propre champ de recherche (décidé le 2026-10-31) : le champ de recherche du haut est le seul. Aucun texte ne change.

## 32. Page Langue (deuxième niveau)

Ouverte depuis la ligne « Langue » de la page Moi (section 18.3) ; pour les personnes non connectées, depuis le pied de page ou directement à l'adresse /{locale}/language, qui est publique. L'en-tête sur ordinateur n'a plus de sélecteur de langue ; le pied de page garde son sélecteur tel quel (section 22).

**Titre de la page (h1, onglet du navigateur, barre de retour) :** Langue  (existant)
**Description d'une ligne sous le titre :** Choisis la langue du site. Ton choix est enregistré sur cet appareil.  (nouveau ; confirmé par 1号 : le choix est conservé uniquement dans le cookie pa_locale, pas dans le compte, ce qui correspond à la section 15 : « Un cookie de langue mémorise la langue que vous avez choisie. Il dure 1 an. »)
**La liste :** chaque langue dans sa propre langue (« English », « Français », « 日本語 »…), fournie par le code, non traduite.
**Langue actuelle :** indiquée par l'état sélectionné et une icône de coche (décorative), sans mot ni phrase supplémentaire (décidé le 2026-10-31 : pas de libellé « Current »). Les lecteurs d'écran l'obtiennent par l'état coché du bouton radio, ou par aria-current dans une liste de liens.
**Nom du groupe pour lecteurs d'écran (groupe de boutons radio) :** Langue  (existant)
(Aucun changement à l'avis des pages juridiques : les pages traduites des conditions d'utilisation et de confidentialité gardent leur avis de traduction non officielle, section 21.)

## 33. Mises à jour en direct et suivi de lecture

(Section pas encore traduite : elle attend la série temps réel (realtime batch) et les clés définitives de 1号.)

## 34. Textes de la série de constats (2026-11-01)

Écrits par 1号 pendant la série de constats et relus ici. Simples, sans emoji, sans promesse de paiement ou de retour à temps.

- **Formulaire de demande, le propriétaire a modifié le montant de dédommagement pendant que l'emprunteur avait la page ouverte (supabase/17) :** Le montant de dédommagement de cet objet vient de changer. Vérifie-le de nouveau avant d'envoyer ta demande.  (conservé tel quel)
- **Passer une proposition de file qui n'est plus en attente (déjà acceptée ou refusée, passée ou expirée, p. ex. dans un autre onglet) :** Cette proposition n'est plus en attente. Elle a déjà reçu une réponse, a été passée ou a expiré.
- **Formulaire d'annonce, la base de données a refusé un chemin de photo (invalid_photo_path, supabase/11) :** Impossible d'enregistrer tes photos. Choisis-les de nouveau.  (conservé ; style d'erreur commun « Impossible de ... »)

**La suppression du compte a échoué alors que la première étape avait déjà été exécutée (2026-11-01).** L'avis affiché dépend du chemin suivi (components/settings/actions.ts). Si rien n'avait encore changé, c'est le simple « Impossible de supprimer ton compte. Réessaie. » qui s'affiche.

Chemin principal (une fois supabase/20 appliqué ; la première étape, prepare_account_deletion, clôture les demandes et les prêts en cours, met fin aux propositions de file portant sur les objets de la personne et retire les annonces ; rien de tout cela n'est réversible) :
- Les photos ont aussi été supprimées : « Ton compte n'a pas été supprimé. Les demandes et les prêts en cours ont été clôturés, et tes annonces sont retirées sans leurs photos. Tu peux réessayer sans risque. Pour republier une annonce, ajoute-lui d'abord des photos. »
- Aucune photo supprimée, la personne avait des annonces : « Ton compte n'a pas été supprimé. Les demandes et les prêts en cours ont été clôturés, et tes annonces sont retirées. Tu peux réessayer sans risque. »
- Aucune photo supprimée, aucune annonce : « Ton compte n'a pas été supprimé. Les demandes et les prêts en cours ont été clôturés. Tu peux réessayer sans risque. »
(Rédigé d'après la relecture de 4号 : une personne qui abandonne à ce stade doit quand même apprendre que ses demandes et ses prêts ont été clôturés. Les propositions de file sont volontairement passées sous silence : les places de la personne dans les files d'autres personnes ne sont pas touchées, et mentionner les propositions pourrait l'induire en erreur sur sa propre file. « encore » a été retiré, car la personne ne réessaiera peut-être pas.)

Ancien chemin (avant l'application de supabase/20 ; il ne clôture aucune demande ni aucun prêt, il retire seulement les annonces disponibles ; ces deux avis seront supprimés dès que 20 sera en production) :
- Les photos ont aussi été supprimées : « Ton compte n'a pas encore été supprimé. Tes annonces sont retirées et leurs photos ont été supprimées. Tu peux réessayer sans risque. Pour republier une annonce, ajoute-lui d'abord des photos. »
- Annonces retirées, aucune photo supprimée : « Ton compte n'a pas encore été supprimé. Tes annonces sont retirées pour l'instant, tu peux donc réessayer sans risque. »
(Le premier remplace "Your account wasn't deleted, but photos were already removed from your listings.", qui n'existe plus dans le code ni dans les dictionnaires.)

## 35. Page Apparence (deuxième niveau)

Une page publique à l'adresse /{locale}/appearance, accessible aussi sans être connecté, organisée comme la page Langue (section 32). Le choix s'applique immédiatement. Ouverte depuis la ligne « Apparence » de Paramètres (section 24) pour les personnes connectées ; pour les personnes non connectées, à son adresse (le menu de thème du pied de page change le thème directement, sans ouvrir la page). La barre de retour mène à Paramètres pour les personnes connectées, et à l'Accueil sinon. Aucun nouveau texte.

**Titre de la page (h1, onglet du navigateur, barre de retour) :** Apparence  (existant)
**Description d'une ligne sous le titre :** Choisis l'apparence du site sur cet appareil.  (existant)
**Les choix :** Système / Clair / Sombre en lignes de boutons radio, chacun avec sa description d'une ligne (section 24).
**Nom du groupe pour lecteur d'écran (groupe de boutons radio) :** Thème  (existant)

## 36. Boutons de l’en-tête de page ancrés dans la barre du haut sur mobile (BodyHeader, 2026-11-01)

Sur mobile, un bouton de l’en-tête de la page (BodyHeader) s’ancre au bout de la barre du haut une fois que tu l’as dépassé en faisant défiler. À partir de 360px de large, le bouton ancré affiche son icône et un libellé court (la prop `short` de BodyHeaderButton) ; en dessous de 360px, il n’affiche que l’icône. Son nom accessible reste le libellé complet. Le libellé court doit figurer tel quel dans le libellé complet, pour que le texte visible fasse partie du nom accessible (WCAG 2.5.3).

- **Page Mes prêts, « Propose ton matériel » (icône Plus), libellé court :** Propose
  (Clé "body header short::List", distincte de l’onglet de vue "List" du catalogue, qui est un nom.)
- **Page Moi, « Voir ton profil public » (icône UserRound), libellé court :** Profil public
  (Clé "body header short::Public profile".)
- **Lien « Paramètres » de la page Moi et « Signaler » sur un profil public :** ils s’ancrent aussi, mais gardent leur texte complet, donc pas de libellé court.
- **Titre ancré, un appui ramène en haut de la page (nom accessible du bouton titre ; lu à voix haute, jamais affiché) :** {title}, revenir en haut
  (Clé "docked title::{title}, back to top". {title} est le titre de la page, qui peut être le nom d’une personne ou d’un objet ; le code l’isole avec bdi. Exemple : « Mes prêts, revenir en haut ». Le texte visible est le titre lui-même, il fait donc partie du nom (WCAG 2.5.3).)

## 37. Adresse de rendez-vous, secteurs approximatifs et carte (série G, 2026-11-02)

Source : la refonte de la localisation v2 (fichier de conception du 2026-11-02, avec les décisions du responsable du même jour : Geoapify comme service d'adresses, dans le monde entier, un repère d'aperçu qu'on ne peut pas déplacer, l'emprunteur ne voit l'adresse exacte que pendant que le prêt est approuvé ou remis, et « Rechercher dans cette zone » avec un tri Plus récents / Plus proches). Rien n'est en ligne tant que la série G n'est pas livrée. Les distances et les nombres sont formatés par le code dans la langue de la page ; {area}, {address}, {label}, {name} et {lender} viennent des données et ne sont jamais traduits.

### 37.1 Formulaire d'annonce : adresse de rendez-vous

Remplace le sélecteur de ville et son repli (section 28.1) et l'aide « Secteur de retrait » (section 4).
- **Libellé du champ :** Adresse de rendez-vous
- **Aide sous le champ :** L'endroit où tu remettras l'objet : une bibliothèque, l'entrée d'un parc ou ta porte. Les autres ne voient que le secteur approximatif tant que tu n'as pas approuvé une demande.
- **Texte indicatif :** Commence à saisir une adresse
- **Liste de suggestions (lecteurs d'écran) :** Suggestions d'adresses
- **Pendant la recherche d'une adresse saisie (statut, lu à voix haute) :** Recherche de l'adresse…
- **Texte saisi trouvé (statut sous le champ) :** Repère placé à {label}
  ({label} est l'adresse trouvée par le service ; les mots du prêteur restent dans le champ.)
- **Envoi arrêté pour que le prêteur vérifie le repère trouvé :** Vérifie le repère, puis publie à nouveau.
- **Erreur, aucune adresse :** Ajoute une adresse de rendez-vous.
- **Erreur, aucun résultat :** Nous n'avons pas trouvé cette adresse. Vérifie l'orthographe, ou essaie une rue ou un lieu proche.
- **Erreur, service d'adresses en panne ou sans réponse :** La recherche d'adresse ne fonctionne pas pour le moment. Réessaie dans un instant.
- **Erreur, trop de recherches :** Ça fait beaucoup de recherches. Attends une minute, puis réessaie.

**Secteur plus large**
- **Case à cocher :** Afficher plutôt un secteur plus large (environ 5 km)
- **Affiché quand le secteur plus large a été activé automatiquement (aucun nom de quartier ou de ville trouvé) :** Nous n'avons pas trouvé de nom de quartier ici, donc les autres voient un secteur plus large (environ 5 km).
- **Ligne fixe sous la case :** Les autres peuvent voir les secteurs de toutes tes annonces sur ton profil.

**Carte d'aperçu (après qu'une adresse est trouvée ; le repère ne se déplace pas)**
- **Nom de la région (lecteurs d'écran) :** Aperçu de ce que voient les autres
- **Légende sous l'aperçu :** Les autres voient la zone ombrée, pas le repère.
  (Ces deux lignes ne figurent pas dans les 25 clés du code ; traduction fournie pour le fichier seulement.)

**Utiliser ma position actuelle** (bouton avec contour et icône LocateFixed)
- **Bouton :** Utiliser ma position actuelle
- **Pendant la recherche (statut, lu à voix haute) :** Recherche de ta position…
- **Après le remplissage de l'adresse :** Vérifie que c'est la bonne adresse.
- **Position trop approximative (plus de 300 m) :** Ta position est trop approximative ici. Saisis plutôt l'adresse.
- **Autorisation refusée :** La localisation est désactivée pour ce site. Saisis plutôt l'adresse, ou active la localisation (voir ci-dessous).
- **Position indisponible :** Ton appareil n'a pas pu trouver ta position. Saisis plutôt l'adresse.
- **Délai dépassé :** La recherche de ta position a pris trop de temps. Réessaie, ou saisis l'adresse.
- **Bouton de nouvel essai (existant) :** Réessayer

**Comment réactiver la localisation** (affiché avec les lignes « Autorisation refusée », ici et sur la carte ; une ligne par plateforme)
- **iPhone et iPad (Safari ; modifié le 2026-11-03, ajoute le réglage par site, car Safari redemande à la plupart des visites sauf si le site est réglé sur Autoriser) :** Sur iPhone ou iPad : ouvre Réglages, puis Apps, puis Safari, puis Position, et choisis Demander ou Autoriser. Vérifie aussi que le Service de localisation (dans Confidentialité et sécurité) est activé pour Sites web de Safari. Recharge ensuite cette page et réessaie.
  (Remplace « On iPhone or iPad: open Settings, then Privacy & Security, then Location Services, and make sure it's on for Safari Websites. Then reload this page and try again. » 6号 met à jour les trois endroits qui l'utilisent : area-map.tsx, sortable-grid.tsx et listing/address-field.tsx.)
- **Chrome (Android et ordinateurs) :** Dans Chrome : appuie sur l'icône à côté de l'adresse web, ouvre Autorisations (ou Paramètres du site), puis autorise Position. Réessaie ensuite.
(TO CONFIRM on real devices before launch: the menu names on current iOS and Chrome; 6号 checks them in the browser test.)
(TO CONFIRM in French: Réglages, Apps, Position (avec les choix Demander et Autoriser), Confidentialité et sécurité, Service de localisation et Sites web de Safari sur iOS, et Autorisations, Paramètres du site et Position dans Chrome sont des noms proposés de mémoire, non vérifiés sur un appareil en français.)

**Mention du service d'adresses** (texte simple sous le champ d'adresse, « Geoapify » en lien vers geoapify.com ; pas de logo)
- **Texte :** Propulsé par <link>Geoapify</link>

**Introduction de la page /lending/new** (app/[locale]/lending/new/page.tsx:25, modifiée ; remplace « … l'état dans lequel il est, et ton secteur. ») : Tu as du matériel que tu prêterais volontiers ? Ajoute-le ici. Ça prend quelques minutes : un titre, quelques photos, son état et un lieu de rendez-vous.

### 37.7 Nouveautés (G)

- **2026-11-04 (formerly 2026-10-24), bullet 4 (replaces the city-list bullet):** Il y a une carte des objets, et quand tu proposes du matériel, tu ajoutes un lieu de rendez-vous. Les autres ne voient que le secteur approximatif.
- **Release entry (2026-11-04; covers batch G and everything since), heading:** Lieux de rendez-vous, carte et objets près de toi
  - Chaque annonce a maintenant un lieu de rendez-vous. Déplace la carte sous l'épingle, touche « Choisir cet endroit », puis ajoute le numéro si ça aide. Les autres ne voient qu'un secteur approximatif tant que tu n'as pas approuvé leur demande.
  - La carte montre les objets par secteur approximatif. Si tu autorises la localisation, elle s'ouvre sur ton secteur, et une nouvelle rangée « Près de toi » sur l'accueil te montre les objets proches.
  - L'accueil te demande maintenant ta position à l'ouverture. Si tu refuses, tout le reste marche quand même. Ta position reste sur ton appareil.
  - Quand ta position est connue, les listes de résultats s'ouvrent triées par « Plus proches », et chaque fiche indique à peu près à quelle distance se trouve l'objet.
  - Sur téléphone, proposer un objet se fait maintenant une question à la fois, avec une vérification de tout à la fin. Touche « Retour » ou balaie pour revenir en arrière et changer une réponse.
  - Tu peux annuler ta propre demande tant que l'objet ne t'a pas été remis.

37.2 à 37.9 : la traduction suivra quand les textes arriveront (P2).

## Termes à confirmer (note du traducteur, ne fait pas partie du texte des pages)

Les termes ci-dessous sont des choix provisoires de cette traduction et doivent être confirmés par l'utilisateur. Une fois confirmés, ils seront remplacés partout dans le fichier.

| Anglais | Choix | Autres candidats | Raison |
|---|---|---|---|
| address form (you) | interface : tutoiement (« tu ») ; sections 8 et 15 (conditions, politique de confidentialité) : vouvoiement (« vous », « votre », « vos », impératif en « -ez ») | tutoiement partout ; vouvoiement partout | Décision de l'utilisateur. « Tu » colle au ton jeu vidéo, amical et direct de l'interface, et il est courant dans les applications grand public en France comme au Québec. Les pages juridiques passent au « vous » de politesse, registre attendu pour des conditions d'utilisation et une politique de confidentialité, qui sont lues comme un engagement formel. Hors sections 8 et 15, « vous » n'apparaît que comme pluriel (« vous deux », prêteur et emprunteur ensemble). |
| damage price | montant de dédommagement | prix de casse, valeur de remplacement, indemnité en cas de dommage, prix en cas de dommage | « Dédommagement » couvre à la fois dommage et perte, et se comprend en France et au Canada. « Casse » ne couvre pas la perte. Pas de « caution » ni de « dépôt de garantie », car le site ne détient aucun argent. |
| lender | prêteur | prêteuse, personne qui prête, propriétaire | Terme clair, sans connotation bancaire forte dans ce contexte. Masculin générique : voir les questions de coordination (accord en genre). |
| borrower | emprunteur | emprunteuse, personne qui emprunte | Même logique que « prêteur ». |
| lend | prêter | mettre à disposition | Verbe courant. |
| borrow | emprunter | — | Verbe courant. |
| queue (noun) | file (file d'attente) | liste d'attente, queue | « File » est neutre et compris partout. « Queue » est plus France ; « file » est la forme usuelle au Québec. |
| queue (verb) | rejoindre la file ; ajouter à ta file | faire la file (Québec), faire la queue (France), se mettre en file | « Rejoindre la file » évite les deux expressions régionales. |
| pre-alpha | pre-alpha (non traduit) | pré-alpha, version préliminaire | Badge gardé en anglais comme demandé ; expliqué dans le texte par « version préliminaire ». |
| gear | matériel | équipement, matos (familier), objets | « Matériel » est naturel et neutre ; « objet » sert pour un article précis. « Matos » est trop familier et plutôt France. |
| listing | annonce | fiche, offre | « Annonce » est le mot usuel pour une petite annonce en France et au Québec. |
| list (verb) | proposer (« Propose ton matériel », onglet « Proposer ») | mettre en prêt, publier, ajouter | « Proposer » est court, tient dans la barre inférieure et n'évoque pas la vente. Le bouton final reste « Publier l'annonce ». |
| catalogue | catalogue | inventaire, vitrine | Même orthographe en France et au Canada. |
| handoff | remise | échange, passation, rendez-vous de remise | « Remise » (remise en main propre) couvre le moment où l'objet change de mains. |
| Returned OK | Rendu en bon état | Rendu OK, Retour OK | Plus naturel que « OK » seul ; « Option 1 — En bon état ». |
| Damaged or lost | Endommagé ou perdu | Abîmé ou perdu | « Endommagé » est le terme standard ; accord au masculin (« objet »). |
| the arcade (retiré le 2026-12-25) | — | — | Avec le changement de nom en Lanaut, « the arcade » n'est plus utilisé : « Join the arcade » devient « Join Lanaut » (Rejoins Lanaut), et Lanaut ne se traduit pas. |
| Report | Signaler | Signalement (nom), Rapporter un problème | « Signaler » est le standard des plateformes francophones et convient bien maintenant que Signaler sert uniquement aux abus (annonces ou utilisateurs abusifs, dangereux ou faux) ; les bugs et les idées passent par « Envoyer des commentaires » (section 19). |
| Send feedback | Envoyer des commentaires | Donner ton avis, Faire un retour, Envoyer un avis | Formule usuelle des interfaces francophones, nettement distincte de « Signaler ». « Avis » est écarté car déjà employé pour « notice » (avis pre-alpha, avis de la section 10). Libellé long : à vérifier dans le pied de page et sur le bouton de la boîte de dialogue. |
| feedback (nom) | commentaires (au pluriel) ; « remarques » dans l'intro de la section 19 | retours, avis | Accord au pluriel : « Tes commentaires ont été envoyés ». Les types sont Bug / Idée / Autre ; « bug » est choisi pour le ton jeu vidéo, « bogue » est la forme recommandée au Québec. |
| Me (bottom bar) | Moi | Profil, Mon compte, Mon espace | Court, correspond à « Me » ; « Profil » est une alternative si « Moi » paraît étrange. |
| tagline "Repeat" | Rejoue. | Recommence., On remet ça., Encore une partie. | « Rejoue » garde l'esprit arcade. Slogan complet : « Emprunte du matériel. Rends-le. Rejoue. » |
| email | e-mail / adresse e-mail | courriel (Québec, également officiel en France), mail | Choix international ; au Québec, remplacer par « courriel ». |
| weekend | week-end | fin de semaine (Québec) | Au Québec, utiliser « fin de semaine ». |
| spam | spam ; dossier spam ou courrier indésirable | pourriel (Québec) | Au Québec, « pourriel » est courant. |
| cookies | cookies | témoins (Québec) | Au Québec, « témoins » est le terme recommandé. |
| analytics / Web Analytics | mesure d'audience (« Mesure d'audience et cookies », « fournisseurs de mesure d'audience ») ; le nom du produit Vercel Web Analytics reste en anglais | analytique, statistiques de fréquentation, analyse d'audience, outils d'analyse | « Mesure d'audience » est le terme employé en France (notamment par la CNIL) et compris au Québec ; « analytique » est un anglicisme courant mais moins clair pour le grand public. |
| hash | valeur de hachage (hash) | hachage, empreinte, hash seul | « Hachage » est le terme technique français standard ; « (hash) » est ajouté entre parenthèses parce que la forme anglaise est aussi très répandue dans les textes techniques francophones. |
| third-party cookies / advertising or cross-site tracking cookies (section 15) | cookies tiers ; cookies publicitaires ni cookies de suivi intersites | témoins tiers (Québec), cookies de pistage, traceurs | Suit le choix « cookies » de la ligne ci-dessus ; « cookies tiers » et « suivi intersites » sont les formulations usuelles en France. Au Québec, remplacer « cookies » par « témoins » partout, section 15 comprise. |
| upload | mettre en ligne | téléverser (Québec), télécharger | « Mettre en ligne » est compris partout ; « téléverser » est préféré au Québec. |
| chat | discuter | clavarder (Québec) | « Discuter » est neutre ; « clavarder » est possible au Québec. |
| non-profit | sans but lucratif | à but non lucratif (plus fréquent en France), OBNL (Québec) | Compris dans les deux pays et usuel au Canada. |
| ads | pub (interface) / publicité (textes juridiques) | réclame | « Pub » est courant en France et au Québec. |
| buttons | infinitif pour les actions (« Envoyer », « Se connecter »), impératif « tu » pour les appels à l'action (« Parcours le catalogue », « Propose ton matériel ») | tout à l'infinitif | Convention française courante ; à confirmer pour la cohérence du code. |
| Appearance (section 24) | Apparence | Affichage, Thème | Terme usuel des systèmes (macOS, iOS) et des sites pour ce réglage. |
| System / Light / Dark (section 24) | Système / Clair / Sombre | Automatique (macOS, iOS), Selon l'appareil ; Mode clair / Mode sombre | Courts et usuels ; au masculin, ils s'accordent avec « thème » dans « Thème : {theme} ». (Note du 2026-11-01 : la chaîne "Theme: {theme}" a été supprimée avec le bouton de thème de l'en-tête sur ordinateur, puis rétablie le jour même comme nom accessible du menu du pied de page, « Thème : Clair » par exemple.) |
| theme | thème | apparence, mode | Terme courant, masculin. |
| dark mode | mode sombre | thème sombre, mode nuit | Forme usuelle en France et au Québec (Android, Windows, iOS). |

## Questions nécessitant coordination ou prise en charge par le code (note du traducteur)

1. **« [message removed] »** (résolu le 2026-11-05) : la base de données (`supabase/05-messages-and-deletion.sql`) écrit toujours le texte anglais `[message removed]` à la place des messages des comptes supprimés, mais depuis le lot messages, le code n'affiche plus le texte stocké : il affiche la clé « [message removed] » du dictionnaire, traduite par « [message supprimé] ». Les sections 15 et 17.7 et la page de confidentialité utilisent cette traduction.
2. **Mot de confirmation DELETE** : conservé en anglais car le code compare exactement cette chaîne. Pour que les francophones tapent « SUPPRIMER », le code doit le prendre en charge.
3. **Format de {left} et {amount}** : en français, il faut des durées comme « 5 h », « 5 heures », « 2 jours » (avec accord singulier/pluriel : en français, 0 et 1 sont au singulier), et des montants au format local (« 25,00 $ » au Canada, « 25,00 € » en France, virgule décimale, espace insécable avant le symbole). Les nombres aussi : « 2 000 » et non « 2,000 ». À faire formater par le code selon la langue.
4. **{listing / user}** : il faut deux phrases complètes (« Signaler cette annonce » / « Signaler cet utilisateur »), car l'article change selon le genre (« cette » / « cet ») ; une simple concaténation ne fonctionne pas.
5. **Date des conditions et de la politique de confidentialité** : la consigne du traducteur mentionnait « Oct 19, 2025 », mais copy-en.md indique désormais « Oct 19, 2026 » dans les sections 8 et 15. La traduction suit la source anglaise : « 19 octobre 2026 ». copy-zh.md indique encore 2025 et devrait être mis à jour. Mise à jour (2026-10-20) : les deux dates anglaises indiquent maintenant « Oct 20, 2026 » et la traduction est synchronisée ; c'est encore une date provisoire, à remplacer par la vraie date de publication avant le lancement (voir le TODO des sections 8 et 15).
6. **Valeur juridique selon la langue** : quand les versions anglaise et française des conditions coexistent, c'est à l'avocat de décider laquelle fait foi. Aucune clause à ce sujet n'a été ajoutée. Pour des utilisateurs au Québec, les exigences de la Charte de la langue française (version française des contrats d'adhésion) relèvent aussi de l'avocat. Mise à jour (2026-10-20) : l'utilisateur a décidé que les pages traduites des conditions et de la confidentialité affichent un avis indiquant que la traduction n'est pas officielle et que la version anglaise s'applique (texte dans docs/i18n-legal-notice.md). Savoir si cet avis a l'effet juridique voulu dans chaque pays reste une question pour l'avocat.
7. **Lois sur la vie privée** : la note pour l'avocat (section 15) cite RGPD, RGPD du Royaume-Uni et CCPA, mais les données sont hébergées au Canada ; la pertinence des lois canadiennes (p. ex. LPRPDE, Loi 25 au Québec) est à évaluer par l'avocat. Rien n'a été ajouté au texte.
8. **Accord en genre** : « prêteur », « emprunteur » et « utilisateur » sont au masculin générique. Plusieurs textes ont été reformulés pour éviter les adjectifs genrés (« Te revoilà », « Première visite ? », « Déconnexion réussie », « Ta session est ouverte », « Lance-toi : propose le premier objet »). Si l'écriture inclusive est souhaitée (doublets, termes épicènes, comme le recommande souvent l'administration québécoise), il faudra décider d'une règle commune.
9. **Registre des textes juridiques** (décidé) : les sections 8 et 15 vouvoient l'utilisateur, alors que le reste du site le tutoie. Le code doit donc garder des chaînes distinctes pour /terms et /privacy et ne pas réutiliser dans ces pages des chaînes d'interface au tutoiement.
10. **Longueur des chaînes** : le français est en général 15 à 30 % plus long que l'anglais. À vérifier : barre inférieure mobile (« Parcourir », « Proposer »), boutons (« Envoyer le lien de réinitialisation »), badges et la méta-description (environ 170 caractères en français ; à raccourcir si la limite de 150 est stricte).
11. **Typographie** : depuis le 2026-11-01, ce fichier met une espace insécable (U+00A0) avant « : ; ? ! » et à l'intérieur des guillemets « », comme fr.json. Les textes cités sont ainsi identiques au dictionnaire.
12. **Section 18.4** : elle existe dans copy-en.md mais pas encore dans copy-zh.md ; elle est traduite ici.
