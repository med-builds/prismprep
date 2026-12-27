import type { InterviewCategory } from '@core/models/interview.models';

export const methodologyCategory: InterviewCategory = {
  "id": "methodology",
  "title": "Méthodologies",
  "color": "background: #7C3AED; color: white",
  "description": "Agile, Scrum, pratiques de développement",
  "sections": [
    {
      "id": "meth-agile",
      "title": "Agile & Scrum",
      "questions": [
        {
          "id": "meth-1",
          "question": "Comment Scrum aide-t-il une équipe à livrer malgré des besoins incertains ?",
          "answer": "Scrum est un cadre empirique fondé sur la transparence, l’inspection et l’adaptation. Une équipe travaille vers un objectif de produit par Sprints d’un mois ou moins, avec des événements dédiés à la planification, l’inspection du progrès, du résultat et de sa façon de travailler.",
          "deepDive": "Le Product Owner ordonne le Product Backlog, les Developers organisent leur travail et le Scrum Master aide à rendre Scrum efficace. Le Daily Scrum inspecte la progression vers le Sprint Goal ; ce n’est pas un compte rendu hiérarchique. Une livraison peut avoir lieu avant la Sprint Review.\n\nSource : [Documentation de référence](https://scrumguides.org/scrum-guide.html)"
        },
        {
          "id": "meth-2",
          "question": "Quand préférer un flux Kanban à des cycles Scrum ?",
          "answer": "Pour un flux de demandes continues ou imprévisibles, Kanban rend le travail visible et contrôle le travail en cours afin d’améliorer son flux. Scrum cadence l’inspection autour d’un Sprint Goal. Les deux approches peuvent se compléter et ne se résument pas à deux types de tableaux.",
          "deepDive": "Avec Kanban, je définis explicitement le début et la fin du workflow, les politiques de passage et la limite de travail en cours. Je mesure notamment le temps de cycle et le débit. Augmenter le nombre de tâches commencées sans traiter le goulot augmente souvent le délai de finition.\n\nSource : [Documentation de référence](https://kanbanguides.org/english/)"
        },
        {
          "id": "meth-3",
          "question": "Comment transformer une demande vague en user story testable ?",
          "answer": "Je clarifie l’utilisateur, le besoin et la valeur recherchée, puis découpe la demande en un résultat suffisamment petit pour être validé. Les critères d’acceptation décrivent le comportement observable, notamment les cas d’erreur. Le format « En tant que… » est une aide à la discussion, pas une fin en soi.",
          "deepDive": "Pour « retrouver mon mot de passe », une première histoire peut porter sur une demande de lien sécurisée. Il faut distinguer les critères fonctionnels du choix technique, et éviter de révéler l’existence d’un compte à un tiers. Les critères sont discutés avec les personnes chargées du produit et des tests.\n\nSource : [Documentation de référence](https://agilealliance.org/glossary/user-stories/)",
          "example": "Exemple : étant donné une demande valide, lorsque l’utilisateur soumet son adresse, alors un message neutre confirme la prise en compte, que l’adresse soit connue ou non."
        },
        {
          "id": "meth-4",
          "question": "Quelle différence entre critères d’acceptation et Definition of Done ?",
          "answer": "Les critères d’acceptation précisent le comportement attendu d’un élément particulier. La Definition of Done fixe les mesures de qualité auxquelles doit satisfaire l’Increment pour être considéré comme terminé. Un changement fonctionnellement correct peut donc ne pas être Done si les tests exigés ou d’autres critères qualité manquent.",
          "deepDive": "La Definition of Done s’applique de façon commune aux équipes Scrum travaillant sur le même produit. Elle n’est pas simplement une liste d’étapes de workflow. La transparence sur ce qui est réellement terminé permet d’adapter le plan et d’éviter d’annoncer une livraison non vérifiée.\n\nSource : [Documentation de référence](https://scrumguides.org/scrum-guide.html#definition-of-done)"
        }
      ]
    },
    {
      "id": "meth-pratiques",
      "title": "Pratiques de Développement",
      "questions": [
        {
          "id": "meth-5",
          "question": "Comment utiliser TDD pour corriger un défaut sans multiplier les tests inutiles ?",
          "answer": "Je commence par un test qui reproduit le défaut et échoue pour la raison attendue. J’apporte le changement minimal pour le faire passer, puis améliore la conception en conservant les tests verts. Ce cycle donne un retour rapide et une protection contre la régression.",
          "deepDive": "Le test doit exprimer un contrat observable plutôt que les détails privés d’implémentation. Un faux positif ou un test qui échoue pour une autre raison ne protège pas le comportement. TDD ne remplace pas les tests d’intégration, les tests exploratoires ni la vérification des contraintes réelles.\n\nSource : [Documentation de référence](https://agilealliance.org/glossary/tdd/)",
          "example": "Une remise de 10 % sur 100 MAD doit donner 90 MAD. Le test échoue avec une implémentation qui retourne 100 ; on corrige puis vérifie les autres cas pertinents."
        },
        {
          "id": "meth-6",
          "question": "Comment conduire une revue de code utile sans ralentir l’équipe ?",
          "answer": "Je commence par comprendre le but du changement puis vérifie le comportement, les risques, les tests et la lisibilité. Je distingue un défaut bloquant d’une suggestion et j’explique pourquoi. Des différences petites et cohérentes rendent les retours rapides et évitent les discussions interminables.",
          "deepDive": "Je délègue les conventions mécaniques au formatteur et au lint. Une vulnérabilité ou une régression exige une correction ; un style équivalent ne mérite pas forcément un blocage. Je relis aussi les changements de contrat et d’exploitation et propose un suivi distinct pour une amélioration hors périmètre.\n\nSource : [Documentation de référence](https://google.github.io/eng-practices/review/reviewer/looking-for.html)"
        },
        {
          "id": "meth-7",
          "question": "Quand programmer à deux ou en groupe apporte plus de valeur qu’une revue asynchrone ?",
          "answer": "Le pair programming implique deux personnes collaborant sur le même code, avec alternance ou partage des rôles. Le mob programming étend cette collaboration à un groupe. Je choisis ces formats pour un problème complexe, une montée en compétence ou un changement à risque nécessitant du contexte partagé.",
          "deepDive": "Pour une correction bien connue, une revue asynchrone peut coûter moins de temps collectif. Je fixe un objectif de séance, laisse une place à tous les participants et évalue le résultat produit. Le partage de connaissances et la réduction de reprises sont des avantages possibles, pas des garanties universelles.\n\nSource : [Documentation de référence](https://agilealliance.org/glossary/pair-programming/)"
        },
        {
          "id": "meth-8",
          "question": "Quand vaut-il mieux conserver deux implémentations proches plutôt que créer une abstraction ?",
          "answer": "DRY vise à éviter les duplications de connaissance qui doivent évoluer ensemble, tandis que KISS invite à garder une conception simple. Si deux fragments se ressemblent mais représentent des règles métier indépendantes, les réunir trop tôt peut créer un couplage nuisible. J’attends un besoin de réutilisation clairement identifié.",
          "deepDive": "Je factorise lorsqu’une modification doit réellement être propagée aux deux endroits et que l’abstraction garde une interface claire. Les conditions spécifiques à chaque cas peuvent indiquer une mauvaise abstraction. La simplicité se juge aussi à la lisibilité du changement et des tests.\n\nSource : [Documentation de référence](https://google.github.io/eng-practices/review/reviewer/looking-for.html)"
        }
      ]
    },
    {
      "id": "meth-gestion",
      "title": "Priorisation et maintenance",
      "questions": [
        {
          "id": "meth-9",
          "question": "Comment ordonner un backlog quand une urgence concurrence une fonctionnalité prévue ?",
          "answer": "Je rends explicites la valeur, l’impact sur les utilisateurs, le risque, les dépendances et le coût approximatif des options. Une urgence de production peut nécessiter une réponse immédiate ; sinon je discute l’arbitrage avec le responsable produit et propose le plus petit résultat utile. Les hypothèses et décisions restent visibles.",
          "deepDive": "Dans Scrum, le Product Owner est responsable de l’ordre du Product Backlog ; les Developers collaborent sur la faisabilité. Je distingue une date réellement impérative d’une simple préférence. Pendant un Sprint, j’examine l’effet d’un changement de scope sur le Sprint Goal avant de replanifier.\n\nSource : [Documentation de référence](https://scrumguides.org/scrum-guide.html#product-backlog)"
        },
        {
          "id": "meth-10",
          "question": "Comment prioriser une dette technique sans faire une réécriture complète ?",
          "answer": "La dette technique représente notamment des choix qui augmentent le coût ou le risque des modifications futures. Je l’identifie à partir de défauts répétés, délais de livraison, difficulté de test ou incidents. Je propose une correction ciblée, liée à un changement métier ou à un objectif de fiabilité.",
          "deepDive": "Je distingue les préférences personnelles d’un coût observable. Une migration progressive derrière un contrat stable peut réduire les risques par rapport à une réécriture. Je mesure le résultat, par exemple le temps nécessaire à une modification récurrente ou la fréquence des incidents, sans promettre de gains arbitraires.\n\nSource : [Documentation de référence](https://martinfowler.com/bliki/TechnicalDebt.html)",
          "example": "Exemple : les incidents répétés causés par des migrations SQL manuelles justifient de les versionner et les tester avant de réécrire tout le module de persistance."
        },
        {
          "id": "meth-11",
          "question": "Quelle documentation réduit réellement le travail des prochains développeurs ?",
          "answer": "Je documente les décisions difficiles à déduire du code : installation reproductible, contrats publics, architecture, paramètres importants et procédures d’exploitation. Un ADR explique une décision, son contexte et ses conséquences. Les exemples doivent être réalistes et actualisés avec les modifications.",
          "deepDive": "Une documentation qui répète chaque ligne du code devient rapidement obsolète. Je vérifie les instructions de démarrage et favorise des commandes ou tests reproductibles. Les runbooks expliquent comment diagnostiquer et récupérer un service sans diffuser de secrets.\n\nSource : [Documentation de référence](https://learn.microsoft.com/en-us/azure/well-architected/architect-role/architecture-decision-record)"
        }
      ]
    }
  ]
};
