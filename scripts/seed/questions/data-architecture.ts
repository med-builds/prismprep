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
      title: 'Principes de conception et encapsulation',
      i18n: {
        en: {
          title: 'Design Principles and Encapsulation',
        },
      },
      questions: [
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
          id: 'arch-v8-invariants',
          question:
            "Comment protéger les invariants d'un objet métier plutôt que multiplier les getters et setters ?",
          i18n: {
            en: {
              question:
                'How do you protect domain invariants instead of adding unrestricted getters and setters?',
            },
          },
          answer:
            "Une entité expose des opérations métier qui vérifient les transitions et conservent ses invariants. Les valeurs immuables et les constructeurs validants limitent les états impossibles. Les contraintes de base de données complètent ces protections lorsqu'un invariant concerne plusieurs écritures concurrentes.",
          example:
            "Une commande EXPÉDIÉE refuse une annulation, même si l'appel provient d'un worker plutôt que d'un contrôleur.",
          deepDive:
            "## Partir des états impossibles\n\nUn DTO transporte des données, alors qu'un objet métier peut protéger une règle. Si un client peut appeler setStatus avec n'importe quelle valeur, chaque appelant doit connaître toutes les transitions ; une nouvelle route risque de les oublier. Préférez une opération cancel() dont le contrat précise les états autorisés. Pour une valeur Money, validez montant et devise à la création, selon le domaine ; une dette peut être négative alors qu'un prix de vente ne l'est pas.\n\nUne entité a une identité ; un value object se compare par contenu. L'immuabilité facilite le partage des valeurs, mais ne résout pas la concurrence entre transactions. Deux traitements peuvent lire le même état valide et tenter chacun une mutation contradictoire. Le repository doit alors utiliser une version ou une condition atomique, la base protégeant les contraintes de cohérence.\n\n**Relance :** écrire des tests de toutes les transitions autorisées et interdites, ainsi que du conflit concurrent. Si une application se limite à afficher les lignes d'un catalogue, ne transformez pas chaque DTO en riche agrégat : la règle réelle justifie la protection.\n\n[Référence](https://learn.microsoft.com/en-us/azure/architecture/microservices/model/tactical-ddd)",
        },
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
      title: 'Patterns de conception',
      i18n: {
        en: {
          title: 'Design Patterns',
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
          id: 'arch-v8-facade',
          question:
            'Quand introduire une façade ou un service applicatif devant plusieurs composants ?',
          i18n: {
            en: {
              question:
                'When should you introduce a facade or application service over several components?',
            },
          },
          answer:
            "Une façade expose une opération cohérente et masque la coordination interne. Elle réduit le couplage des appelants ; elle ne doit pas aspirer toutes les règles métier. Une façade locale est distincte d'une API Gateway réseau.",
          example:
            'Un service passerCommande(coordonnées, lignes) orchestre stock, commande et paiement via leurs contrats.',
          deepDive:
            "## Une intention utilisateur plutôt qu'un protocole interne\n\nImaginez un contrôleur qui doit appeler cinq repositories dans un ordre précis. Un second contrôleur recopie la séquence en oubliant une validation. Une façade centrée sur l'intention métier offre un point d'entrée stable : elle orchestre le cas d'usage, délègue les calculs et ouvre la transaction adaptée. Une façade n'est pas forcément une classe générique de plus autour de chaque méthode d'un service.\n\nÉvitez de cacher les erreurs : le contrat d'une commande doit distinguer stock indisponible, paiement refusé et résultat indéterminé. Une façade peut agréger des lectures indépendantes, mais ne rend pas atomiques des écritures sur plusieurs services. Dans un système distribué, il faut expliciter délais, réponses partielles et stratégie de cohérence.\n\n**Relance :** comparez le nombre d'appels et leur ordre avant et après. Si toute la logique se retrouve dans une classe avec vingt dépendances, identifiez les capacités métier réelles. Le pattern apporte une frontière de consommation, pas la permission de créer un service omniscient.\n\n[Référence](https://learn.microsoft.com/en-us/dotnet/standard/modern-web-apps-azure-architecture/common-web-application-architectures)",
        },
        {
          id: 'arch-v8-state',
          question:
            'Comment modéliser un processus métier avec une machine à états, sans multiplier les booléens ?',
          i18n: {
            en: {
              question:
                'How do you model a business workflow as a state machine instead of many booleans?',
            },
          },
          answer:
            "Définissez les états, événements, transitions et gardes. Une transition interdite échoue sans changer l'état. Un enum et une fonction de transition suffisent souvent ; le pattern State devient utile lorsque plusieurs comportements varient selon l'état.",
          example:
            'Un ticket ouvert peut être résolu ; un ticket déjà fermé ne peut pas être résolu une seconde fois.',
          deepDive:
            "## Un événement, une transition\n\nLes booléens isOpen, isClosed et isResolved peuvent produire des combinaisons sans signification. Une liste d'états mutuellement exclusifs rend les combinaisons impossibles par construction. Dessinez OPEN → RESOLVED → CLOSED et identifiez les événements et leurs gardes, par exemple fermer uniquement une résolution validée. Le code traduit la table plutôt que la disperse entre le contrôleur et les boutons de l'interface.\n\nL'exemple TypeScript est une fonction pure : une entrée invalide lance une erreur sans modifier le ticket. Pour des transitions ayant des effets externes, séparez décision et exécution ; une version de ligne ou un UPDATE conditionnel assure que la décision porte sur l'état toujours courant. Un email doit correspondre à une transition confirmée, jamais à une transition refusée.\n\n**Relance :** ajoutez rouvrir de RESOLVED vers OPEN avec un motif obligatoire. Testez les couples état/événement valides et invalides, les répétitions et les écritures concurrentes. Une bibliothèque de workflow se justifie si les états durables, délais et reprises dépassent ce modèle simple ; elle n'est pas une condition du raisonnement.\n\n[Référence](https://www.w3.org/TR/scxml/)",
          code: "type Status = 'OPEN' | 'RESOLVED' | 'CLOSED';\ntype TicketEvent = 'resolve' | 'close';\nfunction transition(status: Status, event: TicketEvent): Status {\n  if (status === 'OPEN' && event === 'resolve') return 'RESOLVED';\n  if (status === 'RESOLVED' && event === 'close') return 'CLOSED';\n  throw new Error('Transition interdite');\n}\nconsole.log(transition('OPEN', 'resolve')); // RESOLVED",
          language: 'typescript',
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
      title: 'Architecture modulaire et domaine',
      i18n: {
        en: {
          title: 'Modular Architecture and Domain Design',
        },
      },
      questions: [
        {
          id: 'arch-v8-layers',
          question:
            'Quelle différence entre architecture en couches, MVC et découpage par fonctionnalité ?',
          i18n: {
            en: {
              question:
                'What is the difference between layered architecture, MVC, and feature-based organization?',
            },
          },
          answer:
            "Les couches séparent responsabilités techniques (présentation, application/métier, persistance). MVC organise les responsabilités de représentation et d'interaction. Le découpage vertical regroupe les éléments d'une fonctionnalité ; il peut encore contenir des couches. Une couche logique n'est pas une machine distincte.",
          example:
            "Le module commandes contient son contrôleur, ses cas d'usage et sa persistance ; le module catalogue ne partage que son contrat public.",
          deepDive:
            "## Deux axes de découpage compatibles\n\nUn classement controllers/services/repositories facilite la compréhension d'un petit projet. Dans une application importante, un changement de commande touche souvent tous ces répertoires ; grouper par domaine ou fonctionnalité rapproche les éléments qui évoluent ensemble. À l'intérieur du module, gardez la frontière entre HTTP, comportement métier et stockage lorsque ces responsabilités sont réellement distinctes.\n\nMVC répond à un autre problème : le contrôleur reçoit l'interaction, le modèle représente les données ou le comportement utile, la vue présente le résultat. Une API sans rendu HTML peut conserver une séparation contrôleur/service sans reproduire un MVC complet. En architecture en couches, une couche peut être compilée dans le même processus ; le terme tier désigne plutôt une séparation de déploiement.\n\n**Relance :** une modification de catalogue requiert-elle de modifier des services de facturation ? Si oui, vérifiez d'abord les responsabilités et contrats, pas seulement les dossiers. Testez les règles métier sans HTTP si cela est pratique et contrôlez les frontières de dépendances. N'ajoutez pas une couche qui ne fait que transmettre tous les arguments.\n\n[Référence](https://learn.microsoft.com/en-gb/azure/architecture/guide/architecture-styles/)",
        },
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
      ],
    },
    {
      id: 'arch-evolution',
      title: 'Évolution et vérification de l’architecture',
      i18n: {
        en: {
          title: 'Architecture Evolution and Verification',
        },
      },
      questions: [
        {
          id: 'arch-v8-anticorruption',
          question:
            'Comment intégrer un système historique sans contaminer le modèle métier actuel ?',
          i18n: {
            en: {
              question:
                'How do you integrate a legacy system without leaking its model into the new domain?',
            },
          },
          answer:
            'Une couche anti-corruption traduit les concepts, formats et erreurs du système externe vers le contrat métier local. Elle protège les significations, pas seulement les types ; elle peut être dans le même processus. Ne masquez pas une différence sémantique non résolue.',
          example:
            'Le legacy code P désigne payé ou provisoire selon une autre colonne : le domaine reçoit un statut explicite après validation.',
          deepDive:
            "## Traduire les concepts, pas seulement renommer les champs\n\nUn fournisseur retourne customerCode, addressLine et activeFlag. Le service local connaît ClientId, une adresse structurée et une règle d'éligibilité. Lorsque activeFlag mélange l'état du compte et des informations administratives, un mapping booléen direct pourrait autoriser une opération interdite. Documentez la correspondance, les valeurs inconnues et le propriétaire qui tranche les ambiguïtés.\n\nUne couche anti-corruption peut encapsuler le SDK, traduire les erreurs et convertir les unités. Elle ne doit pas prendre des décisions commerciales qui appartiennent au domaine. Le contrat de sortie devient stable même si la version du fournisseur change ; les tests avec des fixtures représentatives vérifient notamment les cas incomplets ou nouveaux. L'adaptateur doit distinguer une donnée invalide d'une indisponibilité réseau.\n\n**Relance :** si le système historique disparaît, la couche doit-elle rester ? Retirez-la lorsque la frontière n'a plus de raison d'être. Si deux domaines utilisent volontairement des modèles différents, conservez le contrat d'intégration plutôt que partager une structure qui force des évolutions synchronisées.\n\n[Référence](https://learn.microsoft.com/en-us/azure/architecture/patterns/anti-corruption-layer)",
        },
        {
          id: 'arch-v8-cqrs',
          question:
            "Quelle différence entre CQRS, Event Sourcing et un simple historique d'audit ?",
          i18n: {
            en: {
              question:
                'What is the difference between CQRS, Event Sourcing, and an audit history?',
            },
          },
          answer:
            "CQRS sépare les modèles de commande et de lecture, éventuellement dans la même base. Event Sourcing conserve les événements métier comme source de vérité pour reconstruire l'état. Un journal d'audit trace des changements sans être nécessairement la source de vérité. Ces choix sont indépendants.",
          example:
            "Un catalogue peut disposer d'une vue de lecture optimisée sans reconstruire tous les produits depuis un journal événementiel.",
          deepDive:
            "## Séparer les besoins avant les infrastructures\n\nSupposez une billetterie qui vérifie l'invariant de capacité à l'écriture et sert une vue agrégée des spectacles en lecture. Une requête SQL ou une vue peut suffire. CQRS devient pertinent si les modèles de lecture et de mutation évoluent réellement différemment ; une projection asynchrone introduit alors une fenêtre de retard que l'interface doit comprendre. CQRS ne nécessite ni bus ni deux bases.\n\nAvec Event Sourcing, les événements stockés (PlaceRéservée, RéservationAnnulée) constituent le passé faisant autorité, et une projection en déduit l'état courant. Il faut gérer évolution des schémas, version de flux, reconstruction et compatibilité des anciens événements. Un journal d'audit auxiliaire ne fournit pas automatiquement cette reconstruction. À la différence d'une base d'état ordinaire, supprimer ou modifier des événements historiques a des implications sur les projections et obligations de conservation.\n\n**Relance :** si la vue indique encore une place disponible alors qu'elle vient d'être vendue, la commande doit vérifier l'état autoritatif. Ne retenez l'architecture complexe que si le gain de modèle, d'échelle ou de reconstitution justifie ce coût.\n\n[Référence](https://learn.microsoft.com/en-us/azure/architecture/patterns/cqrs)",
        },
        {
          id: 'arch-v8-testing-boundaries',
          question:
            'Comment vérifier que les frontières architecturales et les contrats restent utiles avec le temps ?',
          i18n: {
            en: {
              question: 'How do you test architecture boundaries and contracts over time?',
            },
          },
          answer:
            "Associez des tests de comportement, des tests d'intégration aux frontières I/O et quelques vérifications de dépendances explicites. Les tests doivent observer le contrat réel, pas chaque méthode privée. Une frontière utile rend le changement plus sûr sans obliger à tout simuler.",
          example:
            "Tester un calcul de remise sans serveur ; tester séparément que le repository PostgreSQL protège l'unicité ; vérifier que le domaine n'importe pas de contrôleur HTTP.",
          deepDive:
            "## Les tests protègent des risques différents\n\nUn test unitaire d'une politique de prix donne une réponse rapide à plusieurs cas métier, sans démarrer un réseau. Un test du repository avec une vraie base contrôle les contraintes, le mapping, la transaction et les erreurs de concurrence ; un mock qui retourne toujours true ne le remplace pas. Un test de parcours complet vérifie que ces pièces coopèrent malgré le routage et l'identité.\n\nPour une architecture modulaire, définissez seulement les dépendances interdites qui protègent un objectif : pas d'import d'un adaptateur HTTP dans le domaine ; pas d'accès direct au repository privé d'un autre module. Une règle automatique ou une revue ciblée détecte une violation avant qu'elle se propage. Un test de contrat réutilisé sur plusieurs implémentations vérifie leurs garanties observables avec le même scénario.\n\n**Relance :** que faire si une extraction casse cinquante tests alors que le comportement est identique ? Cherchez les assertions sur les appels internes et les mocks détaillés. Gardez celles qui protègent un effet réel, et réécrivez celles qui figeaient la structure interne.\n\n[Référence](https://learn.microsoft.com/en-us/dotnet/standard/modern-web-apps-azure-architecture/common-web-application-architectures)",
        },
        {
          id: 'arch-v8-strangler',
          question:
            'Comment moderniser un monolithe progressivement avec le Strangler Fig plutôt que tout réécrire ?',
          i18n: {
            en: {
              question:
                'How do you modernize a monolith incrementally with Strangler Fig instead of a full rewrite?',
            },
          },
          answer:
            "Identifiez des capacités isolables, routez progressivement leurs demandes vers la nouvelle implémentation, migrez leurs données et retirez l'ancien chemin après vérification. Le routage temporaire et la compatibilité sont des coûts assumés jusqu'à la fin de la migration.",
          example:
            "Extraire la recherche de produits en premier : lectures faciles à comparer, tandis que les commandes restent dans l'ancien système.",
          deepDive:
            "## Réduire le périmètre de chaque bascule\n\nUne réécriture complète oblige à reproduire simultanément toutes les règles implicites. Le Strangler Fig introduit un nouveau chemin pour une capacité définie, derrière un point de routage stable, tandis que le reste continue sur l'ancien. Commencez par une fonctionnalité avec peu d'invariants transverses et un contrat observable, documentez qui possède les données et les effets externes.\n\nPour une recherche, comparez passivement les résultats avec des requêtes représentatives. Pour l'enregistrement d'une commande, ne dupliquez pas aveuglément l'effet dans les deux systèmes. Préparez la migration des données, un mécanisme de réconciliation et une autorité d'écriture unique pendant chaque étape ; un rollback de routage ne rembobine pas automatiquement les données écrites dans le nouveau stockage. Testez cette situation avant l'ouverture au trafic.\n\n**Relance :** fixez des critères mesurables avant de retirer l'ancien chemin : résultats compatibles, erreurs acceptables, données réconciliées et reprise testée. Supprimez le routeur et les adaptateurs temporaires devenus inutiles, plutôt que conserver deux architectures indéfiniment.\n\n[Référence](https://learn.microsoft.com/en-us/azure/architecture/patterns/strangler-fig)",
        },
        {
          id: 'arch-v8-adr',
          question:
            "Comment documenter une décision d'architecture avec un ADR et savoir quand la réviser ?",
          i18n: {
            en: {
              question:
                'How do you record an architectural decision in an ADR and know when to revisit it?',
            },
          },
          answer:
            "Un ADR décrit le contexte, les options écartées, la décision, ses conséquences et son statut. Il documente les raisons à l'époque, sans prétendre qu'elles restent toujours valides. Une nouvelle décision peut remplacer l'ancienne en préservant l'historique.",
          example:
            "Choisir un monolithe modulaire tant qu'une équipe unique possède toutes les capacités et que les objectifs de disponibilité sont atteints.",
          deepDive:
            "## Une décision liée à des contraintes vérifiables\n\nLa phrase « on utilise des microservices » ne précise ni le problème résolu ni le coût. Un ADR court peut indiquer : une seule équipe, besoin de livrer en deux semaines, transactions fortes entre commande et facturation. Options : monolithe modulaire, services séparés ; décision : monolithe modulaire, avec modules propriétaires et tests de dépendances. Conséquences : déploiement commun accepté ; extraction possible si les frontières restent nettes.\n\nNotez aussi les incertitudes et le déclencheur d'une révision. Par exemple, une capacité de recherche devient le goulot mesuré et nécessite un déploiement indépendant ; une nouvelle ADR examine alors l'extraction et ses coûts. Une mesure qui contredit l'hypothèse mérite une discussion, pas une migration automatique.\n\n**Relance :** présentez un ADR en entretien en expliquant une option rejetée et la conséquence négative que vous acceptez. Un document utile rend la décision compréhensible et peut être contredit par des faits. Il n'est pas un long inventaire de technologies ni une exigence pour un simple renommage de variable.\n\n[Référence](https://docs.aws.amazon.com/prescriptive-guidance/latest/architectural-decision-records/adr-process.html)",
        },
      ],
    },
  ],
};
