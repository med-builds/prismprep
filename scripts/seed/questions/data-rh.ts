import type { InterviewCategory } from '@core/models/interview.models';

export const rhCategory: InterviewCategory = {
  "id": "rh",
  "title": "Entretien RH",
  "color": "background: var(--color-error); color: white",
  "description": "Réussir votre entretien avec les ressources humaines",
  "sections": [
    {
      "id": "rh-avant",
      "title": "Préparer sa candidature",
      "questions": [
        {
          "id": "rh-1",
          "question": "Comment préparer un entretien quand on est stressé ?",
          "answer": "Préparez quelques situations réelles liées au poste, relisez l’annonce et entraînez-vous à expliquer vos choix à voix haute. Vérifiez le trajet ou le lien de visioconférence. Avant l’entretien, gardez un court moment sans révision pour vous installer. Le but n’est pas de réciter un texte mais de retrouver vos repères.",
          "deepDive": "Une question difficile ne signifie pas que l’entretien se passe mal. Vous pouvez demander une reformulation et prendre quelques secondes pour réfléchir. Si le stress vous fait parler trop vite, faites une pause entre les idées. Préparez des notes courtes plutôt qu’un discours appris mot à mot.\n\nSource : [Documentation de référence](https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/entretien/entretien-de-recrutement--rendez.html)",
          "example": "Exercice : expliquez à voix haute un projet pendant une minute, puis demandez à quelqu’un de vous poser une question non prévue. Notez seulement ce qui vous aide à clarifier votre réponse."
        },
        {
          "id": "rh-2",
          "question": "Comment préparer des preuves concrètes de ses compétences avant l’entretien ?",
          "answer": "Sélectionnez trois ou quatre expériences qui correspondent aux besoins du poste. Pour chacune, notez le problème, votre contribution précise, les décisions prises et le résultat réellement observable. Préparez aussi une limite ou un apprentissage. Une preuve peut venir d’un projet professionnel, scolaire ou personnel.",
          "deepDive": "Évitez les chiffres dont vous ne connaissez pas l’origine. Une revue acceptée, une démonstration, un défaut reproduit puis corrigé ou un retour utilisateur documenté peuvent illustrer la compétence. Respectez la confidentialité et distinguez le travail collectif de votre contribution.\n\nSource : [Documentation de référence](https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/entretien/entretien-de-recrutement--rendez.html)"
        },
        {
          "id": "rh-3",
          "question": "Comment construire une présentation adaptée à chaque offre ?",
          "answer": "Relisez l’annonce et identifiez les compétences les plus importantes. Choisissez ensuite un fil conducteur de votre parcours : votre spécialité actuelle, une expérience pertinente et la raison pour laquelle le poste constitue une suite logique. Préparez une version courte puis une version plus détaillée pour les relances.",
          "deepDive": "La présentation préparée sert de plan, pas de texte à apprendre. Pour une offre backend, privilégiez une expérience API, données ou fiabilité ; pour une offre frontend, privilégiez les interactions et la qualité d’expérience. Ne changez pas votre parcours pour correspondre à l’annonce.\n\nSource : [Documentation de référence](https://www.francetravail.fr/candidat/vos-recherches/bien-vous-organiser/6-conseils-pour-trouver-votre-pr.html)"
        },
        {
          "id": "rh-23",
          "question": "Quelles informations vérifier sur une entreprise avant l’entretien ?",
          "answer": "Consultez l’annonce, le site officiel, les produits ou services et les informations publiques pertinentes sur l’équipe. Identifiez ce que l’entreprise cherche à résoudre et les responsabilités attendues. Préparez une question sur ce qui reste incertain plutôt que d’imaginer son fonctionnement interne.",
          "deepDive": "Séparez les faits vérifiés de vos hypothèses et actualisez-les si le poste ou le contexte a changé. Les avis publics peuvent donner des pistes de questions, mais ne prouvent pas les conditions de toute une équipe. Ne cherchez pas d’informations privées sur les personnes rencontrées.\n\nSource : [Documentation de référence](https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/entretien/entretien-de-recrutement--rendez.html)"
        },
        {
          "id": "rh-24",
          "question": "Quelles questions poser pour savoir si un poste de développeur vous convient ?",
          "answer": "Préparez trois questions qui vous aideront réellement à décider : attentes des premiers mois, organisation de l’équipe et responsabilités de livraison ou d’exploitation. Adaptez-les à ce qui n’a pas encore été expliqué pendant l’entretien. Vous pouvez aussi demander à quoi ressemble un changement récent réussi.",
          "deepDive": "Par exemple : « Comment l’équipe arbitre-t-elle entre nouvelles fonctionnalités et fiabilité ? » ou « Qui intervient lors d’un incident ? ». Les réponses donnent une idée de la réalité du poste. Évitez un questionnaire rigide qui ignore les sujets déjà abordés.\n\nSource : [Documentation de référence](https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/entretien/entretien-embauche-pose-question.html)"
        }
      ]
    },
    {
      "id": "rh-pendant",
      "title": "Communiquer en entretien",
      "questions": [
        {
          "id": "rh-4",
          "question": "Comment adopter une attitude professionnelle sans jouer un personnage ?",
          "answer": "Écoutez jusqu’au bout, répondez à la question et montrez votre intérêt par des échanges concrets. Adaptez le niveau de formalité à votre interlocuteur sans vous forcer à sourire ou à adopter des gestes artificiels. Une attitude attentive et respectueuse compte davantage qu’une technique de posture prétendument universelle.",
          "deepDive": "La communication non verbale varie avec la culture, la personnalité et les situations de handicap. Il n’existe pas de geste garantissant la confiance du recruteur. Concentrez-vous sur la compréhension mutuelle, la clarté et les faits ; vous pouvez demander les aménagements nécessaires à l’entretien.\n\nSource : [Documentation de référence](https://www.apec.fr/candidat/optimiser-votre-candidature/entretiens-de-recrutement/fiches-conseils/en-entretien-de-recrutement-comment-saffirmer-tout-en-finesse.html)"
        },
        {
          "id": "rh-5",
          "question": "Comment répondre à une question inattendue dont on ne connaît pas la réponse ?",
          "answer": "Clarifiez ce qui est demandé, puis dites précisément ce que vous savez et ce qui reste incertain. Sur une question technique, présentez votre démarche de vérification ou une hypothèse testable. Si vous n’avez jamais rencontré la situation, proposez un raisonnement explicitement hypothétique plutôt qu’une expérience inventée.",
          "deepDive": "Une bonne relance consiste à demander si le recruteur cherche le principe général ou un exemple appliqué. Si vous découvrez une erreur dans votre raisonnement, corrigez-la ouvertement. L’objectif est de montrer comment vous apprenez et résolvez un problème, sans prétendre tout connaître.\n\nSource : [Documentation de référence](https://www.apec.fr/tous-nos-outils/fiche-outils/simulateur--sentrainer-a-lentretien-de-recrutement.html)"
        },
        {
          "id": "rh-6",
          "question": "Comment savoir si une réponse d’entretien est suffisamment courte ?",
          "answer": "Commencez par répondre directement, puis ajoutez un fait ou un exemple qui justifie votre point. Arrêtez-vous lorsque l’essentiel est clair et laissez au recruteur la possibilité de vous relancer. Ajustez la longueur à la complexité de la question, plutôt que de respecter un nombre de secondes imposé.",
          "deepDive": "Entraînez-vous à expliquer une même décision en une phrase, puis en quelques phrases et enfin avec les détails techniques. En entretien, écoutez les relances pour adapter la profondeur. Une réponse longue sans réponse explicite au début oblige l’interlocuteur à chercher lui-même l’information utile.\n\nSource : [Documentation de référence](https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/entretien/entretien-de-recrutement--rendez.html)"
        },
        {
          "id": "rh-7",
          "question": "Comment transformer l’entretien en un échange plutôt qu’un monologue ?",
          "answer": "Écoutez les informations sur le poste, reliez-les à une expérience pertinente et posez une question lorsque quelque chose mérite d’être précisé. Vous cherchez autant à comprendre les attentes de l’équipe qu’à présenter vos compétences. Reformulez une contrainte importante si cela permet de vérifier que vous l’avez bien comprise.",
          "deepDive": "Évitez les compliments sans contenu et les questions dont la réponse vient d’être donnée. Par exemple, si le recruteur évoque une migration, demandez quels résultats sont attendus et quelle autonomie aura le titulaire du poste. Le dialogue doit rester centré sur une éventuelle collaboration.\n\nSource : [Documentation de référence](https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/entretien/entretien-embauche-pose-question.html)"
        },
        {
          "id": "rh-8",
          "question": "Comment présenter sa façon de travailler sans accumuler des adjectifs ?",
          "answer": "Choisissez une ou deux habitudes réellement observables : expliquer vos décisions en revue, demander tôt les contraintes métier ou documenter les incidents. Donnez un exemple concis d’une situation où cette habitude a été utile. Vous pouvez également expliquer l’environnement dans lequel vous travaillez le mieux.",
          "deepDive": "Dire « je suis autonome » ne suffit pas. Décrivez ce que vous décidez seul et dans quelles situations vous sollicitez l’équipe. Une préférence personnelle n’est pas une qualité universelle ; l’objectif est de montrer votre manière de contribuer et de collaborer.\n\nSource : [Documentation de référence](https://www.apec.fr/candidat/optimiser-votre-candidature/entretiens-de-recrutement/fiches-conseils/en-entretien-de-recrutement-comment-saffirmer-tout-en-finesse.html)"
        },
        {
          "id": "rh-9",
          "question": "Comment expliquer clairement un choix technique en entretien ?",
          "answer": "Présentez le problème avant la solution, puis les options envisagées, la raison de votre choix et sa principale limite. Utilisez les termes techniques nécessaires et expliquez ceux qui ne sont pas connus de l’interlocuteur. Si une mesure a guidé le choix, donnez le résultat et son contexte.",
          "deepDive": "Préparez une explication du même projet pour un développeur et pour un responsable produit. Un schéma simple peut aider lors d’un entretien technique, mais ne remplace pas l’explication des compromis. Évitez de présenter une technologie comme une bonne solution indépendamment du besoin.\n\nSource : [Documentation de référence](https://amazon.jobs/content/fr/how-we-hire/tpm-interview-prep)"
        },
        {
          "id": "rh-10",
          "question": "Comment réagir lorsqu’un recruteur remet en question une réponse ?",
          "answer": "Écoutez l’objection et identifiez le point contesté. Si vous avez oublié une contrainte ou commis une erreur, reconnaissez-la et ajustez votre solution. Sinon, expliquez calmement votre raisonnement et les faits qui l’étayent. Il est acceptable de conclure qu’une information manque pour trancher.",
          "deepDive": "Distinguez une différence de préférence d’une erreur factuelle. Lors d’un exercice de conception, une nouvelle contrainte peut rendre une autre solution préférable sans invalider tout le raisonnement précédent. La capacité à réviser une hypothèse compte davantage que de défendre chaque réponse à tout prix.\n\nSource : [Documentation de référence](https://www.apec.fr/candidat/optimiser-votre-candidature/entretiens-de-recrutement/fiches-conseils/en-entretien-de-recrutement-comment-saffirmer-tout-en-finesse.html)"
        },
        {
          "id": "rh-25",
          "question": "Comment expliquer une erreur de jugement technique et ce que vous avez changé depuis ?",
          "answer": "Présentez l’hypothèse de départ, l’information que vous aviez au moment de décider, ce qui a montré que le choix était mauvais et la mesure prise ensuite. Décrivez le changement durable dans votre pratique, par exemple une validation supplémentaire ou un test de charge, sans détourner la responsabilité.",
          "deepDive": "Ce sujet porte sur une décision et sa correction, pas sur un échec spectaculaire. Si vous avez choisi une abstraction trop tôt et dû la revoir, expliquez les signaux qui vous ont amené à simplifier. N’inventez pas un incident ni un résultat positif pour rendre l’histoire plus convaincante.\n\nSource : [Documentation de référence](https://amazon.jobs/content/fr/how-we-hire/tpm-interview-prep)"
        },
        {
          "id": "rh-26",
          "question": "Comment préparer une visioconférence de recrutement accessible et fiable ?",
          "answer": "Testez le lien, le micro et les outils de partage d’écran avant l’entretien. Choisissez un endroit où vous pouvez entendre et être entendu correctement. Gardez les documents autorisés à portée de main et un moyen de signaler un problème de connexion. Fermez les fenêtres contenant des données confidentielles.",
          "deepDive": "Si vous avez besoin de sous-titres, d’un autre format ou d’un aménagement, convenez-en avec le recruteur. En cas de panne, envoyez un message bref et retrouvez le canal prévu. Ne confondez pas qualité de connexion, caméra ou décor avec compétence professionnelle.\n\nSource : [Documentation de référence](https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/entretien/entretien-de-recrutement--rendez.html)"
        }
      ]
    },
    {
      "id": "rh-questions",
      "title": "Parcours, motivation et conditions",
      "questions": [
        {
          "id": "rh-11",
          "question": "Pouvez-vous vous présenter et résumer votre parcours ?",
          "answer": "Construisez votre réponse autour de trois points : ce que vous faites aujourd’hui, l’expérience qui explique votre spécialisation et ce que vous recherchez dans le poste. Ne racontez pas tout votre CV. Si vous débutez, utilisez une formation, un stage ou un projet qui vous a permis d’acquérir une compétence pertinente.",
          "deepDive": "Trame à personnaliser : « Je travaille principalement sur [domaine]. Lors de [expérience réelle], j’ai contribué à [action précise]. Je souhaite maintenant [objectif compatible avec le poste]. » Remplacez les crochets avec vos propres faits et préparez-vous aux questions complémentaires.\n\nSource : [Documentation de référence](https://www.francetravail.fr/candidat/vos-recherches/bien-vous-organiser/6-conseils-pour-trouver-votre-pr.html)"
        },
        {
          "id": "rh-12",
          "question": "Quelle expérience de votre CV est la plus pertinente pour ce poste ?",
          "answer": "Choisissez une expérience dont les contraintes ressemblent à celles décrites dans l’offre. Expliquez le problème, votre responsabilité et un résultat observable, puis reliez-le à la mission proposée. Si une technologie diffère, précisez les compétences transférables et ce que vous devez encore apprendre.",
          "deepDive": "Le recruteur peut vouloir distinguer ce que vous avez réalisé, ce que votre équipe a réalisé et ce que vous avez seulement observé. Préparez une description exacte du périmètre, des outils effectivement utilisés et des raisons de vos décisions ; ne divulguez pas de détails internes confidentiels.\n\nSource : [Documentation de référence](https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/entretien/entretien-de-recrutement--rendez.html)"
        },
        {
          "id": "rh-13",
          "question": "Pourquoi souhaitez-vous rejoindre cette équipe pour ce rôle ?",
          "answer": "Identifiez deux éléments précis du poste qui correspondent à votre projet : le problème produit, une responsabilité, une compétence ou une manière de travailler. Reliez-les à votre expérience et à ce que vous souhaitez développer. Évitez une réponse interchangeable qui pourrait être envoyée à n’importe quelle entreprise.",
          "deepDive": "Si vous ne connaissez pas encore bien l’équipe, dites ce qui ressort de l’annonce et demandez confirmation. La motivation peut combiner évolution professionnelle, intérêt pour le métier et conditions de travail. Il n’est pas nécessaire de prétendre avoir toujours rêvé de rejoindre l’entreprise.\n\nSource : [Documentation de référence](https://www.apec.fr/tous-nos-outils/fiche-outils/simulateur--sentrainer-a-lentretien-de-recrutement.html)"
        },
        {
          "id": "rh-14",
          "question": "Comment envisagez-vous votre évolution professionnelle à moyen terme ?",
          "answer": "Présentez une direction plausible plutôt qu’une prédiction rigide à cinq ans. Par exemple, approfondir votre maîtrise d’un domaine, prendre davantage de responsabilités techniques ou contribuer au développement d’une équipe, si cela correspond réellement à vos objectifs. Expliquez en quoi le poste peut vous aider à progresser.",
          "deepDive": "Vous pouvez avoir plusieurs pistes. L’important est de comprendre ce que vous souhaitez apprendre et ce que vous apporterez pendant cette progression. Si la gestion d’équipe ne vous attire pas, un parcours d’expertise technique constitue aussi une direction professionnelle légitime.\n\nSource : [Documentation de référence](https://www.apec.fr/tous-nos-outils/fiche-outils/simulateur--sentrainer-a-lentretien-de-recrutement.html)"
        },
        {
          "id": "rh-15",
          "question": "Quel projet vous a le plus marqué et pour quelle raison ?",
          "answer": "Choisissez un projet réel dont vous pouvez expliquer la finalité, les contraintes, votre contribution et une décision importante. Dites ce que vous avez appris et ce que vous feriez autrement. Un projet modeste que vous maîtrisez vaut mieux qu’une histoire impressionnante dont vous ne pouvez pas défendre les détails.",
          "deepDive": "Trame : « Le problème était [besoin]. Mon rôle consistait à [responsabilité vérifiable]. J’ai choisi [solution] parce que [contrainte]. Nous avons constaté [résultat réel]. Avec le recul, [amélioration]. » N’attribuez ni chiffres ni responsabilités que vous n’avez pas eus.\n\nSource : [Documentation de référence](https://amazon.jobs/content/fr/how-we-hire/tpm-interview-prep)"
        },
        {
          "id": "rh-16",
          "question": "Quelles sont vos forces et quel point cherchez-vous à améliorer ?",
          "answer": "Choisissez une force utile au rôle et illustrez-la par un comportement réel. Pour le point à améliorer, indiquez une difficulté professionnelle que vous avez identifiée et les actions concrètes que vous menez pour progresser. Ne transformez pas artificiellement un compliment en défaut.",
          "deepDive": "Évitez « perfectionniste » si cela ne correspond pas à votre expérience. Par exemple, si vous manquez de pratique des présentations, expliquez comment vous préparez de courtes démonstrations et recueillez des retours. Présentez le progrès réel, sans vous déclarer guéri d’un problème qui subsiste.\n\nSource : [Documentation de référence](https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/entretien/et-si-l%27ia-vous-aidait-a-prepare.html)"
        },
        {
          "id": "rh-17",
          "question": "Pourquoi seriez-vous un bon choix pour ce poste ?",
          "answer": "Résumez deux compétences qui répondent aux exigences principales et donnez une preuve de chacune. Expliquez également ce que vous devrez maîtriser dans les premiers mois. Vous n’avez pas besoin de comparer votre valeur à celle d’autres candidats que vous ne connaissez pas.",
          "deepDive": "Préparez la correspondance entre l’annonce et votre expérience. Pour un rôle de maintenance d’API, une régression corrigée avec tests et une expérience de diagnostic peuvent être pertinentes. Choisissez des éléments vérifiables que vous pouvez développer si le recruteur vous interroge.\n\nSource : [Documentation de référence](https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/du-cote-des-entreprises/se-mettre-dans-la-peau-dun-recru.html)"
        },
        {
          "id": "rh-18",
          "question": "Comment gérer le passage à une autre langue pendant l’entretien ?",
          "answer": "Répondez dans la langue demandée avec un vocabulaire simple et précis. Si un terme vous échappe, reformulez ou demandez une clarification dans cette langue. Préparez à l’avance votre présentation et quelques explications techniques dans chaque langue que le poste requiert, sans exagérer votre niveau.",
          "deepDive": "Entraînez-vous à expliquer un projet et à répondre à une question imprévue, pas seulement à prononcer un script. Distinguez la compréhension orale, la rédaction et la capacité à animer une réunion. Si un niveau précis est exigé, cherchez à comprendre les situations professionnelles concernées.\n\nSource : [Documentation de référence](https://www.coe.int/en/web/common-european-framework-reference-languages/level-descriptions)"
        },
        {
          "id": "rh-27",
          "question": "Comment parler de ses attentes salariales sans se sous-évaluer ?",
          "answer": "Informez-vous sur les rémunérations comparables du métier, du niveau et de la zone géographique. Demandez la fourchette prévue pour le poste. Si vous indiquez vos attentes, précisez la devise, la période, le brut ou le net et la part variable éventuelle. Restez ouvert à l’analyse de l’ensemble des conditions.",
          "deepDive": "Comparez à la fois fixe, variable, temps de travail, congés, avantages et perspectives, en tenant compte de votre situation. Une fourchette défendable repose sur des données récentes et vos responsabilités, pas sur un chiffre inventé. Les conventions de rémunération diffèrent selon les pays.\n\nSource : [Documentation de référence](https://www.apec.fr/candidat/optimiser-votre-candidature/entretiens-de-recrutement/fiches-conseils/comment-negocier-votre-remuneration-en-entretien-de-recrutement.html)",
          "example": "« Quelle fourchette de rémunération a été prévue pour ce poste ? J’aimerais ensuite discuter du fixe et des autres composantes du package. »"
        },
        {
          "id": "rh-28",
          "question": "Pourquoi envisagez-vous de quitter votre poste actuel ?",
          "answer": "Expliquez le changement recherché en termes professionnels : une mission différente, davantage de responsabilités, un autre domaine ou des conditions plus compatibles avec vos besoins. Si une difficulté existe dans votre poste, décrivez-la factuellement sans attaque personnelle. Reliez votre recherche à ce que propose le nouveau rôle.",
          "deepDive": "Vous pouvez être transparent sur les contraintes importantes sans partager de détails sensibles sur votre employeur. Un départ motivé par la stabilité ou les conditions de travail est légitime. Ne prétendez pas à un projet de carrière qui ne correspond pas à vos raisons réelles.\n\nSource : [Documentation de référence](https://www.apec.fr/tous-nos-outils/fiche-outils/simulateur--sentrainer-a-lentretien-de-recrutement.html)"
        },
        {
          "id": "rh-29",
          "question": "Comment répondre sur sa disponibilité, le télétravail et les déplacements ?",
          "answer": "Indiquez votre première date de disponibilité réaliste, en tenant compte des obligations existantes. Clarifiez les lieux de travail, la fréquence de présence et les déplacements requis. Si une condition est indispensable, dites-le clairement afin d’éviter un malentendu après une éventuelle offre.",
          "deepDive": "Distinguez ce qui est convenu de ce qui dépend d’une autorisation, d’un préavis ou d’un déménagement. Pour une mission à distance, vérifiez les fuseaux horaires, les règles de présence et les contraintes du poste. Ne promettez pas une disponibilité que vous ne pouvez pas garantir.\n\nSource : [Documentation de référence](https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/entretien/entretien-embauche-pose-question.html)"
        }
      ]
    },
    {
      "id": "rh-qp",
      "title": "Questions et suivi du recrutement",
      "questions": [
        {
          "id": "rh-19",
          "question": "Quelles questions poser sur la formation et la progression dans l’équipe ?",
          "answer": "Demandez comment se passe l’intégration, quelles ressources sont accessibles et qui aide les nouvelles personnes à prendre en main le produit. Si le développement professionnel est important pour vous, demandez comment le temps de formation et les objectifs de progression sont organisés.",
          "deepDive": "Une réponse détaillée sur le quotidien, les revues de code et l’accompagnement est souvent plus utile qu’un simple « nous proposons des formations ». Demandez un exemple de parcours récent et distinguez les avantages effectivement proposés de ce qui reste ponctuel ou à négocier.\n\nSource : [Documentation de référence](https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/entretien/entretien-embauche-pose-question.html)",
          "example": "« Comment se déroule l’intégration des nouveaux développeurs dans les premières semaines ? »"
        },
        {
          "id": "rh-20",
          "question": "Comment clarifier la durée d’un stage ou d’une mission temporaire ?",
          "answer": "Demandez la durée prévue, les dates de début et de fin, les objectifs et les possibilités d’ajustement. Si votre établissement ou une autre contrainte fixe des dates, signalez-les dès qu’elles sont pertinentes. Les conditions doivent être compatibles avec votre disponibilité réelle.",
          "deepDive": "Les règles applicables aux stages et contrats varient selon le pays et le statut ; vérifiez-les auprès de votre établissement ou d’une source officielle locale. Ne promettez pas une prolongation si elle dépend d’une décision que vous ne maîtrisez pas.\n\nSource : [Documentation de référence](https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/entretien/entretien-embauche-pose-question.html)"
        },
        {
          "id": "rh-21",
          "question": "Comment connaître les prochaines étapes du recrutement avant de quitter l’entretien ?",
          "answer": "Demandez quelles étapes restent prévues, qui vous rencontrerez, quels exercices éventuels sont attendus et quand un retour est envisagé. Vérifiez le canal de communication préféré. Vous pourrez organiser votre préparation sans avoir à relancer plusieurs personnes pour la même information.",
          "deepDive": "Si une échéance vous est donnée, notez-la et respectez-la. Si vous avez une autre contrainte de calendrier, signalez-la sans inventer d’offre concurrente. Une formulation simple suffit : « Quel est le calendrier envisagé pour la suite ? »\n\nSource : [Documentation de référence](https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/entretien/entretien-embauche-pose-question.html)",
          "example": "« Pourriez-vous me préciser les prochaines étapes et le délai de retour envisagé ? »"
        },
        {
          "id": "rh-22",
          "question": "Comment demander un retour utile à la fin de l’entretien ?",
          "answer": "Demandez si un aspect de votre candidature mérite d’être précisé ou si des attentes importantes du poste restent à discuter. Le recruteur peut ne pas être prêt à donner son impression globale immédiatement. Accueillez un retour concret et proposez de compléter un point si nécessaire.",
          "deepDive": "Évitez de demander une décision instantanée ou d’interpréter la politesse comme une promesse. Une question ouverte sur les critères de réussite du poste peut être plus productive. En cas de refus ultérieur, un retour spécifique sur un axe d’amélioration peut aider votre préparation.\n\nSource : [Documentation de référence](https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/entretien/entretien-embauche-pose-question.html)"
        },
        {
          "id": "rh-30",
          "question": "Quand et comment relancer après un entretien sans multiplier les messages ?",
          "answer": "Si vous souhaitez remercier le recruteur, envoyez un message court qui rappelle un point utile de l’échange et confirme votre intérêt réel. Pour demander l’avancement, respectez d’abord le délai annoncé. Si aucun calendrier n’a été donné, une relance raisonnable suffit ; adaptez-vous au contexte.",
          "deepDive": "Utilisez le canal convenu et évitez de contacter plusieurs interlocuteurs simultanément pour obtenir la même réponse. En cas de refus, un retour sur un point précis peut être utile, mais il n’est pas toujours disponible. Continuez votre recherche sans dépendre d’une seule candidature.\n\nSource : [Documentation de référence](https://www.francetravail.fr/candidat/vos-recherches/preparer-votre-candidature/entretien/entretien-embauche-pose-question.html)",
          "example": "Modèle à adapter : « Bonjour [prénom], merci pour notre échange du [date]. Le sujet [point discuté] m’intéresse particulièrement. Je reste disponible pour la suite du processus. Bonne journée. »"
        }
      ]
    }
  ]
};
