import type { InterviewCategory } from '@core/models/interview.models';

export const behavioralCategory: InterviewCategory = {
  "id": "behavioral",
  "title": "Questions Comportementales",
  "color": "background: var(--color-warning); color: white",
  "description": "STAR, situations, leadership, communication",
  "sections": [
    {
      "id": "beh-star",
      "title": "Méthode STAR",
      "questions": [
        {
          "id": "beh-1",
          "question": "Comment structurer une réponse comportementale avec la méthode STAR ?",
          "answer": "STAR distingue la Situation (contexte), la Tâche (responsabilité), les Actions (ce que vous avez fait) et le Résultat (issue observée). Choisissez un événement réel et concentrez une bonne partie de la réponse sur vos décisions et vos interactions. Le résultat peut être nuancé ou négatif s’il est instructif.",
          "deepDive": "Si vous racontez un travail collectif, utilisez « nous » pour l’objectif commun puis « je » pour votre contribution. Un résultat qualitatif précis est préférable à un pourcentage non mesuré. Préparez aussi les difficultés rencontrées et ce que vous avez appris pour répondre aux relances.\n\nSource : [Documentation de référence](https://amazon.jobs/content/fr/how-we-hire/tpm-interview-prep)",
          "example": "Fiche de préparation : S — [contexte réel] ; T — [responsabilité] ; A — [décisions et actions personnelles] ; R — [résultat observé et leçon]."
        },
        {
          "id": "beh-2",
          "question": "Pouvez-vous raconter un objectif manqué et la manière dont vous avez rebondi ?",
          "answer": "Choisissez un objectif réel qui n’a pas été atteint. Expliquez les attentes initiales, ce qui a empêché la réussite et la partie dont vous étiez responsable. Décrivez comment vous avez informé les personnes concernées, ce que vous avez corrigé et comment vous avez modifié votre pratique ensuite.",
          "deepDive": "La fin peut rester imparfaite : une livraison reportée ou un plan abandonné peut être une réponse valable. L’intérêt est de comprendre comment vous assumez une situation difficile, analysez ses causes et réduisez les risques futurs. Ne présentez pas systématiquement un échec comme une victoire cachée.\n\nSource : [Documentation de référence](https://amazon.jobs/content/fr/how-we-hire/tpm-interview-prep)"
        }
      ]
    },
    {
      "id": "beh-situations",
      "title": "Situations professionnelles",
      "questions": [
        {
          "id": "beh-3",
          "question": "Comment avez-vous résolu un désaccord technique avec un collègue ?",
          "answer": "Décrivez le point de désaccord et les contraintes qui guidaient chacun. Expliquez comment vous avez écouté l’autre proposition, rendu explicites les critères de décision et cherché une preuve ou un compromis. Indiquez la décision prise et comment vous avez collaboré ensuite, même si votre option n’a pas été retenue.",
          "deepDive": "Si le désaccord persiste, identifiez la personne responsable de l’arbitrage et documentez le choix. Un débat technique ne justifie pas une attaque personnelle. Choisissez un cas où vous pouvez démontrer l’effet sur la collaboration, plutôt qu’une histoire dans laquelle vous avez simplement eu raison.\n\nSource : [Documentation de référence](https://google.github.io/eng-practices/review/reviewer/looking-for.html)"
        },
        {
          "id": "beh-4",
          "question": "Comment avez-vous géré des attentes contradictoires avec votre responsable ?",
          "answer": "Choisissez un échange réel où les objectifs ou conditions de travail n’étaient pas alignés. Expliquez ce que vous avez clarifié, les faits que vous avez apportés et les options que vous avez proposées. Décrivez le suivi de la décision et ce qui a changé, sans caricaturer votre responsable.",
          "deepDive": "Un exemple possible à adapter est un délai demandé incompatible avec les validations prévues : rendre visibles les risques et décider d’un périmètre réduit ou d’un nouveau calendrier. Si le problème concerne un comportement grave, les canaux de soutien et d’escalade de l’organisation peuvent être nécessaires.\n\nSource : [Documentation de référence](https://www.apec.fr/candidat/optimiser-votre-candidature/entretiens-de-recrutement/fiches-conseils/en-entretien-de-recrutement-comment-saffirmer-tout-en-finesse.html)"
        },
        {
          "id": "beh-5",
          "question": "Pouvez-vous raconter un changement que vous avez pris l’initiative de mener ?",
          "answer": "Choisissez un changement que vous avez réellement coordonné, même sans titre de manager. Expliquez pourquoi il fallait agir, qui devait participer, comment vous avez obtenu un accord et comment vous avez suivi l’avancement. Terminez par le résultat constaté et la contribution des autres personnes.",
          "deepDive": "Ce sujet évalue l’initiative et le sens des responsabilités plutôt que la taille du projet. Une migration ciblée, une amélioration du processus de revue ou la résolution coordonnée d’un incident peuvent convenir si vous y avez joué ce rôle. Ne vous attribuez pas seul le résultat collectif.\n\nSource : [Documentation de référence](https://amazon.jobs/content/fr/how-we-hire/tpm-interview-prep)"
        },
        {
          "id": "beh-6",
          "question": "Comment avez-vous géré un délai de livraison devenu trop court ?",
          "answer": "Décrivez la date, son enjeu et ce qui menaçait sa tenue. Expliquez comment vous avez évalué les dépendances, distingué l’indispensable du reportable et rendu visibles les risques. Indiquez qui a validé les compromis et ce qui a effectivement été livré ou reporté.",
          "deepDive": "Un délai serré ne justifie pas d’inventer des tests réussis ni de supprimer des contrôles de sécurité nécessaires. Si l’objectif devient irréaliste, avertissez tôt les responsables et proposez une réduction de périmètre ou un report argumenté. L’évaluation porte sur la décision et la communication.\n\nSource : [Documentation de référence](https://scrumguides.org/scrum-guide.html)",
          "example": "Situation hypothétique : la date est fixe, mais une intégration est bloquée. Proposez de livrer les fonctionnalités indépendantes après validation plutôt que de déclarer la totalité terminée."
        },
        {
          "id": "beh-7",
          "question": "Comment avez-vous expliqué un risque technique à une personne non spécialiste ?",
          "answer": "Décrivez la décision que l’interlocuteur devait prendre, puis expliquez comment vous avez traduit le risque en conséquences concrètes pour les utilisateurs, le coût ou le délai. Indiquez les options présentées, leurs limites et comment vous avez vérifié que le message avait été compris.",
          "deepDive": "Par exemple, un index manquant n’est pas en soi le problème métier : les recherches peuvent devenir trop lentes aux heures de pointe. Présentez une mesure et un plan de correction plutôt que des termes techniques non expliqués. Utilisez votre propre expérience si vous en avez une.\n\nSource : [Documentation de référence](https://amazon.jobs/content/fr/how-we-hire/tpm-interview-prep)"
        },
        {
          "id": "beh-8",
          "question": "Comment avez-vous réagi quand un changement imprévu a invalidé votre plan de travail ?",
          "answer": "Expliquez le plan initial, la nouvelle information et les éléments devenus obsolètes. Présentez comment vous avez réévalué les priorités et les dépendances, conservé le travail utile et communiqué la modification. Dites ce que vous avez livré sous les nouvelles contraintes.",
          "deepDive": "Distinguez une nouvelle exigence légitime d’un simple changement mal cadré. La capacité d’adaptation ne signifie pas accepter toutes les demandes sans arbitrage. Donnez un exemple où vous avez pu replanifier et vérifier les conséquences, plutôt qu’une réponse générale sur votre flexibilité.\n\nSource : [Documentation de référence](https://scrumguides.org/scrum-guide.html)"
        },
        {
          "id": "beh-9",
          "question": "Comment avez-vous aidé un collègue à devenir autonome sur un sujet ?",
          "answer": "Décrivez ce que la personne cherchait à apprendre et comment vous avez adapté votre accompagnement. Montrez une progression : explication, exercice ou travail commun, puis tâche réalisable avec moins d’aide. Indiquez les retours reçus et ce que vous avez ajusté.",
          "deepDive": "Si vous n’avez jamais été mentor officiel, une aide ponctuelle en revue ou sur une procédure peut être pertinente. Évitez de résoudre toutes les tâches pour l’autre personne. Le résultat attendu est la compréhension et une autonomie accrue, pas uniquement un ticket fermé plus vite.\n\nSource : [Documentation de référence](https://agilealliance.org/glossary/pair-programming/)"
        },
        {
          "id": "beh-10",
          "question": "Comment avez-vous transformé une demande ambiguë en résultat testable ?",
          "answer": "Présentez la demande telle que vous l’avez reçue et les hypothèses contradictoires qu’elle pouvait entraîner. Expliquez avec qui vous avez clarifié les cas d’usage, les contraintes et les critères d’acceptation. Montrez comment vous avez validé un résultat concret avant d’investir dans une implémentation complète.",
          "deepDive": "Une petite démo ou un exemple de données peut réduire une ambiguïté à faible coût. N’implémentez pas silencieusement un comportement risqué en supposant que le besoin est compris. Distinguez votre contribution de la décision finale du responsable métier.\n\nSource : [Documentation de référence](https://agilealliance.org/glossary/user-stories/)"
        },
        {
          "id": "beh-11",
          "question": "Comment avez-vous géré les demandes urgentes de plusieurs interlocuteurs ?",
          "answer": "Choisissez une situation réelle et expliquez pourquoi les demandes semblaient concurrentes. Montrez comment vous avez comparé leur impact, leurs dépendances et leurs échéances, puis fait valider l’arbitrage par les personnes concernées. Décrivez ce qui a été reporté et comment vous avez communiqué le suivi.",
          "deepDive": "Contrairement à une définition de priorisation du backlog, ce récit doit montrer comment vous avez géré les attentes relationnelles. Une décision claire peut laisser un interlocuteur insatisfait ; expliquer qui décide, pourquoi et quand la demande sera revue évite les promesses incompatibles.\n\nSource : [Documentation de référence](https://scrumguides.org/scrum-guide.html)"
        },
        {
          "id": "beh-12",
          "question": "Quel retour critique vous a fait modifier votre façon de travailler ?",
          "answer": "Choisissez un retour réel, expliquez ce qui vous a été signalé et comment vous avez vérifié ce que la personne voulait dire. Décrivez l’action que vous avez prise et la manière dont vous avez cherché un nouveau retour. Vous pouvez également montrer comment vous formulez une critique respectueuse à votre tour.",
          "deepDive": "Un feedback utile porte sur un comportement observable et son effet, pas sur une étiquette personnelle. Vous n’êtes pas obligé d’accepter immédiatement toute critique ; vous pouvez demander un exemple, vérifier les faits et convenir d’un essai. Expliquez ce qui a effectivement changé.\n\nSource : [Documentation de référence](https://google.github.io/eng-practices/review/reviewer/looking-for.html)"
        }
      ]
    }
  ]
};
