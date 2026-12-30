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
            "## Un axe de variation ne justifie pas une hiérarchie\n\nImaginez tarification avec remises saisonnières et plusieurs transporteurs. Une sous-classe par combinaison (`ChristmasExpressPricing`, `ChristmasStandardPricing`, etc.) multiplie les classes et mélange deux responsabilités. En composant un service avec une stratégie de remise et une règle de livraison, chaque variation peut être testée indépendamment ; une fonction fournie au constructeur peut parfois suffire plutôt qu'une hiérarchie de stratégies.\n\nL'héritage reste pertinent quand un sous-type respecte véritablement le contrat du type de base et partage une structure durable. Une classe abstraite permet état et squelette de comportement communs, mais les sous-classes deviennent dépendantes des détails protégés. Modifier la classe mère peut avoir des conséquences sur toutes les variantes. Une interface expose un contrat sans imposer cette dépendance d'état.\n\n**Cas :** si ajouter un nouveau transporteur exige de modifier toutes les remises, la frontière est probablement mal placée. Comparez les deux conceptions par une évolution concrète, le nombre de branches et la facilité de tests. Ne remplacez pas trois lignes simples par huit interfaces uniquement pour « appliquer la composition ».\n\n[Référence](https://dev.java/learn/language/oop/inheritance/polymorphism/)",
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
            "## Tester les propriétés promises par le contrat\n\nSi un type `WritableStore` promet que `save(record)` réussit pour un enregistrement valide (hors échec de stockage prévu), une implémentation en lecture seule qui jette toujours UnsupportedOperationException n'est pas substituable selon ce contrat. Les consommateurs devraient dépendre de `ReadStore` lorsqu'ils lisent uniquement, et de `WritableStore` quand ils ont besoin d'écrire. Un sous-type peut raffiner le résultat, mais pas imposer une nouvelle précondition incompatible avec les appelants existants.\n\nDéfinissez un test de contrat réutilisable : écriture d'une valeur valide puis lecture selon la règle d'identité ; erreur pour valeur invalide ; comportement si clé déjà présente. Exécutez la suite pour l'implémentation mémoire et réelle. Vérifiez aussi postconditions, erreurs documentées et invariants, pas uniquement la compatibilité des signatures.\n\nAttention aux exemples célèbres rectangle/carré : le problème dépend du contrat des méthodes mutables, pas du nom mathématique des classes. Une hiérarchie d'objets immuables peut respecter un autre contrat. Discutez toujours les garanties observables plutôt que réciter un slogan SOLID.\n\n[Référence](https://dev.java/learn/language/oop/inheritance/polymorphism/)",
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
            "## Un changement métier devrait rester local\n\nUn module cohésif contient des règles qui évoluent pour la même raison. Si la règle « une commande expédiée ne peut plus être annulée » figure dans trois contrôleurs, un worker et une requête SQL différente, le changement de statut implique plusieurs corrections et un risque de divergence. Regroupez l'invariant dans le comportement métier et faites vérifier les contraintes persistantes au bon niveau.\n\nUn couplage n'est pas uniquement le nombre d'imports : dépendre de la structure interne d'un DTO fournisseur, de l'ordre des appels d'une autre classe ou de champs de table partagés augmente les effets d'une modification. Un contrat étroit protège les consommateurs des détails qui varient. Il n'est pas souhaitable d'ajouter un wrapper vide autour de chaque dépendance stable.\n\nPour évaluer, choisissez une modification réaliste (nouvelle transition ou changement fournisseur), repérez quels fichiers et tests changent, puis comparez une refactorisation. Un découpage cohérent facilite le diagnostic et ne doit pas introduire des indirections inutiles. Le but reste la règle fiable et lisible.\n\n[Référence](https://learn.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/architectural-principles)",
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
            'SOLID regroupe responsabilité unique (SRP), ouverture à l’extension/fermeture à la modification (OCP), substitution de Liskov (LSP), ségrégation des interfaces (ISP), inversion des dépendances (DIP). Appliquez-les aux variations et responsabilités réelles : une interface par classe n’est pas une preuve de bonne architecture.',
          deepDive:
            "## SOLID appliqué à une petite fonctionnalité\n\nConsidérez une validation de commande, un calcul tarifaire et l'appel à un prestataire de paiement. La responsabilité ne se mesure pas au nombre de méthodes : séparez ce qui change pour des raisons indépendantes. Une politique de tarif peut être étendue sans modifier les règles stables. Un adaptateur de paiement respecte le contrat commun ; les clients dépendent d'une capacité ciblée plutôt que d'une interface qui expose des opérations qu'ils n'utilisent pas.\n\nLe principe d'inversion des dépendances protège les règles de haut niveau des détails d'infrastructure : un service métier peut déclarer une frontière de paiement et recevoir son adaptateur. Pour une simple fonction de conversion locale, introduire une interface et une factory sans autre implémentation ni besoin de frontière ajoute de la complexité. Un conditionnel lisible pour deux cas stables peut être préférable à un registre de plugins.\n\nDéterminez le changement attendu (nouveau prestataire, règle fiscale) et ajoutez des tests de comportement. Regardez si la conception proposée rend ce changement plus sûr et réduit les régressions. SOLID guide l'analyse ; il n'oblige pas à abstraire tout code.\n\n[Référence](https://learn.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/architectural-principles)",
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
            "## Refactoriser sans modifier la règle observable\n\nSi deux contrôleurs appliquent directement une remise, un premier test caractérise le comportement existant (montant normal, bornes, arrondi, erreur). Extraire le calcul commun dans une fonction/service métier puis remplacer chaque appel par ce point unique limite la duplication. Vérifiez les différences involontaires : montants, permissions, format des erreurs, transactions et performance.\n\nNe mélangez pas le déplacement de code avec un changement de règles non demandé. Un commit de refactoring vérifiable peut conserver exactement le contrat public, puis un second commit améliore une règle documentée. Si les deux implémentations historiques divergent, clarifiez la règle avant de supprimer l'une d'elles : la duplication apparente peut représenter deux besoins.\n\nAprès extraction, évaluez la nouvelle frontière : le code est-il plus simple à lire et à tester ? Une abstraction qui expose les dix conditions internes aux appelants n'est pas un gain. Évitez de multiplier les mappers, suffixes ou services vides. Exécutez les tests de comportement et, pour une optimisation, comparez les traces et métriques du même scénario.\n\n[Référence](https://martinfowler.com/books/refactoring.html)",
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
          code: "type ShippingMode = 'standard' | 'express';\ninterface ShippingStrategy {\n  calculate(weightKg: number): number; // résultat en centimes\n}\nconst strategies: Record<ShippingMode, ShippingStrategy> = {\n  standard: { calculate: w => Math.round(400 + w * 120) },\n  express: { calculate: w => Math.round(1200 + w * 250) },\n};\nconsole.log(strategies.standard.calculate(2)); // 640\n// Hypothèse : weightKg est contrôlé à la frontière.",
          language: 'typescript',
          deepDive:
            "## Trois problèmes, trois solutions possibles\n\nStrategy choisit un comportement (calcul du port selon poids). Factory Method délègue un point de création d'objet à une variante, alors qu'une simple factory statique peut suffire si cette variation est fermée. Builder rend la construction progressive d'une valeur plus lisible et permet des validations avant de produire un objet valide. Ce ne sont pas trois noms interchangeables pour une classe qui instancie un autre objet.\n\nEn Java moderne, `Function<Order, Money>` peut être une stratégie si le contrat fonctionnel est suffisant ; un `Supplier<Client>` peut encapsuler une création paresseuse. Pour plusieurs champs réellement nécessaires, un constructeur de record avec validation peut être plus simple qu'un builder. Un builder mutable n'élimine pas automatiquement les données invalides, et son usage concurrent n'est pas garanti.\n\n**Relance :** ajoutez un mode de livraison express qui change uniquement le calcul. Une Strategy est justifiée si la règle varie indépendamment et doit être testée ; une factory ne résout pas la sélection algorithmique à elle seule. Choisissez la solution minimale qui protège le contrat, puis testez chaque comportement.\n\n[Référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/function/Supplier.html)",
          example:
            'Strategy : choisir le calcul d’expédition à 640 centimes pour 2 kg en mode standard ; Factory Method : laisser une classe spécialisée créer son parseur ; Builder : assembler une requête avec options.',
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
            "## Observer l'intention, pas seulement la forme du wrapper\n\nUn SDK email expose `sendVendor(payload)` ; un Adapter implémente `EmailSender.send(message)` en traduisant types et erreurs vers ce contrat. Un Decorator implémentant aussi EmailSender ajoute une métrique ou une fonctionnalité complémentaire autour d'un autre EmailSender ; un Proxy contrôle l'accès à la cible (autorisation, chargement paresseux ou interception). Tous peuvent avoir une référence vers un délégué, mais l'intention diffère.\n\nUne couche de cache peut être décrite comme proxy si elle contrôle l'accès à la ressource, ou comme decorator si elle ajoute un comportement ; le vocabulaire n'est pas un invariant technique. Les proxies Spring illustrent l'interception d'appels. Une chaîne de wrappers peut rendre le flux et l'ordre des erreurs opaques : déclarez clairement les contrats, délais et effets.\n\nTestez la traduction des DTO pour un adapter, la préservation des résultats et l'ordre des effets pour un decorator, et les refus/accès effectifs pour un proxy. Ne réinstanciez pas le SDK à chaque appel si son cycle de vie est géré ailleurs. Utilisez les abstractions du framework déjà disponibles lorsqu'elles couvrent le besoin.\n\n[Référence](https://learn.microsoft.com/en-us/azure/architecture/patterns)",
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
            'Observer notifie des abonnés d’un sujet et exige de gérer leur durée de vie. Pub/Sub découple producteurs et abonnés par un canal, avec garanties dépendant du transport. Singleton limite l’instanciation dans un périmètre ; évitez l’état mutable global et les dépendances cachées. Aucun de ces motifs n’implique une livraison durable.',
          deepDive:
            "## Notifier localement ou communiquer entre producteurs indépendants\n\nDans Observer, un sujet informe des abonnés de ses changements. En local, l'appel peut être synchrone et un listener lent retarde le producteur ; il faut aussi retirer les listeners ou gérer leur durée de vie. Pub/Sub découple via un canal et peut autoriser plusieurs consommateurs indépendants. Les garanties d'ordre, persistance, replay et redelivery dépendent du broker ; Redis Pub/Sub n'est pas un journal durable.\n\nSingleton définit l'unicité d'une instance dans un périmètre choisi. Un bean Spring singleton existe par conteneur/définition, pas forcément par JVM entière. Un singleton mutable partagé peut introduire des courses et empêcher l'isolation des tests ; préférez la gestion de cycle de vie par injection plutôt qu'un accès global statique dispersé.\n\n**Cas :** après commit d'une commande, notifier un autre service via un outbox et un broker adapté si la livraison doit survivre à une panne. En revanche un événement UI local ne justifie pas une infrastructure distribuée. Testez abonnements, désabonnement, effet en cas d'erreur, livraison manquée et duplication selon la frontière réelle.\n\n[Référence](https://learn.microsoft.com/en-us/azure/architecture/patterns/publisher-subscriber)",
          example:
            'Observer : un événement local met à jour une vue. Pub/Sub : les services reçoivent un signal de publication. Singleton DI : un client HTTP partagé, sans état mutable de l’utilisateur courant.',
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
            "## Une frontière se justifie par un changement concret\n\nUn service de commande appelle directement un SDK de paiement. Si les objets d'erreur et DTO de ce SDK se propagent à toute l'application, changer de fournisseur peut imposer des modifications partout. Un port étroit tel que `authorize(amount, attemptId)` exprime les besoins métier ; un adaptateur traduit erreur, mapping et protocole. Les tests de contrat vérifient que l'adaptateur respecte les garanties annoncées au service.\n\nPour une fonction locale de formatting ou une bibliothèque stable qui ne franchit pas cette frontière, un wrapper systématique qui reproduit exactement tous les paramètres peut compliquer et ne protège pas de changement utile. Réutilisez l'API native lorsqu'elle convient ; créez une frontière quand un risque d'évolution, une intégration I/O ou un invariant en bénéficie.\n\nComparez la conception actuelle et la proposition avec un cas fournisseur indisponible, une modification de contrat ou un second usage. Le refactoring doit réduire les endroits qui changent et améliorer la vérification, pas déplacer le code dans des dossiers plus sophistiqués.\n\n[Référence](https://martinfowler.com/articles/refactoring-dependencies.html)",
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
            "## Garder le domaine indépendant de l'extérieur\n\nDans une architecture ports/adapters, un port entrant expose une capacité de l'application (créer une commande), un port sortant exprime un besoin du cas d'usage (charger le stock ou réserver le paiement). HTTP, stockage et fournisseur externe sont des adaptateurs qui traduisent leurs propres protocoles vers ces contrats. Le domaine ne dépend pas directement des bibliothèques d'UI ou d'infrastructure qui peuvent évoluer.\n\nPar exemple, une commande doit contenir au moins une ligne et respecter une réservation. Testez cette règle en instanciant le cas d'usage avec des dépendances contrôlées ; un test distinct vérifie que l'adaptateur PostgreSQL préserve l'invariant en concurrence. Le port ne doit pas reproduire tous les détails SQL ni accepter le DTO complet d'un fournisseur : son contrat est centré sur l'intention.\n\nUne architecture en couches directe peut être suffisante pour un CRUD sans règles riches. Évitez les interfaces et use cases identiques qui ne font que transmettre une méthode. Introduisez la séparation lorsque règles, testabilité ou intégrations indépendantes en tirent un bénéfice observable.\n\n[Référence](https://alistair.cockburn.us/hexagonal-architecture)",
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
            'DDD relie langage partagé et bounded context (frontière où un modèle métier a un sens cohérent), puis value objects, agrégats et événements de domaine. Un value object est défini par ses valeurs ; un agrégat protège un ensemble d’invariants via sa racine. Il ne faut pas charger tout le graphe métier.',
          deepDive:
            "## Le modèle vient du vocabulaire et des invariants métier\n\nUn bounded context délimite la signification d'un modèle : une `Commande` du contexte vente n'a pas forcément le même cycle de vie que l'expédition ou la facturation. Une entité a une identité durable ; un value object est défini par ses valeurs et comporte ses invariants (montant + devise). Un agrégat porte une frontière de cohérence transactionnelle autour de sa racine, pas la totalité du graphe lié en base.\n\nDans `Order`, lignes et total peuvent nécessiter une modification cohérente ; le compte client n'a pas besoin d'être chargé avec toutes ses commandes. Un événement de domaine exprime un fait passé (OrderConfirmed), mais la façon dont il est persisté/diffusé dépend des garanties nécessaires. Une frontière logique de contexte ne doit pas être convertie automatiquement en service réseau.\n\nCommencez par un dictionnaire et des scénarios réels : « quand une commande peut-elle être annulée ? », « qui possède la référence du paiement ? ». Testez les invariants au niveau du domaine et de la transaction. N'ajoutez ni CQRS, ni event sourcing, ni microservices sans besoin démontré.\n\n[Référence](https://learn.microsoft.com/en-us/azure/architecture/microservices/model/tactical-ddd)",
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
            "## Déploiement et autonomie, pas taille du code\n\nUn monolithe modulaire peut déployer une seule application tout en isolant ses domaines par des contrats internes et règles de dépendances. Les microservices séparent les déploiements, données et responsabilités opérationnelles ; une équipe peut évoluer ou dimensionner un service indépendamment si ses frontières le permettent. Cette autonomie se paie par latence réseau, pannes partielles, contrats versionnés, observabilité distribuée et cohérence entre stockages.\n\nUne petite équipe qui modifie ensemble catalogue et commande gagne souvent à commencer avec un monolithe bien modulé. Si la recherche exige une capacité très différente ou une disponibilité autonome, extraire le module peut devenir pertinent, à condition de mesurer les besoins et maîtriser le trafic. Plusieurs services qui partagent les mêmes tables et doivent être déployés ensemble forment un système distribué couplé, pas des unités autonomes.\n\nDocumentez la motivation de chaque frontière : charge, équipe, sécurité, déploiement, données, panne. Testez le comportement si une dépendance est lente ou indisponible. Gardez une stratégie d'évolution progressive et choisissez la séparation la moins coûteuse qui atteint ces objectifs.\n\n[Référence](https://martinfowler.com/articles/microservices.html)",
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
            "## Une frontière de module doit avoir un propriétaire clair\n\nPour une boutique, catalogue possède les informations produit, commande possède l'engagement d'achat, paiement possède les tentatives et statuts du prestataire. Une commande garde son prix historique, pas un prix courant recalculé par un autre module. Définissez les invariants transactionnels avant d'imposer des frontières réseau : si deux modules doivent modifier ensemble les mêmes données à chaque action, la séparation mérite d'être revue.\n\nDans un monolithe modulaire, commencez par des packages/API explicites, pas un accès libre aux repositories des autres modules. Un contrat interne expose les capacités nécessaires et n'annonce pas les détails de stockage. Un test d'architecture peut vérifier les importations interdites, tandis qu'un test métier garantit le résultat. Des services séparés deviennent intéressants si l'autonomie de déploiement, les contraintes ou la charge le justifient.\n\nPour une extraction, analysez données historiques, appels synchrones, pannes et déploiement indépendant ; prévoyez une transition compatible. Ne copiez pas automatiquement toute la base ni n'ajoutez un bus juste pour l'apparence distribuée.\n\n[Référence](https://learn.microsoft.com/en-us/azure/architecture/microservices/model/microservice-boundaries)",
        },
      ],
    },
  ],
};
