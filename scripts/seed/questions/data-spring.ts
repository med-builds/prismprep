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
      title: 'Cœur, configuration et injection',
      i18n: {
        en: {
          title: 'Core, Configuration and Dependency Injection',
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
          id: 'sp-v8-beans',
          question:
            'Comment déclarer un bean et choisir entre plusieurs implémentations injectables ?',
          i18n: {
            en: {
              question:
                'How do you declare a bean and choose between multiple injectable implementations?',
            },
          },
          answer:
            '@Component permet la détection d’une classe par component scanning ; @Bean déclare explicitement un objet retourné par une méthode de configuration. L’injection sélectionne les candidats compatibles par type. @Qualifier restreint les candidats et @Primary désigne un candidat préféré pour une injection unique.',
          example:
            'Un service d’envoi utilise EmailSender et SmsSender implémentant NotificationSender. Préciser le canal par qualificateur évite de dépendre d’un choix implicite du conteneur.',
          deepDive:
            "## Déclarer explicitement les frontières\n\nUn bean annoté @Component n'est enregistré que si sa classe entre dans le périmètre de scan ou si elle est importée autrement. @Service et @Repository sont des spécialisations utiles pour identifier les responsabilités ; @Bean permet d'intégrer un objet d'une bibliothèque ou de choisir sa configuration sans modifier sa classe. Un constructeur reçoit les dépendances résolues par Spring ; quand deux implémentations conviennent, une injection unique peut devenir ambiguë.\n\n@Qualifier précise une caractéristique parmi les beans compatibles, par exemple email. @Primary convient pour désigner une implémentation par défaut ; cela ne supprime pas les autres candidats d'une injection de collection. Pour choisir dynamiquement selon une valeur utilisateur, modélisez cette décision dans la logique métier plutôt que demander répétitivement au conteneur de deviner le bean.\n\nUne méthode @Bean accepte également des dépendances en paramètres. Avec @Configuration(proxyBeanMethods = false), préférez cette forme plutôt que des appels directs entre méthodes @Bean, qui sont alors des appels Java ordinaires. Un bean singleton ne doit pas conserver de données propres à chaque requête dans des champs mutables partagés. Testez le service en lui passant une implémentation de test ; puis vérifiez séparément le câblage réel du contexte.\n\n[Référence](https://docs.spring.io/spring-framework/reference/core/beans/annotation-config/autowired-qualifiers.html)",
          code: 'interface Sender { void send(String body); }\n@Service\nclass NotificationService {\n    private final Sender sender;\n    NotificationService(@Qualifier("email") Sender sender) {\n        this.sender = sender;\n    }\n    void notifyUser(String body) { sender.send(body); }\n}\n// Un bean compatible doit porter le qualifier "email".',
          language: 'java',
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
      id: 'sp-web',
      title: 'Spring MVC et API HTTP',
      i18n: {
        en: {
          title: 'Spring MVC and HTTP APIs',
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
          id: 'sp-v8-filters',
          question: 'Quand utiliser un Filter Servlet, un HandlerInterceptor MVC ou Spring AOP ?',
          i18n: {
            en: {
              question:
                'When should you use a Servlet Filter, an MVC HandlerInterceptor, or Spring AOP?',
            },
          },
          answer:
            'Un filtre Servlet agit autour de la chaîne HTTP en amont du DispatcherServlet. Un HandlerInterceptor MVC intervient autour d’un handler sélectionné. Spring AOP intercepte des appels de méthodes sur des beans proxifiés. Utilisez Spring Security pour l’authentification et l’autorisation HTTP, plutôt qu’un intercepteur MVC artisanal.',
          example:
            'Un identifiant de corrélation concerne tout échange HTTP (filtre) ; un besoin lié au contrôleur peut utiliser un interceptor ; une transaction métier autour d’un service relève d’AOP.',
          deepDive:
            "## Situer le besoin dans le parcours d'exécution\n\nLe filtre appartient au pipeline Servlet : il peut envelopper une requête ou réponse et s'exécuter même pour des ressources qui ne sont pas traitées comme des contrôleurs MVC, selon son mapping. Une mesure de temps HTTP globale ou une corrélation d'observabilité devrait généralement s'appuyer sur l'instrumentation existante avant d'ajouter un filtre. Un HandlerInterceptor connaît le handler choisi et expose notamment preHandle, postHandle et afterCompletion. preHandle peut arrêter la chaîne MVC, mais postHandle n'est pas une garantie que la réponse puisse encore être modifiée : elle peut déjà avoir été écrite.\n\nSpring AOP intervient sur les appels qui traversent un proxy de bean ; il ne possède pas nécessairement une requête HTTP. Cela convient à des préoccupations transversales de la couche service, par exemple la transaction. Un appel interne au même objet ne passe pas par le proxy.\n\nNe choisissez pas un HandlerInterceptor comme frontière de sécurité générale : l'interprétation de chemins peut différer des mappings attendus. La chaîne Spring Security intervient plus tôt dans les filtres et fournit les contrôles d'authentification/autorisation adaptés. Pour les traitements asynchrones Servlet, vérifiez également les redispatches et le cycle de vie des contextes ; une exécution logique ne correspond pas toujours à un seul passage d'intercepteur.\n\n[Référence](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-servlet/handlermapping-interceptor.html)",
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
          id: 'sp-v8-validation',
          question:
            'Comment distinguer la validation d’un corps JSON et celle des paramètres d’un contrôleur Spring MVC ?',
          i18n: {
            en: {
              question:
                'How do you distinguish JSON body validation from controller parameter validation in Spring MVC?',
            },
          },
          answer:
            '@Valid sur @RequestBody active la validation du DTO. Les contraintes directement sur les paramètres, comme @Min, relèvent de la validation de méthode MVC, intégrée depuis Spring Framework 6.1. Les erreurs peuvent relever de MethodArgumentNotValidException ou HandlerMethodValidationException. Les invariants métier et contraintes concurrentes restent côté service/base.',
          example:
            'Un corps avec quantité égale à 0 ou un paramètre limit égal à 500 doit être refusé avant le traitement de la commande, avec une erreur exploitable par le client.',
          deepDive:
            "## Valider au bon endroit, sans dupliquer les garanties\n\nSpring MVC convertit d'abord le JSON en objet Java via un convertisseur de message ; un JSON malformé peut donc échouer avant même les contraintes de validation. Sur un DTO, @NotBlank refuse notamment les chaînes composées uniquement d'espaces. @Valid cascade vers les propriétés imbriquées lorsque celles-ci sont annotées. La validation de paramètres comme @RequestParam @Min(1) est différente : sur Spring Framework 6.1 et versions suivantes, le contrôleur peut utiliser la validation intégrée MVC sans annotation @Validated au niveau de la classe, qui activerait sinon une approche basée sur proxy.\n\nUne réponse d'erreur doit distinguer un champ manquant, une valeur invalide et une règle métier non satisfaite. Un @RestControllerAdvice peut harmoniser les erreurs via ProblemDetail et traiter les exceptions de validation, sans exposer de traces ni valeurs confidentielles. Une validation de DTO ne prouve pas une disponibilité de stock ou l'unicité d'un email : une autre transaction peut changer ces données après lecture. La base doit imposer les invariants concurrentiels que le service traduit en résultat métier.\n\nTestez un JSON invalide, les limites inclusives et exclusives, une valeur omise et une valeur métier impossible. Vérifiez le statut HTTP et le champ associé, pas seulement la présence d'un message d'erreur.\n\n[Référence](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-validation.html)",
          code: 'record CreateOrder(@NotBlank String sku, @Positive int quantity) {}\n@RestController\nclass OrdersController {\n    @PostMapping("/orders")\n    ResponseEntity<Void> create(@Valid @RequestBody CreateOrder order) {\n        // Le service métier est appelé ici dans l’application réelle.\n        return ResponseEntity.accepted().build();\n    }\n}',
          language: 'java',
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
      id: 'sp-web-data',
      title: 'Persistance JPA et transactions',
      i18n: {
        en: {
          title: 'JPA Persistence and Transactions',
        },
      },
      questions: [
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
          id: 'sp-v8-repositories',
          question:
            'Comment choisir entre requêtes dérivées, @Query et Specifications avec Spring Data JPA ?',
          i18n: {
            en: {
              question:
                'How do you choose derived queries, @Query and Specifications in Spring Data JPA?',
            },
          },
          answer:
            'Les méthodes dérivées traduisent leur nom en requête sur les propriétés de l’entité. @Query définit explicitement un JPQL ou SQL natif. Specification combine dynamiquement des prédicats via Criteria API. Choisissez la forme la plus simple qui rend la requête compréhensible et testable ; liez les paramètres au lieu de concaténer du SQL.',
          example:
            'findByCustomerIdAndStatus suffit pour deux critères fixes ; plusieurs filtres optionnels peuvent être composés par Specification plutôt que des dizaines de variantes de méthodes.',
          deepDive:
            "## Passer du contrat du repository à la requête réelle\n\nSpring Data analyse des noms tels que findByCustomerIdAndStatus et résout les chemins de propriétés de l'entité. Ces méthodes sont lisibles pour des critères simples ; un nom très long indique souvent que la requête mérite une forme explicite. @Query est approprié lorsque JPQL exprime directement une jointure, une projection ou un agrégat. JPQL vise les entités et propriétés, tandis qu'une requête SQL native dépend du schéma physique et du dialecte.\n\nPour une recherche avec filtres facultatifs, Specification permet de composer des prédicats plutôt que de créer toutes les combinaisons de méthodes. Le repository doit étendre JpaSpecificationExecutor ; les prédicats doivent respecter le type des propriétés, traiter correctement null et conserver les restrictions obligatoires (par exemple le propriétaire ou le tenant). Une requête dynamique n'est pas une autorisation dynamique permettant au client de choisir librement des champs ou opérateurs.\n\nLes paramètres liés évitent de construire une chaîne SQL à partir d'une valeur utilisateur. Pour le tri, utilisez une liste de propriétés autorisées si l'API expose un paramètre de tri. Vérifiez les résultats, le SQL réellement produit, le plan d'exécution et le nombre de requêtes en intégration. Un repository comme couche d'abstraction ne rend pas une recherche automatiquement indexée.\n\n[Référence](https://docs.spring.io/spring-data/jpa/reference/jpa/specifications.html)",
          code: 'interface Orders extends JpaRepository<Order, Long> {\n    List<Order> findByCustomerIdAndStatus(long customerId, OrderStatus status);\n}\n// Order doit exposer les propriétés customerId et status.',
          language: 'java',
        },
        {
          id: 'sp-v8-pagination',
          question:
            'Quand choisir Page, Slice ou une pagination par curseur avec Spring Data JPA ?',
          i18n: {
            en: {
              question:
                'When should you choose Page, Slice or cursor pagination in Spring Data JPA?',
            },
          },
          answer:
            'Page fournit résultats et métadonnées de total, souvent avec un COUNT supplémentaire. Slice fournit notamment hasNext sans demander le total. Pour un parcours profond, une pagination keyset utilise les dernières valeurs d’un tri stable comme point de reprise. Bornez la taille et départagez les égalités par un identifiant unique.',
          example:
            'Pour un fil de commandes, Slice de 20 éléments suffit si le client affiche « plus ». Un export profond peut utiliser un curseur (createdAt, id) au lieu d’un OFFSET croissant.',
          deepDive:
            "## Choisir les métadonnées dont l'utilisateur a besoin\n\nUn écran qui doit afficher le numéro de page et le total peut demander Page. Le moteur peut éviter un count dans certains cas, mais cette information a un coût potentiel. Slice ne calcule pas le total et peut lire un élément supplémentaire afin de savoir si une suite existe. Dans les deux cas, Pageable définit la taille et le tri ; ajoutez un départage par identifiant stable quand des dates sont identiques.\n\nAvec OFFSET, les nouvelles insertions ou suppressions avant la page courante peuvent causer des doublons ou omissions. Pour un fil où l'on parcourt les éléments anciens, un curseur keyset reprend après le dernier couple de tri ; les valeurs de tri doivent être adaptées au mécanisme de scrolling, non nulles lorsque celui-ci l'exige, et les colonnes nécessaires doivent être présentes dans la projection. Spring Data propose des abstractions Window/ScrollPosition selon le type de requête ; utilisez la forme prise en charge par la version du projet.\n\nUn curseur ne crée pas un instantané transactionnel global. Si les valeurs de tri changent pendant le parcours, des mouvements restent possibles. Testez des égalités de date, une dernière page partielle, un curseur invalide et des changements concurrents. Le tri d'une API doit être borné et cohérent avec les index ; le client n'a pas à fournir une expression SQL.\n\n[Référence](https://docs.spring.io/spring-data/jpa/reference/repositories/query-methods-details.html)",
          code: 'interface Orders extends JpaRepository<Order, Long> {\n    Slice<Order> findByCustomerId(long customerId, Pageable page);\n}\nvar page = PageRequest.of(0, 20, Sort.by(Sort.Direction.DESC, "createdAt", "id"));\nvar slice = orders.findByCustomerId(customerId, page);\n// slice.hasNext() indique s’il existe une suite.',
          language: 'java',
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
      ],
    },
    {
      id: 'sp-security',
      title: 'Spring Security',
      i18n: {
        en: {
          title: 'Spring Security',
        },
      },
      questions: [
        {
          id: 'sp-12',
          question:
            'Comment fonctionne la chaîne de filtres Spring Security pour une API stateless ?',
          i18n: {
            en: {
              question: 'How does the Spring Security filter chain work for a stateless API?',
            },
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
          id: 'sp-v8-jwt',
          question: 'Comment vérifier qu’un JWT est bien destiné à votre API Spring Security ?',
          i18n: {
            en: {
              question: 'How do you verify that a JWT is intended for your Spring Security API?',
            },
          },
          answer:
            'Un resource server valide la signature avec les clés de confiance, les dates de validité et l’émetteur configuré. L’audience attendue doit être vérifiée pour refuser les tokens émis pour une autre API. Les scopes sont convertis par défaut en authorities SCOPE_… ; une autorisation de ressource doit ensuite vérifier l’action et l’objet concerné.',
          example:
            'Un token signé par le bon fournisseur, mais dont aud désigne une autre API, doit être refusé. Un token avec orders:read n’autorise pas automatiquement la lecture de la commande d’un autre client.',
          deepDive:
            "## Vérifier l'usage du jeton, pas seulement sa signature\n\nLe resource server ne doit pas faire confiance à un JWT simplement décodable : les champs ne deviennent utiles qu'après validation cryptographique et des contraintes de confiance. issuer-uri indique l'émetteur attendu et permet généralement de récupérer la configuration nécessaire aux clés de vérification. Vérifiez l'audience explicitement, par exemple avec la propriété audiences de Boot ou un validateur associé au JwtDecoder lorsque vous contrôlez ce dernier. La rotation des clés est un besoin normal ; n'encodez pas un certificat temporaire dans le code sans stratégie de renouvellement.\n\nDans le modèle OAuth2, un access token adressé à une API n'est pas l'ID token du client qui décrit une authentification. Les scopes scope ou scp sont convertis en autorités SCOPE_ par défaut. Un modèle personnalisé de rôles peut nécessiter un convertisseur explicite. Ne confondez pas cette permission générale et une preuve de possession d'une ressource : vérifiez l'identité de son propriétaire dans la requête métier.\n\nTestez expiration, signature invalide, mauvais issuer, mauvaise audience et permissions insuffisantes. Avec un token invalide l'API répond normalement 401 ; avec une identité reconnue mais non autorisée, 403 ou le résultat de dissimulation conforme au contrat. Ne journalisez pas les access tokens.\n\n[Référence](https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html)",
          code: '# application.yml (Spring Boot 4)\nspring:\n  security:\n    oauth2:\n      resourceserver:\n        jwt:\n          issuer-uri: https://id.example.invalid/\n          audiences: https://orders.example.invalid',
          language: 'yaml',
        },
        {
          id: 'sp-v8-method-security',
          question:
            'Comment utiliser @PreAuthorize pour protéger une opération de service, sans oublier la propriété de la ressource ?',
          i18n: {
            en: {
              question:
                'How do you use @PreAuthorize for service authorization without forgetting resource ownership?',
            },
          },
          answer:
            '@EnableMethodSecurity active la sécurité de méthode, notamment @PreAuthorize qui contrôle une invocation avant son exécution. Une règle de scope ou rôle limite l’action ; le service ou repository doit également vérifier le propriétaire/tenant de l’objet avec l’identité authentifiée, jamais un identifiant fourni par le client comme preuve d’identité.',
          example:
            'Un utilisateur peut disposer de orders:read sans être autorisé à lire toutes les commandes : la recherche doit également filtrer par son propriétaire authentifié.',
          deepDive:
            "## Une permission n'est pas un droit universel sur les données\n\nLa chaîne HTTP peut exiger une identité et une autorité adaptée ; la sécurité de méthode complète cette protection autour d'une opération métier appelée depuis plusieurs frontières. @EnableMethodSecurity active la configuration et @PreAuthorize peut exprimer une condition sur les authorities ou les arguments. Le contrôle par proxy a les limitations habituelles : un appel interne qui contourne le proxy ne permet pas de se reposer sur cette annotation seule.\n\nLe repository peut sélectionner une commande par id et ownerId, où ownerId provient d'une identité authentifiée et non d'un champ du formulaire. C'est souvent plus sûr que charger l'objet sans contrainte puis espérer que toutes les couches vérifient son propriétaire. Si une permission peut évoluer entre la vérification et une mutation, protégez l'invariant dans la transaction et dans la requête d'écriture. Ne fabriquez pas une règle d'accès uniquement pour masquer le bouton dans l'interface.\n\nDans une API, déterminez si un accès interdit doit répondre 403 ou si 404 doit également masquer l'existence de la ressource ; appliquez cette règle uniformément. Testez un détenteur du bon scope qui vise la ressource d'un autre compte, et un propriétaire qui ne possède pas la permission requise. L'autorisation positive sur le compte de l'auteur ne suffit pas à prouver l'isolation.\n\n[Référence](https://docs.spring.io/spring-security/reference/servlet/authorization/method-security.html)",
          code: '@Service\nclass OrdersService {\n    @PreAuthorize("hasAuthority(\'SCOPE_orders:read\')")\n    Order find(long id) {\n        var caller = SecurityContextHolder.getContext().getAuthentication();\n        // orders est le repository du service ; owner est issu du principal vérifié.\n        return orders.findByIdAndOwnerSubject(id, caller.getName())\n            .orElseThrow(OrderNotFoundException::new);\n    }\n}\n// Appeler via le proxy, avec @EnableMethodSecurity ; l’identité provient du contexte de sécurité.',
          language: 'java',
        },
        {
          id: 'sp-v8-browser-security',
          question: 'Comment distinguer CORS et CSRF dans une API Spring destinée au navigateur ?',
          i18n: {
            en: {
              question: 'How do you distinguish CORS and CSRF in a Spring API for browser clients?',
            },
          },
          answer:
            'CORS fixe quelles origines de navigateur peuvent lire certaines réponses cross-origin et autorise notamment certaines requêtes via preflight. CSRF protège contre des mutations déclenchées par un site tiers lorsque le navigateur joint automatiquement les credentials (cookies, authentification ambiante). Une API sans session n’est pas automatiquement exempte de CSRF.',
          example:
            'Un frontend utilisant un cookie de session doit conserver une protection CSRF même si les origines CORS sont limitées. Une API bearer-only sans cookies ni autres credentials ambiants peut choisir une configuration distincte.',
          deepDive:
            "## Deux contrôles et deux menaces différentes\n\nPour un appel cross-origin, le navigateur peut d'abord envoyer OPTIONS sans credentials de session. Spring Security doit permettre à la configuration CORS correcte de traiter le preflight ; autorisez explicitement les origines, méthodes et en-têtes nécessaires. Une réponse CORS refusée n'est pas une autorisation côté serveur : certains envois simples peuvent atteindre le serveur même lorsque le navigateur n'autorise pas leur lecture, et un client non navigateur n'est pas contraint par CORS.\n\nLe mécanisme CSRF vérifie que les opérations sensibles utilisant des credentials ambiants correspondent à une requête autorisée dans le contexte de l'application. Dans une SPA à session par cookie, utilisez le mécanisme de jeton CSRF pris en charge par Spring et configurez son renouvellement conformément à la version et au flux de connexion. SameSite est une défense complémentaire, pas une justification universelle de suppression. Pour un resource server exclusivement authentifié par un bearer ajouté explicitement au header et sans autre mécanisme ambiant, la désactivation CSRF peut être cohérente après vérification de ces conditions.\n\nTestez depuis une origine autorisée et une autre interdite, puis une mutation avec cookie mais sans jeton CSRF, et un appel authentifié correctement. Ne configurez pas des origines arbitraires avec credentials pour faire disparaître les erreurs console.\n\n[Référence](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html)",
        },
      ],
    },
    {
      id: 'sp-prod',
      title: 'Tests, livraison et exploitation',
      i18n: {
        en: {
          title: 'Testing, Delivery and Operations',
        },
      },
      questions: [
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
        {
          id: 'sp-v8-migrations',
          question:
            'Comment faire évoluer le schéma d’une application Spring Boot sans modifier automatiquement les données de production ?',
          i18n: {
            en: {
              question:
                'How do you evolve a Spring Boot database schema without uncontrolled production changes?',
            },
          },
          answer:
            'Flyway ou Liquibase versionnent les migrations et enregistrent leur exécution. Hibernate ddl-auto=validate contrôle la compatibilité des mappings sans générer de modifications. Les migrations de production doivent être compatibles avec la stratégie de déploiement, testées sur un schéma représentatif et accompagnées d’un plan de reprise.',
          example:
            'Ajouter d’abord une colonne nullable, déployer un code compatible, compléter les valeurs, puis imposer la contrainte dans une étape suivante après vérification.',
          deepDive:
            "## Séparer les migrations du démarrage métier\n\nSpring Boot peut intégrer Flyway ou Liquibase et déclencher les migrations selon la configuration. En production, définissez explicitement la responsabilité d'exécution : une étape contrôlée de déploiement ou un démarrage coordonné, selon votre architecture. Évitez de combiner sans nécessité plusieurs mécanismes qui créent ou modifient le même schéma. Avec ddl-auto=validate, Hibernate vérifie les mappings ; cette validation ne remplace ni les migrations ni les tests des contraintes et des requêtes.\n\nUne migration versionnée déjà exécutée ne doit pas être modifiée silencieusement : une divergence de checksum peut signaler une incohérence. Pour évoluer sans interrompre une version encore active, ajoutez d'abord les nouvelles structures compatibles, déployez le code capable de gérer les deux états, puis retirez ce qui n'est plus utilisé. Les mises à jour de gros volumes, index et contraintes peuvent verrouiller la base selon le moteur et l'opération ; testez le comportement sur des données de taille représentative.\n\nAvant production, vérifiez le schéma initial, la sauvegarde et le scénario de reprise. Un rollback applicatif n'annule pas automatiquement une migration. Ne choisissez donc pas une suppression irréversible juste parce que le code n'utilise plus une colonne. Exécutez les tests d'intégration avec les mêmes migrations, pas un schéma de test approximatif.\n\n[Référence](https://docs.spring.io/spring-boot/how-to/data-initialization.html)",
          code: '# application.yml (ex. avec Flyway correctement configuré)\nspring:\n  jpa:\n    hibernate:\n      ddl-auto: validate\n  flyway:\n    enabled: true',
          language: 'yaml',
        },
        {
          id: 'sp-v8-cache',
          question:
            'Que garantit @Cacheable et comment éviter qu’un cache ne restitue des données périmées ou privées ?',
          i18n: {
            en: {
              question:
                'What does @Cacheable guarantee and how do you avoid stale or private cached data?',
            },
          },
          answer:
            '@Cacheable peut éviter une exécution ultérieure pour une clé déjà en cache, via le proxy Spring. @CacheEvict retire des entrées selon la configuration. La cohérence après mutation, les clés tenant/utilisateur, les délais de vie et le comportement distribué dépendent de la stratégie et du CacheManager choisi.',
          example:
            'Un catalogue public peut être mis en cache par SKU. Une modification doit invalider cette clé au bon moment ; une réponse privée ne doit jamais être partagée simplement par un identifiant de ressource.',
          deepDive:
            "## Choisir une donnée dont le contrat supporte le cache\n\nActivez le support de cache et choisissez un CacheManager réellement adapté à la durée de vie et au périmètre des données. Spring expose une abstraction d'annotations : elle ne promet pas que tous les backends disposent d'un même TTL, d'une même synchronisation ou d'une invalidation distribuée. Un appel interne au bean ne traverse pas forcément le proxy ; testez le cas réel plutôt que compter les appels d'une instance instanciée à la main.\n\nLa clé représente l'identité du résultat. Si la réponse dépend d'un tenant, d'une langue, de permissions ou d'une version, ces dépendances doivent être considérées. Ne placez pas une réponse privée dans un cache partagé sur la seule clé d'un objet si l'autorisation doit changer. Le plus simple peut être de ne pas cacher cette réponse, ou de cacher uniquement une donnée publique avant de réaliser l'autorisation.\n\nUne écriture transactionnelle et une invalidation de cache ne sont pas nécessairement atomiques. Une éviction avant commit peut autoriser une relecture de l'ancien état ; une éviction après commit réduit ce risque sans fournir une garantie de livraison interprocessus absolue. Choisissez en fonction du délai de cohérence acceptable et vérifiez les erreurs du cache. Testez la lecture initiale, le hit, la mutation, la nouvelle lecture et la séparation des clés entre deux utilisateurs.\n\n[Référence](https://docs.spring.io/spring-framework/reference/integration/cache/annotations.html)",
          code: '@Cacheable(cacheNames = "public-products", key = "#sku")\npublic ProductDto findPublicProduct(String sku) {\n    return repository.findPublicBySku(sku).orElseThrow();\n}\n// Activer le cache et définir une éviction compatible avec le commit des mises à jour.',
          language: 'java',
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
      ],
    },
  ],
};
