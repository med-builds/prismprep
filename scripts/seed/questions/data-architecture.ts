import type { InterviewCategory } from '@core/models/interview.models';

export const architectureCategory: InterviewCategory = {
  id: 'architecture',
  title: 'Architecture & Design Patterns',
  color: 'background: var(--mat-sys-secondary); color: var(--mat-sys-on-secondary)',
  description: 'Principes SOLID, POO, Design Patterns, Clean/Hexagonal et DDD',
  i18n: {
    en: {
      title: 'Architecture & Design Patterns',
      description: 'SOLID principles, OOP, GoF Design Patterns, Clean/Hexagonal architecture, and DDD',
    },
  },
  sections: [
    {
      id: 'arch-oop-solid',
      title: 'POO & Principes de Conception',
      i18n: { en: { title: 'OOP & Design Principles' } },
      questions: [
        {
          id: 'arch-5',
          question: 'Comment appliquez-vous concrètement les principes SOLID sans sur-abstraire votre code ?',
          i18n: { en: { question: 'How do you apply SOLID principles in practice without over-engineering?' } },
          answer:
            '- **S (Single Responsibility)** : un module ne doit avoir qu\'un seul acteur / motif de changement.\n- **O (Open/Closed)** : étendre un comportement (ex. nouveau moyen de paiement via une interface) sans modifier la logique stable.\n- **L (Liskov Substitution)** : une sous-classe ne doit jamais casser les pré/post-conditions attendues par l\'appelant.\n- **I (Interface Segregation)** : préférer plusieurs petites interfaces ciblées à une interface fourre-tout.\n- **D (Dependency Inversion)** : le domaine métier dépend d\'abstractions, pas des détails techniques (SQL, SMTP).\n\nLe piège courant est d\'appliquer SOLID mécaniquement (créer `UserServiceImpl` pour une seule implémentation) : introduisez une abstraction quand un second besoin réel ou une frontière technique (I/O, tests) la justifie.',
          deepDive: `# SOLID face à YAGNI et KISS

## Signaux d'une bonne vs mauvaise abstraction

- **Utile** : isoler un prestataire de paiement (Stripe / Adyen), une passerelle SMS ou un moteur de tarification évolutif.
- **Superflu** : créer une interface et une factory pour un simple mapper interne qui n'aura jamais deux variantes.

Appliquez la règle de trois : acceptez un peu de duplication au début et extrayez l'abstraction lorsque le motif se répète réellement.`,
        },
        {
          id: 'oop-8',
          question: 'Pourquoi privilégie-t-on généralement la composition plutôt que l\'héritage ?',
          i18n: { en: { question: 'Why is composition generally preferred over inheritance?' } },
          answer:
            'L\'héritage crée un **couplage fort à la compilation** entre la classe fille et les détails internes de la classe mère (*fragile base class problem*) : modifier une méthode parente peut casser les sous-classes de manière imprévisible, et la hiérarchie devient vite rigide.\n\nLa **composition** consiste à injecter des collaborateurs aux responsabilités précises : les comportements sont interchangeables à l\'exécution, faciles à tester isolément et combinables sans explosion de sous-classes. Réservez l\'héritage aux vraies relations « est un » respectant Liskov (ou à une hiérarchie fermée `sealed`).',
          code: `// Composition : stratégie de remise injectable et testable indépendamment
class PricingService {
  constructor(private readonly discountPolicy: DiscountPolicy) {}
  computeTotal(cart: Cart): number {
    return cart.subtotal - this.discountPolicy.calculate(cart);
  }
}`,
          language: 'typescript',
          deepDive: `# Classe abstraite vs Interface

- **Interface** : définit un contrat de capacité (\`Comparable\`, \`PaymentGateway\`), autorise l'implémentation multiple et ne porte pas d'état.
- **Classe abstraite** : partage un état protégé ou un squelette d'algorithme commun (*Template Method*) entre des classes très proches.

Dans les langages modernes (Java 8+, TypeScript), les interfaces couvrent la majorité des cas de polymorphisme.`,
        },
        {
          id: 'oop-10',
          question: 'Que recouvrent concrètement le couplage faible et la cohésion forte ?',
          i18n: { en: { question: 'What do low coupling and high cohesion mean in day-to-day code?' } },
          answer:
            'La **cohésion forte** signifie que les éléments regroupés dans une classe ou un package évoluent ensemble pour servir un même concept métier (ex. `Order` et ses règles de validation d\'état).\n\nLe **couplage faible** signifie qu\'un module interagit avec les autres via des contrats stables et minimaux (règle de **Law of Demeter** : éviter les chaînes `order.getCustomer().getAddress().getCountry()`). Résultat : modifier l\'implémentation interne d\'un module n\'oblige pas à réécrire ses appelants.',
          deepDive: `# Reconnaître un mauvais couplage en revue de code

- **Feature Envy** : une méthode manipule presque uniquement les champs d'un autre objet → déplacez la logique dans cet objet.
- **Shotgun Surgery** : ajouter un champ métier force à modifier 12 fichiers dans 4 couches → les responsabilités sont trop éclatées.`,
        },
      ],
    },
    {
      id: 'arch-patterns-gof',
      title: 'Design Patterns Utiles',
      i18n: { en: { title: 'Practical Design Patterns' } },
      questions: [
        {
          id: 'dp-7',
          question: 'Dans quels cas utiliser les patterns Strategy, Factory Method et Builder ?',
          i18n: { en: { question: 'When should you use Strategy, Factory Method, and Builder?' } },
          answer:
            '- **Strategy** : encapsule plusieurs variantes d\'un algorithme (calcul de frais de port, tri, compression) derrière une interface commune pour remplacer un long `if/else` ou `switch` évolutif.\n- **Factory Method** : délègue le choix de la classe concrète à instancier selon le contexte (ex. parseur CSV/JSON/XML selon le MIME type).\n- **Builder** : construit étape par étape un objet complexe ou immuable comportant de nombreux paramètres optionnels, évitant les constructeurs télescopiques illisibles.',
          code: `interface ShippingStrategy {
  calculate(weightKg: number): number;
}
const strategies: Record<string, ShippingStrategy> = {
  standard: { calculate: w => 4 + w * 1.2 },
  express:  { calculate: w => 12 + w * 2.5 },
};`,
          language: 'typescript',
          deepDive: `# Patterns en langages modernes

En TypeScript ou Java 21+, une **Strategy** sans état se réduit souvent à une simple fonction ou une \`Map<Type, Function>\`, et un **Builder** n'est pertinent que si l'objet a vraiment de nombreux champs optionnels (en TypeScript, un objet d'options typé \`createClient({ timeout, retries })\` suffit souvent).`,
        },
        {
          id: 'dp-5',
          question: 'Quelle est la différence entre Decorator, Proxy et Adapter ?',
          i18n: { en: { question: 'What is the difference between Decorator, Proxy, and Adapter?' } },
          answer:
            'Les trois enveloppent un objet, mais leur **intention** diffère :\n\n- **Adapter** : traduit une interface incompatible vers celle attendue par votre code (ex. adapter le SDK d\'un fournisseur tiers à votre interface `EmailSender`).\n- **Decorator** : empile dynamiquement de nouveaux comportements en conservant la même interface (ex. `BufferedInputStream` autour d\'un `FileInputStream`, ou ajout de logging/compression).\n- **Proxy** : contrôle l\'accès à l\'objet réel (lazy loading, contrôle de droits, mise en cache, gestion transactionnelle comme les proxies Spring AOP) en gardant la même interface.',
          deepDive: `# Reconnaître ces 3 patterns dans les frameworks

- **Proxy** : proxies Hibernate (lazy loading) et Spring (\`@Transactional\`, \`@Cacheable\`).
- **Decorator** : flux Java I/O, middlewares HTTP empilés.
- **Adapter** : couche anti-corruption (ACL) entre votre domaine métier et une API externe.`,
        },
        {
          id: 'dp-8',
          question: 'Comment fonctionnent les patterns Observer / Pub-Sub et Singleton, et quels sont leurs pièges ?',
          i18n: { en: { question: 'How do Observer/Pub-Sub and Singleton work, and what are their pitfalls?' } },
          answer:
            '- **Observer / Pub-Sub** : découple l\'émetteur d\'un événement de ses abonnés (RxJS, Angular Signals, Spring `ApplicationEvent`, Kafka). Pièges : fuites mémoire si un abonné ne se désinscrit pas, et flux d\'exécution difficile à tracer si des événements en déclenchent d\'autres en cascade.\n- **Singleton** : garantit une instance unique, mais un singleton écrit à la main (`getInstance()` statique) introduit un état global caché difficile à tester. Laissez votre **conteneur DI** (Spring, Angular `providedIn: \'root\'`) gérer la durée de vie singleton.',
          deepDive: `# Observer synchrone vs Pub-Sub asynchrone

Dans **Observer**, le sujet connaît directement ses observateurs (appels synchrones en mémoire). Dans **Pub-Sub** (broker de messages), producteur et consommateur ne se connaissent pas et communiquent via un canal découplé, ce qui autorise le buffering, le retry et le scaling indépendant.`,
        },
      ],
    },
    {
      id: 'arch-macro',
      title: 'Architecture Logicielle & DDD',
      i18n: { en: { title: 'Software Architecture & DDD' } },
      questions: [
        {
          id: 'arch-3',
          question: 'Comment fonctionne l\'Architecture Hexagonale (Ports & Adapters) et quand est-elle pertinente ?',
          i18n: { en: { question: 'How does Hexagonal Architecture (Ports & Adapters) work and when is it worth using?' } },
          answer:
            'L\'Architecture Hexagonale place la **logique métier au centre**, sans aucune dépendance vers le framework, la base de données ou HTTP. Le domaine expose des **Ports** (interfaces) :\n\n- **Ports primaires (entrants)** : cas d\'usage appelés par des adapters entrants (contrôleurs REST, CLI, consommateurs Kafka).\n- **Ports secondaires (sortants)** : contrats de persistance ou d\'API externe implémentés par des adapters sortants (JPA, client HTTP).\n\nElle est très rentable sur un **domaine métier riche** et durable (finance, logistique, tarification) car elle permet de tester toute la logique métier en millisecondes sans base de données. Pour un simple CRUD, une architecture en couches propre suffit.',
          deepDive: `# Clean Architecture vs Hexagonale

Les deux partagent la même règle de dépendance : **les dépendances pointent toujours vers le domaine métier**. L'Architecture Hexagonale reste plus pragmatique et moins cérémonieuse (deux zones : domaine + adapters) que la Clean Architecture à 4 cercles, qui peut vite multiplier les mappers si elle est appliquée sur un petit service.`,
        },
        {
          id: 'arch-4',
          question: 'Quels concepts du Domain-Driven Design (DDD) ont le plus d\'impact dans une équipe produit ?',
          i18n: { en: { question: 'Which Domain-Driven Design (DDD) concepts deliver the most value in a product team?' } },
          answer:
            'Les outils **stratégiques** de DDD ont généralement plus d\'impact que les patterns tactiques :\n\n- **Ubiquitous Language** : développeurs et métier utilisent exactement les mêmes termes dans les specs, le code et le schéma.\n- **Bounded Contexts** : délimiter des frontières claires où un terme a un sens précis (un « Produit » n\'a pas les mêmes attributs ni le même cycle de vie dans le Catalogue que dans la Facturation).\n\nCôté tactique : **Value Objects** immuables (`Money`, `Email`), **Aggregates** (frontière de cohérence transactionnelle) et **Domain Events** pour notifier d\'autres contextes sans couplage direct.',
          deepDive: `# Choisir la taille d'un Aggregate

Un Aggregate ne doit regrouper que les objets qui doivent respecter un **invariant strict dans la même transaction** (ex. \`Order\` et \`OrderLine\` pour garantir le montant total). Évitez les agrégats géants (\`Customer\` contenant toutes ses commandes historiques) qui créent de la contention de verrou et des chargements massifs.`,
        },
        {
          id: 'arch-1',
          question: 'Comment décider entre un monolithe modulaire et une architecture microservices ?',
          i18n: { en: { question: 'How do you decide between a modular monolith and microservices?' } },
          answer:
            'Un **monolithe modulaire** organise le code en modules métier fortement isolés (frontières strictes vérifiées par ArchUnit ou ESLint, tables séparées) tout en conservant un seul déploiement, des transactions ACID simples et un débogage trivial.\n\nLes **microservices** résolvent surtout un problème d\'**organisation et d\'échelle** : plusieurs équipes autonomes devant déployer indépendamment, ou des charges très asymétriques nécessitant un scaling/stack distinct. Ils introduisent un coût élevé : latence réseau, cohérence éventuelle, observabilité distribuée et exploitation CI/CD complexe. Commencez presque toujours par un monolithe modulaire, puis extrayez un service via le **Strangler Fig pattern** uniquement lorsqu\'une contrainte réelle apparaît.',
          deepDive: `# Le piège du monolithe distribué

Découper en microservices qui partagent la même base de données ou s'appellent en chaîne synchrone pour chaque requête cumule les inconvénients des deux mondes : le couplage d'un monolithe plus la latence et les pannes d'un système distribué.`,
        },
      ],
    },
  ],
};