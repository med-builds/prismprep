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
            "Le conteneur construit et assemble les beans à partir de définitions, résout leurs dépendances et gère leur cycle de vie. Singleton est le scope par défaut d'un ApplicationContext ; prototype crée une instance à chaque demande. Des callbacks d'initialisation et destruction existent.",
          example:
            "Un service singleton ne doit pas stocker l'identité de la requête dans un champ mutable.",
          deepDive:
            'Un prototype injecté directement dans un singleton ne se renouvelle pas à chaque utilisation ; ObjectProvider permet de demander une nouvelle instance. Les prototypes ne reçoivent pas la destruction automatique complète du conteneur.',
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
            "Un constructeur trop long peut signaler plusieurs responsabilités, mais ce n'est pas une règle absolue. Un cycle doit être analysé quel que soit le style d'injection.",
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
            "Le rapport des conditions (--debug) permet d'expliquer pourquoi une auto-configuration a été retenue. Un bean personnalisé ne la remplace que si ses conditions le prévoient.",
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
          code: '@Validated\n@ConfigurationProperties(prefix = "app.stripe")\npublic record StripeProperties(\n    @NotBlank String apiKey,\n    @NotNull Duration timeout\n) {\n    public StripeProperties {\n        if (timeout != null && (timeout.isNegative() || timeout.isZero())) {\n            throw new IllegalArgumentException("timeout doit être positif");\n        }\n    }\n}',
          language: 'java',
          deepDive:
            'Activez les propriétés avec @ConfigurationPropertiesScan ou @EnableConfigurationProperties. Jakarta @Positive valide des nombres, pas Duration ; testez l’absence, zéro et une durée négative. Ne journalisez pas de clé.',
          example:
            "Un délai d'appel API est une Duration configurable, non une constante dispersée dans le service.",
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
            "Extrayez le comportement transactionnel dans un bean distinct et écrivez un test d'intégration. Le tissage AspectJ est une stratégie différente, pas un simple changement de proxy.",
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
            'Le DispatcherServlet trouve un contrôleur via un HandlerMapping. Le HandlerAdapter lie les paramètres et le corps, déclenche la validation, puis appelle la méthode. Le service traite le métier ; un convertisseur de message sérialise la réponse et les resolvers traitent les exceptions.',
          example:
            'POST /orders reçoit un DTO validé, le service crée la commande, le contrôleur renvoie 201 avec Location.',
          deepDive:
            "Gardez la transaction et les règles métier au niveau service ; le repository exprime l'accès aux données. Testez le contrat HTTP sans lancer tout le système si possible.",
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
            "Les groupes @Validated servent aux scénarios distincts. Testez le statut, le JSON et l'absence de stack trace avec MockMvc ou un test HTTP.",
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
            "Une entité peut être new, managed, detached ou removed. Le contexte de persistance maintient l'identité des objets managed. Le dirty checking détecte leurs modifications au flush selon la stratégie. Une entité détachée n'est plus suivie ; merge renvoie une instance managed.",
          example:
            'Dans une transaction, modifier un Order managed peut suffire : le commit déclenche le flush.',
          deepDive:
            "Ne confondez pas flush et commit. clear détache les entités ; merge ne rattache pas forcément l'instance donnée. Vérifiez le SQL émis dans un test.",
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
            "Testez l'ajout, le retrait, la suppression d'une commande et la conservation du produit partagé. Évitez EAGER partout ; choisissez la requête selon l'écran.",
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
            "Testez le rollback sur une vraie base, ainsi que l'exception checked selon la règle rollbackFor. REQUIRES_NEW peut nécessiter une connexion supplémentaire ; ne gardez pas la transaction ouverte pour un appel réseau inutile.",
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
            "JPA peut utiliser une colonne @Version pour détecter qu'une entité a été modifiée depuis sa lecture. Au flush/commit, une mise à jour avec une version obsolète échoue. L'application traite le conflit en rechargeant, en demandant confirmation ou en réessayant une opération sûre.",
          example:
            "Deux personnes modifient simultanément le statut d'une même commande : la seconde reçoit un conflit plutôt que d'effacer la première.",
          deepDive:
            "Écrivez un test avec deux transactions et une ressource versionnée. Un retry aveugle force parfois un changement obsolète ; le choix doit respecter l'intention métier.",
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
            "Pour paginer des collections, récupérez les IDs dans l'ordre puis chargez leurs associations et restaurez cet ordre. Testez le volume, la pagination et le nombre de requêtes.",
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
            'Un appel au catalogue peut retourner une erreur transitoire explicite après expiration ; n’effectuez pas de retry aveugle sur une création de paiement.',
          deepDive:
            'Testez avec MockRestServiceServer ou un serveur de test les statuts, le timeout et le format inattendu. Les propriétés globales de timeout dépendent de la version Boot ; vérifiez la fabrique HTTP choisie.',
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
          code: '@Bean\nSecurityFilterChain api(HttpSecurity http) throws Exception {\n    return http.cors(Customizer.withDefaults())\n        .csrf(AbstractHttpConfigurer::disable) // API exclusivement Bearer\n        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))\n        .authorizeHttpRequests(a -> a\n            .requestMatchers("/admin/**").hasRole("ADMIN")\n            .anyRequest().authenticated())\n        .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))\n        .build();\n}\n// Configurer dans application.yml :\n// spring.security.oauth2.resourceserver.jwt.issuer-uri: https://issuer.example\n// spring.security.oauth2.resourceserver.jwt.audiences: my-api\n// Mapper les claims autorisés vers ROLE_ADMIN ou adapter la règle.',
          language: 'java',
          deepDive:
            'L’émetteur et l’audience configurés valident le JWT ; la règle de rôle ne vérifie pas la propriété d’une commande. Filtrez les ressources par identité côté service/repository. Testez 401, 403, propriétaire et autre utilisateur ; ne désactivez pas CSRF pour une API utilisant des cookies.',
          example:
            'Deux utilisateurs authentifiés ne doivent pas pouvoir lire la même commande privée sans droit explicite.',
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
          code: '@DataJpaTest\n@Testcontainers\n@AutoConfigureTestDatabase(replace = Replace.NONE)\nclass OrderRepositoryTest {\n    @Container @ServiceConnection\n    static PostgreSQLContainer<?> pg = new PostgreSQLContainer<>("postgres:16-alpine");\n}',
          language: 'java',
          deepDive:
            'Le choix des annotations/imports dépend de la version Boot 3/4. Réutilisez le contexte si la configuration est commune et ajoutez des assertions sur le résultat, pas seulement sur les appels internes.',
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
            'Actuator expose des indicateurs de santé et métriques selon les endpoints activés. Avec le chemin par défaut, utilisez /actuator/health/liveness et /actuator/health/readiness. Une liveness en échec peut redémarrer le conteneur ; une readiness en échec le retire du trafic.',
          deepDive:
            "La readiness n'inclut pas automatiquement toutes les dépendances. Décidez lesquelles bloquent le service ; vérifiez aussi les probes sur le port applicatif et limitez l'exposition réseau des endpoints.",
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
            'Les tests MockMvc avec un JWT simulé vérifient les règles après authentification, pas la validation cryptographique. Ajoutez un test séparé avec un vrai décodeur contrôlé pour issuer et audience.',
        },
      ],
    },
  ],
};
