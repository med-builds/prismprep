import type { InterviewCategory } from '@core/models/interview.models';

export const architectureCategory: InterviewCategory = {
  "id": "architecture",
  "title": "Architecture Logicielle",
  "color": "background: #DB2777; color: white",
  "description": "Patterns architecturaux, SOLID, DDD",
  "sections": [
    {
      "id": "arch-patterns",
      "title": "Patterns Architecturaux",
      "questions": [
        {
          "id": "arch-1",
          "question": "Comment MVC sépare-t-il la présentation et le traitement d’une requête ?",
          "answer": "Model-View-Controller distingue la représentation de l’état et des règles, la présentation et le contrôleur qui reçoit les actions ou requêtes. Dans un contexte web Spring MVC, le contrôleur peut préparer un modèle et choisir une vue ou produire une réponse HTTP. La séparation évite de mettre les décisions métier dans les templates et le code de transport.",
          "deepDive": "Une route reçoit une demande de consultation, appelle une opération métier et transmet un DTO à l’affichage. Le contrôleur gère les détails HTTP, tandis que le service applique le contrat métier. MVC est un pattern de présentation, pas une prescription qui impose les couches internes de toute application.\n\nSource : [Documentation de référence](https://docs.spring.io/spring-framework/reference/web/webmvc.html)"
        },
        {
          "id": "arch-2",
          "question": "Quel problème la règle de dépendance de Clean Architecture cherche-t-elle à éviter ?",
          "answer": "Clean Architecture vise à protéger les politiques essentielles d’une application des détails techniques. Sa règle de dépendance demande que les dépendances du code pointent vers les politiques internes, pas vers les mécanismes externes. L’interface, la base ou un framework peuvent être adaptés derrière des contrats. Je n’applique pas automatiquement toutes les couches à un petit CRUD.",
          "deepDive": "Le cas d’usage qui crée une commande doit pouvoir exprimer ses règles sans dépendre d’un contrôleur HTTP ou d’un pilote SQL. À la frontière, une implémentation adapte les données et les erreurs. Le découpage doit avoir un coût justifié par les changements probables et les tests, et ne pas multiplier les DTO sans raison.\n\nSource : [Documentation de référence](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)"
        },
        {
          "id": "arch-3",
          "question": "Comment les ports et adaptateurs isolent-ils une logique métier ?",
          "answer": "L’architecture hexagonale distingue le cœur fonctionnel des mécanismes qui l’appellent ou qu’il utilise. Un port décrit une interaction du cœur ; un adaptateur traduit cette interaction vers HTTP, SQL ou un autre système. Le domaine dépend du contrat, et l’adaptateur porte le détail technique. Cela facilite un test sans infrastructure et permet de remplacer une intégration lorsque utile.",
          "deepDive": "Un port de paiement peut exprimer l’autorisation d’une demande, et un adaptateur appeler un fournisseur externe. Le port doit refléter les contraintes utiles du métier, notamment les échecs, pas être un miroir générique de l’API du fournisseur. Une architecture hexagonale n’exige ni six classes ni une interface pour chaque fonction.\n\nSource : [Documentation de référence](https://alistair.cockburn.us/hexagonal-architecture/)"
        },
        {
          "id": "arch-4",
          "question": "À quoi servent les bounded contexts et les agrégats dans le DDD ?",
          "answer": "Le Domain-Driven Design construit le modèle à partir du langage et des règles du domaine. Un bounded context délimite un modèle cohérent et ses significations. Un agrégat définit une frontière d’invariants avec une racine par laquelle on modifie l’état. Je l’utilise pour les domaines complexes, sans forcer DDD partout où un modèle de données simple suffit.",
          "deepDive": "Le mot « client » peut avoir des significations différentes dans la facturation et la livraison. Un contexte peut choisir une représentation adaptée et échanger un contrat explicite avec l’autre. Un agrégat doit rester assez petit pour ses invariants réels ; sa frontière n’implique pas automatiquement un microservice distinct.\n\nSource : [Documentation de référence](https://martinfowler.com/bliki/BoundedContext.html)"
        }
      ]
    },
    {
      "id": "arch-principes",
      "title": "Principes de conception et distribution",
      "questions": [
        {
          "id": "arch-5",
          "question": "Comment appliquer SOLID sans multiplier les abstractions ?",
          "answer": "SOLID propose cinq principes concernant les responsabilités, l’extension, la substitution, la ségrégation des interfaces et la direction des dépendances. Je les utilise pour diagnostiquer un changement difficile ou un contrat fragile, pas comme une checklist imposant une interface par classe. Une bonne abstraction exprime une variation réelle et réduit le couplage.",
          "deepDive": "Le principe de responsabilité unique vise une raison de changer, pas un nombre maximal de méthodes. Liskov concerne les garanties comportementales, notamment les préconditions et résultats. Une interface trop large oblige des clients à dépendre de méthodes inutiles. Pour un calcul stable, une fonction directe est souvent la meilleure solution.\n\nVoir aussi : [SOLID Relevance](https://blog.cleancoder.com/uncle-bob/2020/10/18/Solid-Relevance.html).\n\nSource : [Documentation de référence](https://learn.microsoft.com/en-us/azure/architecture/guide/design-principles/)"
        },
        {
          "id": "arch-6",
          "question": "Comment concilier YAGNI et la loi de Déméter ?",
          "answer": "YAGNI invite à éviter les fonctionnalités et abstractions anticipées sans besoin actuel. La loi de Déméter encourage à limiter la connaissance des détails d’autres objets afin de ne pas dépendre de toute leur structure. Je privilégie des interfaces de comportement ciblées, mais n’introduis pas une couche de délégation purement mécanique pour respecter une règle de forme.",
          "deepDive": "Une chaîne order.getCustomer().getAddress().getCity() peut révéler une connaissance excessive du modèle si elle sert à prendre une décision métier ; une opération explicite peut être plus lisible. Une chaîne de méthodes fluent sur une même abstraction n’est pas nécessairement un problème. Évaluez le coût de changement et l’expressivité.\n\nVoir aussi : [Law of Demeter](https://www.ccs.neu.edu/home/lieber/LoD.html).\n\nSource : [Documentation de référence](https://martinfowler.com/bliki/Yagni.html)"
        },
        {
          "id": "arch-7",
          "question": "Que démontre exactement le théorème CAP ?",
          "answer": "Dans le modèle de CAP, en présence d’une partition réseau entre nœuds, il est impossible de garantir simultanément une cohérence au sens de linéarisabilité et la disponibilité de toutes les opérations sur les nœuds non défaillants. Le compromis apparaît pendant la partition. Il ne signifie pas qu’il suffit de choisir arbitrairement deux propriétés permanentes ni que toutes les bases SQL sont CP et toutes les NoSQL AP.",
          "deepDive": "La disponibilité CAP est une garantie formelle de réponse et non un SLA annuel. Choisir la cohérence pendant une partition peut obliger à refuser une écriture qu’on ne peut pas coordonner. Choisir la disponibilité peut autoriser un résultat divergent. Les systèmes réels définissent des garanties par opération, configuration et scénario de panne.\n\nSource : [Documentation de référence](https://groups.csail.mit.edu/tds/papers/Gilbert/Brewer6.pdf)"
        }
      ]
    }
  ]
};
