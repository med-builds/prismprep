import type { InterviewCategory } from '@core/models/interview.models';

export const architectureCategory: InterviewCategory = {
  id: 'architecture',
  title: 'Architecture & Design Patterns',
  color: 'background: var(--mat-sys-secondary); color: var(--mat-sys-on-secondary)',
  description: 'Principes SOLID, POO, Design Patterns, Clean/Hexagonal et DDD',
  i18n: {
    en: {
      title: 'Architecture & Design Patterns',
      description:
        'SOLID principles, OOP, GoF Design Patterns, Clean/Hexagonal architecture, and DDD',
    },
  },
  sections: [
    {
      id: 'arch-oop-solid',
      title: 'POO & Principes de Conception',
      i18n: {
        en: {
          title: 'OOP & Design Principles',
        },
      },
      questions: [
        {
          id: 'oop-8',
          question: "Pourquoi privilégie-t-on généralement la composition plutôt que l'héritage ?",
          i18n: {
            en: {
              question: 'Why is composition generally preferred over inheritance?',
            },
          },
          answer:
            "La composition assemble des collaborateurs et évite de dépendre d'une hiérarchie interne. L'héritage est approprié lorsqu'une relation de sous-typage respecte le contrat et justifie un comportement partagé. Les interfaces modernes peuvent déclarer des méthodes par défaut, sans état d'instance.",
          code: 'interface DiscountPolicy { int discount(int subtotal); }\nrecord PricingService(DiscountPolicy policy) {\n    int total(int subtotal) {\n        return subtotal - policy.discount(subtotal);\n    }\n}',
          language: 'java',
          deepDive:
            'Testez deux stratégies et un changement de règle. Préférez la composition si la hiérarchie mélangerait des axes indépendants.',
          example:
            "Le service de tarification reçoit une règle de remise au lieu d'hériter d'un service différent selon chaque combinaison de règles.",
        },
        {
          id: 'arch-v3-substitution',
          question: "Comment vérifier concrètement qu'un sous-type respecte le contrat Liskov ?",
          i18n: {
            en: {
              question: 'How can you verify the Liskov substitution contract?',
            },
          },
          answer:
            'Un appelant utilisant le type de base doit conserver ses hypothèses avec chaque sous-type : pas de précondition renforcée ni postcondition affaiblie, et invariants préservés. Des tests de contrat réutilisés pour plusieurs implémentations révèlent les violations.',
          example:
            "Un stockage en lecture seule ne devrait pas implémenter une interface qui promet l'écriture réussie.",
          deepDive:
            'Séparez ReadRepository et WriteRepository si les capacités diffèrent. Expliquez pourquoi lancer UnsupportedOperationException pour une capacité annoncée casse certains appelants.',
        },
        {
          id: 'oop-10',
          question: 'Que recouvrent concrètement le couplage faible et la cohésion forte ?',
          i18n: {
            en: {
              question: 'What do low coupling and high cohesion mean in day-to-day code?',
            },
          },
          answer:
            "La cohésion mesure si les responsabilités d'un module contribuent au même concept. Le couplage mesure ses dépendances et la propagation des changements. Un bon module cache les détails qui évoluent et expose un contrat stable ; trop d'intermédiaires peuvent aussi nuire à la clarté.",
          deepDive:
            "Si ajouter un statut touche de nombreux fichiers, cherchez une responsabilité dispersée. Mesurez l'effet réel du changement, pas un nombre arbitraire de classes.",
          example:
            'Une règle de transition de commande est dans Order plutôt que répétée dans le contrôleur, le job et le repository.',
        },
        {
          id: 'arch-5',
          question:
            'Comment appliquez-vous concrètement les principes SOLID sans sur-abstraire votre code ?',
          i18n: {
            en: {
              question: 'How do you apply SOLID principles in practice without over-engineering?',
            },
          },
          answer:
            'SOLID aide à maîtriser le changement : une responsabilité cohérente, extension sans fragiliser le code stable, substitution respectant le contrat, interfaces ciblées et dépendances vers des abstractions utiles. Ce sont des guides, pas des obligations de créer des interfaces ou classes supplémentaires.',
          deepDive:
            'Choisissez une modification réaliste et comparez les impacts des deux designs. Une solution simple est préférable tant que les coûts du changement restent faibles.',
          example:
            'Une passerelle de paiement constitue une frontière utile ; un mapper interne trivial ne requiert pas nécessairement une interface.',
        },
        {
          id: 'arch-v4-refactor',
          question:
            'Une classe Service facture, envoie un email et écrit un fichier : comment la refactorer sans créer trop d’abstractions ?',
          i18n: {
            en: {
              question:
                'A service bills, emails and writes a file: how do you refactor it without overengineering?',
            },
          },
          answer:
            'Identifiez les responsabilités qui évoluent séparément et les effets externes. Gardez une orchestration claire, extrayez les opérations dont le contrat est différent et testez les règles métier. Maintenez les comportements observables avant toute extraction.',
          example:
            'Déplacez le rendu de facture dans un composant pur ; injectez un client mail seulement si l’accès externe le justifie. Une simple fonction peut suffire.',
          deepDive:
            'Une interface par classe n’est pas un objectif. Testez le résultat de la facture et le traitement d’un échec d’email ; évitez de découper une méthode uniquement parce qu’elle est longue.',
        },
      ],
    },
    {
      id: 'arch-patterns-gof',
      title: 'Design Patterns Utiles',
      i18n: {
        en: {
          title: 'Practical Design Patterns',
        },
      },
      questions: [
        {
          id: 'dp-7',
          question: 'Dans quels cas utiliser les patterns Strategy, Factory Method et Builder ?',
          i18n: {
            en: {
              question: 'When should you use Strategy, Factory Method, and Builder?',
            },
          },
          answer:
            "Strategy permet de sélectionner un algorithme indépendant ; Factory Method délègue une création à un point d'extension ; Builder assemble progressivement un objet complexe. Un switch court, une factory statique ou un objet d'options peut être plus simple si les variantes sont stables.",
          code: 'interface ShippingStrategy {\n  calculate(weightKg: number): number;\n}\nconst strategies: Record<string, ShippingStrategy> = {\n  standard: { calculate: w => 4 + w * 1.2 },\n  express:  { calculate: w => 12 + w * 2.5 },\n};',
          language: 'typescript',
          deepDive:
            "L'exemple montre une sélection de Strategy, pas une Factory Method. Introduisez d'autres patterns seulement si un besoin de création ou de construction distinct existe.",
          example:
            "Une Strategy calcule le prix d'expédition ; un Factory Method peut produire un parseur spécialisé ; un Builder assemble une requête avec options.",
        },
        {
          id: 'dp-5',
          question: 'Quelle est la différence entre Decorator, Proxy et Adapter ?',
          i18n: {
            en: {
              question: 'What is the difference between Decorator, Proxy, and Adapter?',
            },
          },
          answer:
            "Adapter convertit un contrat incompatible ; Decorator ajoute un comportement autour du même contrat ; Proxy contrôle l'accès à un objet cible. Une même structure de wrapper peut correspondre à différentes intentions de conception.",
          deepDive:
            'Identifiez le motif selon le problème résolu, pas le diagramme seul. Un proxy de cache et un decorator de métriques peuvent être implémentés de façon très proche.',
          example:
            "Adapter transforme le SDK email en EmailSender ; Decorator ajoute une métrique ; Proxy vérifie l'autorisation avant délégation.",
        },
        {
          id: 'dp-8',
          question:
            'Comment fonctionnent les patterns Observer / Pub-Sub et Singleton, et quels sont leurs pièges ?',
          i18n: {
            en: {
              question: 'How do Observer/Pub-Sub and Singleton work, and what are their pitfalls?',
            },
          },
          answer:
            "Observer notifie des abonnés d'un sujet ; Pub/Sub découple via un canal, avec garanties de livraison dépendant du transport. Singleton limite le nombre d'instances dans un périmètre ; un conteneur DI gère souvent ce cycle de vie. Aucun de ces motifs n'implique à lui seul une persistance ou un retry.",
          deepDive:
            "Un service singleton Spring l'est dans un ApplicationContext, Angular dans son injecteur. Évitez les singletons à état mutable global. Un consommateur pub/sub doit connaître les garanties du broker.",
          example:
            "Notifications locales d'un changement d'état : observer. Événement entre services : broker avec garanties adaptées.",
        },
      ],
    },
    {
      id: 'arch-macro',
      title: 'Architecture Logicielle & DDD',
      i18n: {
        en: {
          title: 'Software Architecture & DDD',
        },
      },
      questions: [
        {
          id: 'arch-v3-dependencies',
          question: 'Comment choisir une frontière de dépendance sans sur-abstraire ?',
          i18n: {
            en: {
              question: 'How do you choose a dependency boundary without overengineering?',
            },
          },
          answer:
            'Une frontière utile isole un élément qui varie, une intégration I/O ou un invariant important. Elle doit rendre les changements et tests plus simples. Ne créez pas de ports pour tout appel local ; gardez les concepts métier et les dépendances explicites.',
          example:
            'Isoler le prestataire de paiement évite de propager ses DTO dans les règles de commande.',
          deepDive:
            'Comparez la solution directe et la frontière sur un scénario de changement de fournisseur. Comptez les modifications et vérifiez que le contrat ne reproduit pas tout le SDK.',
        },
        {
          id: 'arch-3',
          question:
            "Comment fonctionne l'Architecture Hexagonale (Ports & Adapters) et quand est-elle pertinente ?",
          i18n: {
            en: {
              question:
                'How does Hexagonal Architecture (Ports & Adapters) work and when is it worth using?',
            },
          },
          answer:
            'Les ports décrivent les opérations entrantes et les dépendances sortantes ; les adapters traduisent HTTP, stockage et intégrations vers ces contrats. Le métier ne dépend pas directement des détails techniques. Cette séparation est utile lorsque les règles évoluent et doivent être testées indépendamment.',
          deepDive:
            "Pour un CRUD simple, une architecture en couches peut être plus lisible. Vérifiez la direction des dépendances et testez l'invariant métier sans lancer le serveur.",
          example:
            'Créer une commande via un use case recevant un port OrderRepository ; un adapter JDBC implémente la persistance.',
        },
        {
          id: 'arch-4',
          question:
            "Quels concepts du Domain-Driven Design (DDD) ont le plus d'impact dans une équipe produit ?",
          i18n: {
            en: {
              question:
                'Which Domain-Driven Design (DDD) concepts deliver the most value in a product team?',
            },
          },
          answer:
            "DDD distingue langage partagé et bounded contexts, puis des concepts tactiques comme value objects, agrégats et événements de domaine. Un agrégat porte une frontière d'invariants ; il ne signifie pas que tout graphe lié doit être chargé.",
          deepDive:
            'Identifiez un invariant qui exige une mise à jour atomique. Entre contextes, explicitez les contrats et la cohérence attendue.',
          example:
            'Money est une valeur avec montant/devise ; Order et ses lignes peuvent former un agrégat, mais pas toutes les commandes historiques du client.',
        },
        {
          id: 'arch-1',
          question:
            'Comment décider entre un monolithe modulaire et une architecture microservices ?',
          i18n: {
            en: {
              question: 'How do you decide between a modular monolith and microservices?',
            },
          },
          answer:
            'Un monolithe modulaire conserve un déploiement avec frontières internes ; les microservices séparent les déploiements et peuvent isoler la montée en charge et les équipes. En échange, ils introduisent latence réseau, pannes partielles, cohérence distribuée et coûts opérationnels.',
          deepDive:
            "Justifiez une séparation par un besoin mesuré de déploiement, disponibilité ou capacité. Partager des tables et multiplier les appels synchrones annule souvent l'autonomie.",
          example:
            'Une équipe unique gérant un petit produit peut commencer avec un monolithe modulaire ; un module nécessitant une autonomie réelle pourra être extrait.',
        },
        {
          id: 'arch-v4-boundaries',
          question:
            'Deux modules écrivent directement dans les mêmes tables : comment choisir une frontière d’architecture ?',
          i18n: {
            en: {
              question:
                'Two modules write directly to the same tables: how do you choose an architectural boundary?',
            },
          },
          answer:
            'Identifiez le propriétaire des invariants et exposez une interface métier plutôt que les détails de stockage. Commencez par une séparation modulaire dans le même déploiement si elle satisfait les besoins. Une séparation en services impose un contrat et une stratégie de cohérence.',
          example:
            'Le module Commandes possède l’état de la commande ; Facturation lit un contrat ou événement et ne modifie pas arbitrairement ce statut.',
          deepDive:
            'Mesurez couplage, cadence de livraison et transactions nécessaires avant de distribuer les modules. Documentez une dépendance autorisée et vérifiez-la par test d’architecture.',
        },
      ],
    },
  ],
};
