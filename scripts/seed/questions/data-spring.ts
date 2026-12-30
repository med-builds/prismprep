import type { InterviewCategory } from '@core/models/interview.models';

export const springCategory: InterviewCategory = {
  id: 'spring',
  title: 'Spring Boot',
  color: 'background: var(--mat-sys-primary); color: var(--mat-sys-on-primary)',
  description: 'IoC, configuration, MVC, JPA, transactions, sécurité et tests',
  i18n: {
    en: {
      title: 'Spring Boot',
      description: 'IoC, configuration, MVC, JPA, transactions, security and tests',
    },
  },
  sections: [
    {
      id: 'sp-core',
      title: 'Cœur, Configuration & Injection',
      i18n: {
        en: {
          title: 'Core, Configuration & Dependency Injection',
        },
      },
      questions: [
        {
          id: 'sp-v3-ioc',
          question: "Qu'est-ce que le conteneur IoC et quel est le cycle de vie d'un bean ?",
          i18n: {
            en: {
              question: 'What is the IoC container and the lifecycle of a bean?',
            },
          },
          answer:
            'Le conteneur Spring instancie les beans à partir de définitions, injecte les dépendances puis applique les post-processeurs et callbacks d’initialisation. Il gère ensuite leur cycle de vie (dont la destruction des singletons). Le scope singleton est une instance par définition et conteneur ; prototype crée une instance à chaque demande.',
          example:
            "Un service singleton ne doit pas stocker l'identité de la requête dans un champ mutable.",
          deepDive:
            "## Ce que contrôle réellement le conteneur\n\nUne définition de bean décrit comment obtenir un objet, ses dépendances et son scope. L'ApplicationContext les rassemble, résout l'injection, instancie les beans selon leurs règles, appelle les callbacks d'initialisation et applique les BeanPostProcessors (qui peuvent notamment créer un proxy). Un callback de destruction est invoqué à la fermeture du scope géré. Il ne faut pas utiliser `new` pour recréer un service censé bénéficier de ce conteneur.\n\nSingleton signifie une instance par définition dans un conteneur, pas une instance globale pour tout processus. Un service singleton doit gérer correctement les appels concurrents et ne pas conserver l'utilisateur courant dans un champ mutable. Un prototype est recréé lorsqu'il est demandé, mais son injection dans un singleton se produit normalement une fois. Utilisez `ObjectProvider` ou un proxy de scope si une nouvelle instance est vraiment nécessaire. Le conteneur ne gère pas complètement la destruction des prototypes.\n\n**Cas :** un bean qui initialise une connexion à un fournisseur externe doit exposer un échec clair et gérer sa fermeture ; il ne doit pas effectuer un travail réseau long dans chaque constructeur de contrôleur.\n\n[Référence](https://docs.spring.io/spring-framework/reference/core/beans/definition.html)",
        },
        {
          id: 'sp-2',
          question:
            "Pourquoi privilégier l'injection par constructeur plutôt que @Autowired sur un champ ?",
          i18n: {
            en: {
              question: 'Why prefer constructor injection over field injection with @Autowired?',
            },
          },
          answer:
            "L'injection par constructeur rend les dépendances explicites et facilite l'instanciation en test sans conteneur. Un seul constructeur Spring n'a pas besoin de @Autowired. Des champs final empêchent la réaffectation, sans garantir l'immuabilité des objets.",
          code: "@Service\npublic class InvoiceService {\n    private final InvoiceRepository repository;\n    private final PaymentGateway gateway;\n\n    // @Autowired implicite lorsqu'il n'y a qu'un seul constructeur\n    public InvoiceService(InvoiceRepository repository, PaymentGateway gateway) {\n        this.repository = repository;\n        this.gateway = gateway;\n    }\n}",
          language: 'java',
          deepDive:
            "## Une dépendance doit correspondre à un besoin réel\n\nAvec l'injection par constructeur, le champ repository peut être final et un service ne peut pas être créé normalement sans ses collaborateurs essentiels. Spring résout les dépendances par type et qualificateurs ; s'il y a plusieurs implémentations candidates, `@Qualifier` ou `@Primary` peut préciser le contrat. Une seule signature de constructeur n'exige généralement pas `@Autowired`.\n\nUn test de `PricingService` doit exprimer la règle tarifaire : instanciez le service avec un collaborateur contrôlé et vérifiez le résultat. Ne démarrez pas tout Spring si le test n'a pas besoin du conteneur. Au contraire, un test d'intégration est pertinent pour vérifier la résolution réelle des beans, transactions et sécurité.\n\nUn graphe cyclique entre services A et B est souvent le symptôme d'une responsabilité mal placée. Masquer le cycle par une injection de champ ou `@Lazy` ne le corrige pas. Ne créez pas non plus une interface par classe : une abstraction se justifie par des variantes ou une frontière testable, pas par l'injection elle-même.\n\n[Référence](https://docs.spring.io/spring-framework/reference/core/beans/definition.html)",
          example: 'Un InvoiceService reçoit un faux PaymentGateway dans un test unitaire.',
        },
        {
          id: 'sp-14',
          question:
            "Qu'apporte Spring Boot par rapport au framework Spring classique et comment fonctionne l'auto-configuration ?",
          i18n: {
            en: {
              question:
                'What does Spring Boot add on top of Spring Framework and how does auto-configuration work?',
            },
          },
          answer:
            'Spring fournit IoC, AOP, MVC et l’accès aux données. Spring Boot assemble des starters et applique des configurations conditionnelles selon classpath, propriétés et beans. AutoConfiguration.imports est pris en charge dès Boot 2.7 ; Boot 3 ne découvre plus les auto-configurations via la clé EnableAutoConfiguration de spring.factories.',
          deepDive:
            "## Pourquoi un starter produit-il certains beans ?\n\nUn starter est d'abord un ensemble cohérent de dépendances. Une auto-configuration est du code de configuration candidat, activé par des conditions : classe présente, propriété, type de web application, absence ou présence de bean, etc. À partir de Boot 2.7 les candidats peuvent être déclarés dans `AutoConfiguration.imports` ; Boot 3 a abandonné leur découverte via l'ancienne clé dans `spring.factories`.\n\nSi le starter JDBC et un pilote sont présents, Boot peut configurer une DataSource selon propriétés et conditions. Un `@Bean DataSource` utilisateur peut provoquer le retrait de l'auto-configuration correspondante si elle prévoit `@ConditionalOnMissingBean`. Il ne désactive pas automatiquement toute la configuration Spring. Le rapport de conditions (`--debug` ou point Actuator exposé de manière contrôlée) explique le choix.\n\n**Diagnostic :** une bibliothèque importée introduit un second type de client ou une option inattendue. Inspectez les conditions positives/négatives et la dépendance transitive avant d'exclure une auto-configuration complète. Préférez la propriété ou l'override officiellement prévus, puis testez le profil réel.\n\n[Référence](https://docs.spring.io/spring-boot/reference/features/developing-auto-configuration.html)",
          example:
            'Un starter web et Tomcat présent sur le classpath déclenchent la configuration MVC par défaut.',
        },
        {
          id: 'sp-9',
          question:
            'Comment gérez-vous la configuration externalisée et les profils entre dev, staging et production ?',
          i18n: {
            en: {
              question:
                'How do you manage externalized configuration and profiles across environments?',
            },
          },
          answer:
            "Le même artefact peut être configuré par propriétés, profils, variables d'environnement et sources externes. @ConfigurationProperties regroupe les paramètres typés ; les contraintes et @Validated permettent de rejeter les valeurs invalides au démarrage.",
          code: '@Validated\n@ConfigurationProperties(prefix = "app.catalog")\npublic record CatalogClientProperties(@NotNull Duration timeout) {\n    public CatalogClientProperties {\n        if (timeout != null && (timeout.isNegative() || timeout.isZero())) {\n            throw new IllegalArgumentException("timeout doit être positif");\n        }\n    }\n}\n// À enregistrer avec @ConfigurationPropertiesScan ou @EnableConfigurationProperties.\n// app.catalog.timeout=2s',
          language: 'java',
          deepDive:
            "## Le même artefact, une configuration différente\n\nÉvitez de recompiler une application uniquement pour changer une adresse ou un timeout. Les propriétés peuvent provenir de fichiers, variables d'environnement, arguments ou sources externes ; Spring Boot définit une priorité de résolution. Les profils sélectionnent des documents/beans adaptés, mais ne sont pas un mécanisme de gestion des secrets à eux seuls.\n\nRegroupez les paramètres d'une intégration dans `@ConfigurationProperties`. Préférez `Duration` à un entier dont l'unité reste implicite ; ajoutez `@NotNull` et une vérification d'une durée positive, par exemple dans un constructeur. La contrainte standard Jakarta `@Positive` vise des nombres et ne valide pas directement Duration. Activez le binding avec le mécanisme de scan/enregistrement approprié.\n\nUn secret de production doit provenir d'un gestionnaire de credentials ou source sécurisée ; n'imprimez pas un objet contenant le secret via `toString()`, même en debug. Testez le démarrage avec propriété manquante, durée invalide et valeur d'environnement prioritaire. Une erreur de configuration doit échouer clairement plutôt que provoquer une panne tardive.\n\n[Référence](https://docs.spring.io/spring-boot/reference/features/external-config.html)",
          example:
            'Une configuration app.catalog.timeout=2s devient Duration.ofSeconds(2). Zéro ou une durée négative sont refusés ; une propriété absente est rejetée par @NotNull lorsque la validation est configurée.',
        },
        {
          id: 'sp-11',
          question:
            'Comment fonctionne Spring AOP et pourquoi un appel interne (self-invocation) contourne-t-il @Transactional ou @Cacheable ?',
          i18n: {
            en: {
              question:
                'How does Spring AOP work and why does self-invocation bypass @Transactional or @Cacheable?',
            },
          },
          answer:
            "Spring AOP utilise des proxies JDK ou de classe selon la configuration. En mode proxy, une invocation externe passe par l'intercepteur ; un appel this.method() dans le bean cible n'y passe pas. @Transactional, @Async et @Cacheable sont concernés.",
          deepDive:
            "## Le proxy n'est pas le bean cible\n\nSpring AOP peut créer un proxy JDK (interfaces) ou de classe selon la configuration. Une invocation sur la référence du proxy exécute les intercepteurs appropriés : transaction, cache, méthode sécurisée, etc., puis la méthode cible. Dans la cible, `this.process()` ne passe généralement pas par le proxy et ne crée donc pas la frontière attendue. Des méthodes finales et certaines visibilités/modes de proxy imposent d'autres limites ; ne généralisez pas un cas à tous les modes.\n\nExemple : un service importe dix commandes avec `this.saveInNewTransaction()`. Annoter cette méthode `REQUIRES_NEW` ne suffit pas en mode proxy. Si l'isolation indépendante est nécessaire, placez la sauvegarde dans un bean distinct invoqué par le premier service ou utilisez une frontière transactionnelle explicite via `TransactionTemplate`. Le tissage AspectJ est une stratégie différente.\n\nNe contournez pas chaque problème avec une injection de soi-même. Faites un test de rollback montrant que l'échec d'une étape laisse ou non la transaction précédente, selon le contrat voulu. Il détecte un proxy ignoré beaucoup mieux qu'un test d'annotations.\n\n[Référence](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html)",
          example:
            "saveBoth appelle this.saveOne annotée : une propagation REQUIRES_NEW attendue sur saveOne n'est pas déclenchée par ce proxy.",
        },
      ],
    },
    {
      id: 'sp-web-data',
      title: 'Web, JPA & Transactions',
      i18n: {
        en: {
          title: 'Web, JPA & Transactions',
        },
      },
      questions: [
        {
          id: 'sp-v3-mvc',
          question: 'Que se passe-t-il entre une requête HTTP et la réponse dans Spring MVC ?',
          i18n: {
            en: {
              question: 'What happens between an HTTP request and the response in Spring MVC?',
            },
          },
          answer:
            'Dans Spring MVC, DispatcherServlet demande à HandlerMapping de trouver le handler, puis HandlerAdapter résout les arguments (corps, paramètres), déclenche la validation si configurée et invoque le contrôleur. Le résultat passe par les gestionnaires de retour et convertisseurs HTTP selon le type ; les exceptions peuvent être traitées par des HandlerExceptionResolver.',
          example:
            'POST /orders reçoit un DTO validé, le service crée la commande, le contrôleur renvoie 201 avec Location.',
          deepDive:
            "## Le trajet d'une requête\n\nUne demande HTTP passe d'abord par le conteneur web et les filtres (sécurité, observabilité, etc.). Le DispatcherServlet utilise des HandlerMappings pour sélectionner le contrôleur, puis un HandlerAdapter réalise la résolution des arguments, binding/validation et l'invocation. Des HttpMessageConverters traduisent les corps compatibles (par exemple JSON vers DTO, retour DTO vers JSON). Un HandlerExceptionResolver peut transformer l'exception en réponse appropriée.\n\nNi le contrôleur ni le convertisseur ne doivent être la source d'autorité d'une vente ou d'une permission. Dans `POST /orders`, validez la structure de la demande au bord, transmettez au service l'identité authentifiée et faites respecter les invariants dans la transaction/calcul métier. Retournez un résultat HTTP cohérent, par exemple 201 et Location pour une création.\n\n**Diagnostic :** distinguez 404 (route inexistante ou ressource absente), 400 (parsing/validation), 401/403 (sécurité) et 500 (défaut serveur). Un breakpoint dans le contrôleur ne s'active pas si la requête est rejetée par un filtre ou le binding.\n\n[Référence](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-servlet.html)",
        },
        {
          id: 'sp-17',
          question:
            'Comment structurer une API REST Spring Boot avec validation et gestion globale des erreurs ?',
          i18n: {
            en: {
              question:
                'How do you structure validation and global error handling in a Spring Boot REST API?',
            },
          },
          answer:
            'Une API Spring MVC valide des DTO à la frontière avec Jakarta Validation et @Valid. La couche service décide des règles métier. Centralisez les erreurs avec @RestControllerAdvice et ProblemDetail (Spring Framework 6+), en évitant les détails sensibles.',
          code: '@RestControllerAdvice\npublic class ApiExceptionHandler {\n    @ExceptionHandler(OrderNotFoundException.class)\n    ProblemDetail handleNotFound(OrderNotFoundException ex) {\n        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, "Cette commande est introuvable.");\n        problem.setTitle("Commande introuvable");\n        return problem;\n    }\n}',
          language: 'java',
          deepDive:
            "## Trois niveaux qui ne se substituent pas\n\nLa validation Jakarta sur un DTO teste des contraintes locales (champ obligatoire, quantité positive). Une règle de disponibilité ou d'appartenance nécessite l'identité, l'état courant et souvent une transaction. Une contrainte SQL protège toutes les voies d'écriture. Effectuer un SELECT de disponibilité au contrôleur ne suffit pas face aux requêtes concurrentes.\n\nUn `@RestControllerAdvice` crée un contrat stable pour les exceptions connues, par exemple `ProblemDetail` avec statut et détails publics. Ne copiez pas automatiquement `exception.getMessage()` dans la réponse : le message peut citer une requête SQL ou une donnée interne. Distinguez validation syntaxique, conflit d'état et absence ; prévoyez un format d'erreurs par champ si le client doit les présenter près de la saisie.\n\nTestez un JSON illisible, une quantité invalide, une ressource absente, un conflit d'unicité et un échec imprévu. Le client doit obtenir le statut et problème attendus ; les diagnostics internes restent dans des logs corrélés et assainis. Les contrôles frontend ne remplacent aucun de ces niveaux.\n\n[Référence](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html)",
          example:
            'Une commande vide reçoit une erreur de validation ; une ressource absente peut recevoir 404 et un problème métier explicite.',
        },
        {
          id: 'sp-v3-jpa-state',
          question: "Quels sont les états d'une entité JPA et le rôle du contexte de persistance ?",
          i18n: {
            en: {
              question: 'What are the states of a JPA entity and the persistence context?',
            },
          },
          answer:
            'Une entité JPA est nouvelle (new), gérée (managed), détachée (detached) ou supprimée (removed). Le contexte de persistance maintient une identité par type et ID ; les changements des entités gérées sont synchronisés au flush. Une entité détachée n’est plus suivie ; merge copie son état dans une instance gérée et retourne cette instance.',
          example:
            'Dans une transaction, modifier un Order managed peut suffire : le commit déclenche le flush.',
          deepDive:
            "## Identité et synchronisation du contexte\n\nAprès `persist(order)`, l'entité nouvelle est gérée ; SQL peut être émis immédiatement ou au flush selon la stratégie. Un `find` du même id dans un contexte où l'entité est déjà gérée peut réutiliser l'instance. Modifier une propriété d'un objet géré suffit généralement à produire la mise à jour lors de la synchronisation, sans `save` systématique. `flush` envoie des écritures mais n'est pas `commit` : le rollback peut encore les annuler.\n\nAprès la fermeture du contexte ou `detach`, les mutations de l'instance détachée ne sont pas automatiquement suivies. `merge(detached)` copie l'état dans une instance gérée qui peut être différente ; utilisez la valeur renvoyée si vous devez continuer le travail dans le contexte. Évitez de fusionner des graphes détachés construits directement à partir de demandes HTTP non contrôlées.\n\n**Test :** modifiez une commande gérée, effectuez flush/clear, relisez et vérifiez la valeur. Dans un second cas, détachez avant la modification et constatez qu'elle n'a pas été persistée. Faites ce test sur une vraie transaction et n'assimilez pas identité Java et identité persistante.\n\n[Référence](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2)",
        },
        {
          id: 'sp-v3-associations',
          question:
            "Comment choisir le chargement, le cascade et orphanRemoval d'une association JPA ?",
          i18n: {
            en: {
              question:
                'How do you choose fetch mode, cascade, and orphan removal for JPA associations?',
            },
          },
          answer:
            'FetchType.EAGER impose le chargement, LAZY est une indication que le fournisseur peut ne pas respecter. Cascade propage une opération de cycle de vie ; orphanRemoval supprime l’enfant retiré d’une association propriétaire appropriée. Les trois décisions dépendent du domaine.',
          example:
            "Une OrderLine appartient à une commande ; le produit partagé n'en fait pas partie et ne doit pas être supprimé en cascade.",
          deepDive:
            "## Trois décisions indépendantes\n\n`FetchType.EAGER` impose que l'association soit chargée selon le contrat, pas qu'une seule jointure SQL soit utilisée ; LAZY est une indication que le fournisseur peut ne pas respecter. Un mapping many-to-one EAGER peut donc produire des chargements non souhaités. Une cascade propage une opération de cycle de vie, tandis que orphanRemoval supprime un enfant retiré d'une association privée compatible (OneToOne ou OneToMany).\n\nUne commande possède ses lignes ; supprimer une ligne peut justifier orphanRemoval. Le produit référencé par la ligne existe indépendamment et ne doit pas être supprimé lorsqu'une commande disparaît. Pour une relation bidirectionnelle, maintenez les deux côtés en mémoire et identifiez le côté qui porte la relation en base ; une modification du seul côté inverse n'est pas suffisante.\n\nLe choix de fetch d'une requête dépend de son usage (liste DTO, détail avec articles, mise à jour). Testez SQL et conservation du produit partagé lors d'une suppression. Évitez `CascadeType.ALL` par défaut, qui mélange création, fusion et suppression sans tenir compte de la durée de vie métier.\n\n[Référence](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2)",
        },
        {
          id: 'sp-10',
          question: 'Comment fonctionne @Transactional (propagation, rollback, lecture seule) ?',
          i18n: {
            en: {
              question: 'How does @Transactional work (propagation, rollback rules, readOnly)?',
            },
          },
          answer:
            "En mode proxy, @Transactional délimite la transaction selon sa propagation. REQUIRED rejoint une transaction existante ; REQUIRES_NEW en ouvre une indépendante. Par défaut, RuntimeException et Error déclenchent le rollback. readOnly est un indice d'optimisation, pas une garantie de routage ni de refus des écritures.",
          deepDive:
            "## Frontière transactionnelle et propagation\n\n`REQUIRED` rejoint une transaction existante ou en ouvre une. `REQUIRES_NEW` suspend la transaction externe et utilise une transaction indépendante, dont le commit peut survivre au rollback externe ; cela peut nécessiter une connexion supplémentaire et provoquer une attente si le pool est saturé. `NESTED`, lorsque supporté (souvent via savepoints JDBC), garde une transaction physique avec une frontière de rollback partielle.\n\nEn mode proxy Spring, une annotation prise en charge lors d'un appel extérieur délimite la transaction. Un appel interne dans le même objet ne traverse pas cette frontière. Par défaut classique, RuntimeException et Error entraînent rollback, contrairement à certaines checked exceptions ; les règles sont configurables (y compris les options récentes de rollback global). Si une exception est capturée et ignorée, il faut vérifier le statut transactionnel plutôt que supposer un rollback. `readOnly` est un indice, pas forcément une interdiction des écritures.\n\nTestez la persistance réelle après succès et échec. Placez la transaction autour des invariants DB, sans conserver inutilement un verrou pendant un appel externe ; un effet réseau déjà exécuté n'est pas annulé par le rollback.\n\n[Référence](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html)",
          example:
            'Un service qui modifie une commande puis lance une RuntimeException annule normalement ses écritures dans la même transaction.',
        },
        {
          id: 'sp-v3-optimistic',
          question: "Comment éviter l'écrasement concurrent d'une mise à jour avec @Version ?",
          i18n: {
            en: {
              question: 'How does @Version prevent lost concurrent updates?',
            },
          },
          answer:
            'Une propriété @Version permet au fournisseur JPA de vérifier une version attendue à la mise à jour. Si une autre transaction a déjà modifié la ligne versionnée, le flush ou commit peut échouer par OptimisticLockException. Traduisez ce conflit en recharge/confirmation ou reprenez seulement une opération sûre.',
          example:
            "Deux personnes modifient simultanément le statut d'une même commande : la seconde reçoit un conflit plutôt que d'effacer la première.",
          deepDive:
            "## Détection d'une écriture périmée\n\nUne entité versionnée dispose d'un attribut `@Version`. Deux transactions lisent la version 4. A change le statut et confirme la version suivante ; l'écriture de B basée sur la version 4 ne correspond plus. Le fournisseur détecte le conflit et peut lever une `OptimisticLockException` lors de la fusion, du flush ou du commit selon le cas. La simple présence d'un champ nommé version n'est pas la même garantie.\n\nLe client doit pouvoir arbitrer une modification concurrente : rechargez et montrez la valeur nouvelle, ou réessayez seulement une intention commutative/encore valide. Un retry systématique de la dernière représentation complète peut écraser les changements du premier client. Pour l'API, un ETag fort et If-Match peuvent porter le contrat jusqu'au client.\n\nLes mises à jour SQL/JPQL bulk peuvent contourner le mécanisme automatique du contexte et le versionnage attendu. Testez deux transactions distinctes avec une vraie base, puis vérifiez la valeur gagnante et la réponse au perdant. Le verrou optimiste ne dispense pas de contraindre l'unicité ou les invariants entre plusieurs entités.\n\n[Référence](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2)",
        },
        {
          id: 'sp-20',
          question:
            "Qu'est-ce que le problème N+1 en JPA / Hibernate et comment le corriger proprement ?",
          i18n: {
            en: {
              question:
                'What is the JPA/Hibernate N+1 query problem and how do you fix it cleanly?',
            },
          },
          answer:
            "Le N+1 survient lorsque l'accès à une association charge une requête supplémentaire par entité. Selon le besoin, choisissez une projection, une jointure fetch, un EntityGraph ou un batch fetch. Vérifiez le plan et le nombre de requêtes ; un EntityGraph ne promet pas toujours une seule requête.",
          code: 'public interface OrderRepository extends JpaRepository<Order, Long> {\n    @EntityGraph(attributePaths = {"items"})\n    List<Order> findByCustomerId(Long customerId);\n}',
          language: 'java',
          deepDive:
            "## Identifier ce que le mapping exécute\n\nLire vingt commandes puis parcourir leurs articles peut déclencher une lecture initiale et une requête supplémentaire par commande à cause du chargement d'associations. Le problème est le nombre réel de requêtes et leur latence cumulée, non la présence du mot LAZY. EAGER partout peut créer d'autres surchargements, car EAGER n'impose pas une jointure unique.\n\nPour un tableau ne nécessitant que le total et l'id, une projection DTO peut être plus efficace que charger un graphe. Pour un détail, une jointure fetch ou un EntityGraph adapté indique les données nécessaires ; un fournisseur reste libre de sa stratégie. Charger plusieurs collections par une seule jointure peut multiplier les lignes. Paginer directement une collection join fetch peut produire des difficultés de cardinalité et de pagination selon l'implémentation.\n\nUne alternative consiste à paginer les identifiants des commandes selon un tri stable puis à charger les associations du lot, en reconstituant l'ordre. Testez avec diverses cardinalités, mesurez les requêtes et la taille des résultats, puis vérifiez que les clients ne déclenchent pas du chargement caché pendant la sérialisation.\n\n[Référence](https://jakarta.ee/specifications/persistence/3.2/jakarta-persistence-spec-3.2)",
          example:
            'Afficher 20 commandes avec leurs articles après une requête initiale peut produire des requêtes additionnelles.',
        },
        {
          id: 'sp-v4-restclient',
          question:
            'Comment appeler un service tiers avec RestClient sans bloquer indéfiniment votre application ?',
          i18n: {
            en: {
              question:
                'How do you call a third-party service with RestClient without waiting indefinitely?',
            },
          },
          answer:
            'Dans une application Spring MVC, injectez le RestClient.Builder fourni par Boot et configurez le client HTTP réellement utilisé : temps de connexion et de lecture, URL de base et conversion des erreurs. Adaptez les budgets au délai global de la requête.',
          example:
            'Configurez 500 ms de connexion et 2 s de lecture pour un client catalogue, puis traitez séparément l’échec réseau et les statuts 4xx/5xx. Ces délais ne remplacent pas un budget global d’appel.',
          deepDive:
            "## Donner un budget global aux appels distants\n\nDans un service MVC impératif, `RestClient` utilise une fabrique de requêtes HTTP sous-jacente ; connexion, acquisition d'une connexion et lecture peuvent avoir des timeouts distincts. La configuration disponible dépend de la fabrique choisie et de la version de Boot. Réutilisez un client configuré et définissez des délais compatibles avec le temps total de la requête, plutôt qu'un nouveau client ni un timeout arbitraire par appel.\n\nSi une API de recherche répond avec 503 transitoire, un retry borné peut être acceptable pour une lecture idempotente ; un paiement qui expire peut avoir réussi côté fournisseur. Dans ce cas, réconciliez la tentative avec son identifiant au lieu de créer une autre. Traduisez les erreurs vers un résultat métier et conservez le statut utile sans exposer de détails internes.\n\nTestez avec un serveur contrôlé, y compris connexion lente, réponse lente, corps incorrect et statut d'erreur. Un MockRestServiceServer vérifie bien le contrat de requête/réponse, mais ne valide pas toutes les caractéristiques du transport réel. Observez latence et taux d'échec par fournisseur ; n'attendez pas dans une transaction DB si l'ordre métier permet de séparer les opérations.\n\n[Référence](https://docs.spring.io/spring-framework/reference/7.0/integration/rest-clients.html)",
          code: '// Dans un composant recevant le RestClient.Builder de Spring Boot\nvar factory = new JdkClientHttpRequestFactory(\n    HttpClient.newBuilder()\n        .connectTimeout(Duration.ofMillis(500))\n        .build());\nfactory.setReadTimeout(Duration.ofSeconds(2));\nvar catalog = builder.baseUrl("https://catalog.example.test")\n    .requestFactory(factory)\n    .build();',
          language: 'java',
        },
      ],
    },
    {
      id: 'sp-prod',
      title: 'Sécurité, Tests & Exploitation',
      i18n: {
        en: {
          title: 'Security, Testing & Operations',
        },
      },
      questions: [
        {
          id: 'sp-12',
          question:
            'Comment fonctionne la chaîne de filtres Spring Security pour une API stateless ?',
          i18n: {
            en: { question: 'How does the Spring Security filter chain work for a stateless API?' },
          },
          answer:
            "SecurityFilterChain configure l'authentification et l'autorisation HTTP. Une API bearer-only peut utiliser STATELESS et désactiver CSRF si le navigateur n'envoie pas de credentials ambiants. Configurez JWT (émetteur, audience, clés), CORS et permissions de ressources ; un token valide n'autorise pas toute action.",
          code: '@Bean\nSecurityFilterChain api(HttpSecurity http) throws Exception {\n    return http.cors(Customizer.withDefaults())\n        .csrf(AbstractHttpConfigurer::disable) // API exclusivement Bearer\n        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))\n        .authorizeHttpRequests(a -> a\n            .requestMatchers("/admin/**").hasAuthority("SCOPE_admin")\n            .anyRequest().authenticated())\n        .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))\n        .build();\n}\n// Propriétés Spring Boot :\n// spring.security.oauth2.resourceserver.jwt.issuer-uri=https://issuer.example\n// spring.security.oauth2.resourceserver.jwt.audiences=my-api\n// SCOPE_admin suppose un JWT émis avec le scope admin.\n// Contrôler aussi les permissions par ressource côté service.',
          language: 'java',
          deepDive:
            "## Authentifier puis autoriser\n\nLe filtre bearer extrait l'access token et le fournisseur JWT le valide via un JwtDecoder. La signature doit correspondre à une clé et un algorithme autorisés ; issuer, durée et audience attendue sont vérifiés selon la configuration. Le convertisseur transforme les claims attendus en autorités, par exemple `scope` vers `SCOPE_...` dans la configuration standard. Un rôle personnalisé demande une conversion explicitement définie.\n\nLa chaîne HTTP peut autoriser des routes selon scopes et identité, mais `authenticated()` ne vérifie pas que la commande appartient à l'appelant. Le service ou repository doit utiliser l'identité vérifiée et l'autorisation sur l'objet. Ne faites pas confiance à un `userId` du corps. Une erreur 401 indique une authentification absente/invalide, 403 un refus d'une permission, selon le contrat.\n\nPour une API exclusivement bearer, STATELESS évite une session d'authentification ; CSRF doit toujours être réévalué si des credentials ambiants tels que des cookies sont introduits. CORS est un contrôle navigateur distinct. Testez un JWT valide pour une autre audience, un scope manquant et l'accès à une ressource d'autrui, pas uniquement un cas de succès.\n\n[Référence](https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html)",
          example:
            'Un JWT valide sans scope admin reçoit 403 sur /admin/**. Un JWT avec le mauvais aud reçoit 401. Pour GET /orders/42, une authentification valide ne suffit pas : le service vérifie également le propriétaire.',
        },
        {
          id: 'sp-19',
          question: 'Quelle stratégie de tests appliquez-vous dans un projet Spring Boot ?',
          i18n: {
            en: {
              question: 'What testing strategy do you use in a Spring Boot project?',
            },
          },
          answer:
            'Testez la logique métier sans Spring, les contrôleurs avec un slice MVC, et les repositories/transactions avec un slice JPA ou une vraie base via Testcontainers. Un test complet vérifie les interactions entre frontières. Choisissez les périmètres selon le risque.',
          code: '// Spring Boot 4 + Testcontainers 2 (org.testcontainers.postgresql.PostgreSQLContainer).\n// Aligner la version majeure PostgreSQL sur celle de production.\n// Hypothèse : l\'entité Order possède une référence UNIQUE et\n// un constructeur Order(String externalRef).\n@DataJpaTest\n@Testcontainers\n@AutoConfigureTestDatabase(replace = Replace.NONE)\nclass OrderRepositoryTest {\n    @Container @ServiceConnection\n    static PostgreSQLContainer pg =\n        new PostgreSQLContainer("postgres:16-alpine");\n\n    @Autowired OrderRepository repository;\n\n    @Test\n    void rejectsDuplicateReference() {\n        repository.saveAndFlush(new Order("ref-42"));\n        assertThrows(DataIntegrityViolationException.class,\n            () -> repository.saveAndFlush(new Order("ref-42")));\n    }\n}',
          language: 'java',
          deepDive:
            "## Tester par frontière, sans ralentir chaque test\n\nUn test unitaire instancie une règle de remise et vérifie ses entrées/sorties sans conteneur. Un test MVC contrôle URL, statut, JSON, validation et sécurité avec un contexte ciblé ; un test JPA vérifie mapping, requêtes, contraintes et flush. Pour les spécificités PostgreSQL (NULL, contraintes, isolation), utilisez la vraie base en conteneur de test plutôt qu'un dialecte différent supposé compatible. Un test de bout en bout couvre quelques parcours critiques.\n\nLes annotations de slice chargent un contexte sélectionné, pas l'intégralité de l'application. `@SpringBootTest` permet une intégration plus large ; ne l'utilisez pas systématiquement si une assertion métier pure suffit. Testcontainers et `@ServiceConnection` simplifient certaines configurations de connexion en Boot compatible, mais ne remplacent pas les données de test ni une assertion réelle. Vérifiez les imports correspondant à la version Boot.\n\n**Cas :** une commande doit être unique dans son tenant. Testez la contrainte via une vraie DB, puis le mapping HTTP du conflit. Le rollback automatique de certains tests peut masquer les erreurs qui n'apparaissent qu'au commit ; forcez flush/commit dans un test dédié lorsqu'il s'agit précisément de vérifier cette frontière.\n\n[Référence](https://docs.spring.io/spring-boot/reference/testing/)",
          example:
            'Un test PostgreSQL vérifie une contrainte unique et un rollback que des mocks ne reproduisent pas.',
        },
        {
          id: 'sp-18',
          question:
            'Comment rendre un service Spring Boot observable et prêt pour Kubernetes avec Actuator ?',
          i18n: {
            en: {
              question:
                'How do you make a Spring Boot service observable and Kubernetes-ready with Actuator?',
            },
          },
          answer:
            'Actuator expose les indicateurs de santé et les métriques selon la configuration. Les groupes de probes Kubernetes, activables par management.endpoint.health.probes.enabled=true, utilisent par défaut /actuator/health/liveness et /actuator/health/readiness. L’échec liveness peut provoquer un redémarrage ; readiness retire le Pod des cibles prêtes.',
          deepDive:
            "## Trois états différents : vivant, prêt, démarré\n\nUne liveness répond si le processus peut continuer : un échec entraîne potentiellement un redémarrage par l'orchestrateur. Une readiness indique si le pod peut recevoir du trafic. Une startup probe donne une chance aux démarrages lents avant le contrôle régulier. Liveness ne doit généralement pas dépendre d'une base externe temporairement indisponible, sinon tous les pods peuvent redémarrer en cascade.\n\nActuator fournit des groupes d'état et métriques. Les routes par défaut Kubernetes sont `/actuator/health/liveness` et `/actuator/health/readiness` lorsque les probes sont activées. Vérifiez leur disponibilité sur le port réellement utilisé par la probe ; si un port de gestion séparé est accessible alors que le serveur applicatif ne répond pas, on peut lire un état trompeur. La readiness peut inclure seulement les dépendances qui rendent le service inutilisable.\n\nCréez une panne contrôlée de dépendance et vérifiez trafic, récupération et nombre de redémarrages. N'exposez pas des endpoints d'administration ou des détails sensibles sans contrôle. Reliez mesures de latence, erreurs et disponibilité aux objectifs utilisateurs.\n\n[Référence](https://docs.spring.io/spring-boot/reference/actuator/endpoints.html)",
          example:
            'Une base momentanément indisponible ne doit pas faire redémarrer tous les pods en cascade.',
        },
        {
          id: 'sp-v4-http-security-test',
          question:
            'Comment prouver qu’un endpoint Spring Boot protège les commandes privées à travers les couches ?',
          i18n: {
            en: {
              question:
                'How do you prove a Spring Boot endpoint protects private orders across layers?',
            },
          },
          answer:
            'Sur un test d’intégration, créez deux identités et deux commandes. Appelez le même chemin avec aucun token, un token invalide, le propriétaire et un autre utilisateur. Attendez 401, 200 et le refus attendu (403 ou 404) selon le contrat.',
          example:
            'La lecture GET /orders/42 par le propriétaire retourne 200 ; par un autre compte 403 ou 404 suivant la politique. Vérifiez aussi l’absence de données dans la réponse refusée.',
          deepDive:
            "## Vérifier l'accès négatif, pas uniquement le filtre\n\nCréez deux utilisateurs A et B et deux commandes. A avec le scope approprié lit sa commande ; A demandant l'identifiant de B reçoit 403 ou 404 suivant la politique. Un JWT absent ou invalide est refusé avec 401, un utilisateur valide sans le scope est refusé. Testez aussi liste et pagination : une lecture filtrée par propriétaire doit s'appliquer à tous les chemins, pas uniquement GET par id.\n\nLes outils `jwt()` de Spring Security Test peuvent installer une identité de test et ses autorités dans MockMvc. Ils sont utiles pour tester l'autorisation, mais ne prouvent pas que la signature, issuer, expiration et audience d'un vrai token sont validés. Un test d'intégration du décodeur avec une clé contrôlée couvre ces exigences distinctes.\n\nPour vérifier l'ownership en profondeur, utilisez la vraie couche de service et repository et des données de test distinctes, pas un mock qui retourne toujours 403. Contrôlez aussi modification et suppression non autorisées, et l'absence de fuite de données dans le corps d'erreur. Le backend ne doit jamais prendre le propriétaire fourni par le client pour la vérité.\n\n[Référence](https://docs.spring.io/spring-security/reference/servlet/test/mockmvc/oauth2.html)",
        },
      ],
    },
  ],
};
