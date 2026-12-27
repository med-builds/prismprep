import type { InterviewCategory } from '@core/models/interview.models';

export const springCategory: InterviewCategory = {
  "id": "spring",
  "title": "Spring Boot",
  "color": "background: var(--color-success); color: white",
  "description": "Spring Boot, JPA, Sécurité",
  "sections": [
    {
      "id": "sp-fondamentaux",
      "title": "Fondamentaux",
      "questions": [
        {
          "id": "sp-1",
          "question": "Que vous apporte Spring Boot dans un service Java ?",
          "answer": "Spring Boot configure automatiquement de nombreuses briques courantes à partir des dépendances et de la configuration du projet. Ses starters regroupent les dépendances compatibles ; le packaging et le serveur intégré facilitent l’exécution de l’application. Actuator aide à observer sa santé. Spring Boot reste basé sur Spring Framework : il ne remplace ni la conception métier, ni les décisions de sécurité et de persistance.",
          "deepDive": "L’auto-configuration est conditionnelle : elle peut reculer lorsqu’un bean compatible existe déjà. Je commence avec les starters nécessaires, puis je personnalise uniquement ce dont le service a besoin. Les versions des bibliothèques gérées par le BOM doivent rester cohérentes. On peut aussi utiliser Spring Boot pour des applications non web.\n\nSource : [Documentation de référence](https://docs.spring.io/spring-boot/reference/using/build-systems.html)"
        },
        {
          "id": "sp-14",
          "question": "Quelle différence entre Spring Framework et Spring Boot ?",
          "answer": "Spring Framework fournit notamment le conteneur IoC, Spring MVC et la gestion transactionnelle. Spring Boot simplifie l’assemblage, l’exécution et l’exploitation d’une application Spring grâce à ses starters, sa configuration conditionnelle et son outillage. Boot n’est donc pas une alternative à Spring : il l’utilise et réduit la configuration répétitive.",
          "deepDive": "On peut créer une application Spring sans Boot et configurer manuellement son environnement. Boot fait gagner du temps sans imposer l’utilisation de JPA, de MVC ou d’un type de serveur particulier. Pour maintenir un projet, il faut connaître à la fois les comportements du framework et les choix automatiques de Boot.\n\nSource : [Documentation de référence](https://docs.spring.io/spring-boot/reference/index.html)"
        },
        {
          "id": "sp-2",
          "question": "Quelle différence faites-vous entre inversion de contrôle et injection de dépendances ?",
          "answer": "L’inversion de contrôle confie au conteneur la gestion de la création et de l’assemblage des objets. L’injection de dépendances est un mécanisme qui consiste à fournir à un objet ses collaborateurs plutôt que de les lui faire construire. Avec Spring, j’utilise généralement l’injection par constructeur pour rendre les dépendances nécessaires explicites et faciliter les tests unitaires.",
          "example": "Le test peut appeler new QuoteService(() -> 100) sans démarrer Spring.",
          "code": "import org.springframework.stereotype.Service;\n\ninterface PriceSource {\n    int priceInCents();\n}\n@Service\nclass QuoteService {\n    private final PriceSource source;\n    QuoteService(PriceSource source) { this.source = source; }\n    int quote() { return source.priceInCents(); }\n}",
          "language": "java",
          "deepDive": "Une classe métier peut recevoir une interface PaymentGateway sans connaître son implémentation HTTP. Le conteneur choisit le bean concret au démarrage ; un test peut instancier la classe avec un faux. L’injection n’implique pas que chaque classe ait besoin d’être un bean ou que toute interface nécessite plusieurs implémentations.\n\nSource : [Documentation de référence](https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html)"
        },
        {
          "id": "sp-3",
          "question": "Qu’est-ce qu’un bean Spring et comment est-il créé ?",
          "answer": "Un bean est un objet dont le conteneur Spring gère la création ou l’enregistrement, les dépendances et le cycle de vie. Il peut être découvert par component scanning ou déclaré par une méthode @Bean dans une configuration. Le conteneur peut appliquer des post-processeurs et créer un proxy. Un objet construit directement avec new n’est pas automatiquement un bean.",
          "example": "Un Clock injectable rend les tests de temps reproductibles.",
          "code": "import java.time.Clock;\nimport org.springframework.context.annotation.Bean;\nimport org.springframework.context.annotation.Configuration;\n\n@Configuration\nclass TimeConfiguration {\n    @Bean\n    Clock clock() {\n        return Clock.systemUTC();\n    }\n}",
          "language": "java",
          "deepDive": "@Bean est utile pour configurer une classe provenant d’une bibliothèque tierce. Le type et le nom servent à sélectionner un bean lors de l’injection ; en cas d’ambiguïté, on précise le choix avec @Qualifier ou @Primary. La gestion du cycle de vie dépend aussi du scope.\n\nSource : [Documentation de référence](https://docs.spring.io/spring-framework/reference/core/beans/definition.html)"
        },
        {
          "id": "sp-4",
          "question": "Comment choisissez-vous les stéréotypes Spring et le mode d’injection ?",
          "answer": "@Component est le stéréotype générique. @Service indique la responsabilité d’un service ; @Repository identifie l’accès aux données et peut participer à la traduction d’exceptions de persistance lorsque le post-processeur correspondant est actif. @Controller expose un contrôleur web. Je préfère le constructeur pour les dépendances requises ; @Autowired n’est pas nécessaire sur un unique constructeur.",
          "deepDive": "Les stéréotypes spécialisés sont eux-mêmes des composants détectables par le scanning. Ils expriment une intention, mais ne garantissent pas à eux seuls une architecture correcte. Ne confondez pas @Repository, qui annote une classe, avec une interface Spring Data dont une implémentation est générée.\n\nSource : [Documentation de référence](https://docs.spring.io/spring-framework/reference/core/beans/classpath-scanning.html)"
        },
        {
          "id": "sp-5",
          "question": "Quels scopes de beans utiliser et où stocker un état mutable ?",
          "answer": "Le scope singleton, par défaut, crée une instance par définition de bean et par conteneur. Prototype fournit une instance lorsqu’on demande le bean. Dans un contexte web, request et session correspondent à leur cycle de vie respectif. Je garde les services singleton sans état mutable propre aux utilisateurs pour éviter les problèmes de concurrence et les fuites d’état.",
          "deepDive": "Injecter un prototype dans un singleton ne recrée pas automatiquement le prototype à chaque appel : l’injection initiale résout une instance. Si une instance doit être obtenue à la demande, un ObjectProvider ou un scope proxy peut être approprié. Le scope singleton Spring n’est pas un singleton global à toutes les JVM.\n\nSource : [Documentation de référence](https://docs.spring.io/spring-framework/reference/core/beans/factory-scopes.html)"
        },
        {
          "id": "sp-6",
          "question": "Comment Spring Boot décide-t-il d’activer une auto-configuration ?",
          "answer": "Spring Boot applique des configurations conditionnelles selon le classpath, les beans présents, le type d’application et les propriétés. Par exemple, des dépendances JDBC et une configuration compatible peuvent déclencher la création d’une DataSource. Une configuration utilisateur peut remplacer certaines valeurs par défaut. Je consulte le rapport de conditions plutôt que d’ajouter des annotations au hasard.",
          "deepDive": "Les annotations conditionnelles peuvent vérifier une classe, une propriété ou l’absence d’un bean. Les auto-configurations ne constituent pas un scanning indistinct de toutes les classes métier. Le rapport peut expliquer pourquoi une configuration a été retenue ou exclue ; il est utile pour diagnostiquer un bean inattendu ou manquant.\n\nSource : [Documentation de référence](https://docs.spring.io/spring-boot/reference/using/auto-configuration.html)"
        }
      ]
    },
    {
      "id": "sp-web",
      "title": "Web & API",
      "questions": [
        {
          "id": "sp-15",
          "question": "Quelle différence entre @Controller et @RestController ?",
          "answer": "@Controller marque une classe comme contrôleur Spring MVC. Ses méthodes peuvent retourner un nom de vue ou une réponse selon les annotations et types utilisés. @RestController combine @Controller et @ResponseBody : le retour est traité comme corps HTTP, généralement sérialisé par un convertisseur. ResponseEntity permet de contrôler statut, en-têtes et corps.",
          "example": "Ce contrôleur retourne un DTO, non un nom de vue.",
          "code": "import org.springframework.web.bind.annotation.GetMapping;\nimport org.springframework.web.bind.annotation.RestController;\n\n@RestController\nclass StatusController {\n    record Status(String state) {}\n    @GetMapping(\"/api/status\")\n    Status status() { return new Status(\"ready\"); }\n}",
          "language": "java",
          "deepDive": "Un contrôleur de page HTML peut retourner une vue avec un modèle. Un endpoint de lecture peut renvoyer un DTO et laisser Spring produire du JSON selon la négociation de contenu. Retourner une entité JPA directement risque de coupler le contrat API à la persistance ou de déclencher des accès involontaires.\n\nSource : [Documentation de référence](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/responsebody.html)"
        },
        {
          "id": "sp-16",
          "question": "Quand utiliser @PathVariable, @RequestParam et @RequestBody ?",
          "answer": "@PathVariable extrait un segment d’une route, par exemple l’identifiant de /orders/{id}. @RequestParam lit un paramètre de requête ou de formulaire, par exemple un filtre ou une page. @RequestBody désérialise le corps de la requête via un convertisseur. La bonne annotation dépend du contrat HTTP et je valide les entrées indépendamment de leur provenance.",
          "example": "Les annotations identifient le segment et le filtre ; la réponse est illustrative, pas un endpoint de persistance.",
          "code": "import org.springframework.web.bind.annotation.GetMapping;\nimport org.springframework.web.bind.annotation.PathVariable;\nimport org.springframework.web.bind.annotation.RequestParam;\nimport org.springframework.web.bind.annotation.RestController;\n\n@RestController\nclass OrdersController {\n    record Filter(long id, String status) {}\n    @GetMapping(\"/orders/{id}\")\n    Filter get(@PathVariable long id,\n               @RequestParam(defaultValue=\"OPEN\") String status) {\n        return new Filter(id, status);\n    }\n}",
          "language": "java",
          "deepDive": "Pour GET /orders?status=OPEN, le filtre est un paramètre de requête. Pour POST /orders, un DTO dans le corps décrit la commande à créer. Ne transmettez pas des secrets via les URL, qui peuvent se retrouver dans des logs. La validation de forme et l’autorisation de l’opération restent distinctes.\n\nSource : [Documentation de référence](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-methods/arguments.html)"
        },
        {
          "id": "sp-17",
          "question": "Comment valider une requête et ses invariants métier dans Spring ?",
          "answer": "J’applique Bean Validation sur les DTO d’entrée, par exemple @NotBlank ou @Size, et @Valid pour déclencher la validation des objets concernés. Les règles de méthode peuvent aussi être validées. Les contraintes nécessitant une consultation de données ou une décision d’autorisation relèvent du service métier. Les erreurs sont rendues compréhensibles sans afficher d’informations sensibles.",
          "example": "Deux contraintes sont nécessaires sur email si la valeur ne doit pas être absente.",
          "code": "import jakarta.validation.constraints.Email;\nimport jakarta.validation.constraints.NotBlank;\n\nrecord CreateCustomer(\n    @NotBlank String name,\n    @Email\n    @NotBlank String email\n) {}",
          "language": "java",
          "deepDive": "@Valid valide en cascade les objets imbriqués lorsqu’il est utilisé au bon endroit. Un champ correctement formaté peut néanmoins violer un invariant métier, par exemple une quantité supérieure au stock. En MVC, les exceptions de validation varient selon qu’il s’agit d’un argument ou d’une validation de méthode.\n\nSource : [Documentation de référence](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller/ann-validation.html)"
        }
      ]
    },
    {
      "id": "sp-donnees",
      "title": "Données et configuration",
      "questions": [
        {
          "id": "sp-7",
          "question": "Comment configurer proprement une base dans Spring Boot ?",
          "answer": "J’ajoute le starter JDBC ou JPA adapté et le pilote de base de données. Je fournis URL, identifiant et secret par configuration externe, puis je laisse Boot configurer la DataSource selon les conditions présentes. Je versionne le schéma avec un outil de migration comme Flyway ou Liquibase et j’évite les modifications DDL automatiques non maîtrisées en production.",
          "example": "Les variables sont injectées par l’environnement d’exécution ; le schéma est géré par des migrations.",
          "code": "spring.datasource.url=${DB_URL}\nspring.datasource.username=${DB_USER}\nspring.datasource.password=${DB_PASSWORD}\nspring.jpa.hibernate.ddl-auto=validate",
          "language": "properties",
          "deepDive": "Pour JPA, ddl-auto=validate peut vérifier que les mappings sont compatibles avec le schéma existant. Les credentials ne sont pas des constantes du dépôt. Le pooling doit respecter la capacité de la base et le nombre de réplicas du service ; une configuration locale peut être différente d’une configuration de production.\n\nSource : [Documentation de référence](https://docs.spring.io/spring-boot/reference/data/sql.html)"
        },
        {
          "id": "sp-8",
          "question": "Que fournit Spring Data JPA et quand écrire une requête explicite ?",
          "answer": "Spring Data JPA génère des implémentations de repositories à partir d’interfaces et fournit les opérations de persistance communes. Les méthodes dérivées permettent des critères simples ; une requête JPQL explicite, une projection ou une implémentation dédiée convient à un besoin plus complexe. Je regarde le SQL produit, la cardinalité et le plan d’exécution au lieu de supposer qu’un repository optimise tout.",
          "example": "La requête dérivée est adaptée pour une recherche par email ; l’unicité doit être garantie par le schéma si le contrat l’exige.",
          "code": "import jakarta.persistence.Entity;\nimport jakarta.persistence.Id;\nimport java.util.Optional;\nimport org.springframework.data.jpa.repository.JpaRepository;\n\n@Entity\nclass Customer {\n    @Id\n    Long id;\n    String email;\n}\ninterface CustomerRepository extends\n        JpaRepository<Customer, Long> {\n    Optional<Customer> findByEmail(String email);\n}",
          "language": "java",
          "deepDive": "Une projection peut éviter de charger des entités complètes pour un écran de lecture. Une recherche filtrée et paginée doit avoir un ordre déterministe. Le repository ne remplace pas les invariants métier ni la frontière transactionnelle : celle-ci appartient souvent à l’opération de service qui coordonne plusieurs accès.\n\nSource : [Documentation de référence](https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html)"
        },
        {
          "id": "sp-9",
          "question": "Comment gérer les profils et la configuration selon l’environnement ?",
          "answer": "Les profils Spring activent certaines configurations ou beans selon l’environnement. Spring Boot peut charger des propriétés de profil et applique un ordre de priorité aux sources de configuration. Je sépare les valeurs variables du code, utilise des propriétés typées et réserve les profils aux différences réelles. Les secrets restent hors du dépôt.",
          "example": "Exemple pour une configuration locale ; aucun secret n’apparaît dans le fichier.",
          "code": "# application.properties\nspring.profiles.active=${APP_PROFILE:local}\n# application-local.properties\nspring.datasource.url=jdbc:postgresql://localhost:5432/prism",
          "language": "properties",
          "deepDive": "Un profil local peut activer une base de développement ; une même application peut recevoir une URL différente par variable d’environnement, sans dupliquer la classe de configuration. @Profile ne concerne pas le profiling de performances. Un profil ne doit pas désactiver les contrôles de sécurité de production par accident.\n\nSource : [Documentation de référence](https://docs.spring.io/spring-boot/reference/features/profiles.html)"
        }
      ]
    },
    {
      "id": "sp-avance",
      "title": "Transactions, sécurité et tests",
      "questions": [
        {
          "id": "sp-10",
          "question": "Comment fonctionne @Transactional et pourquoi un appel interne peut-il poser problème ?",
          "answer": "Avec le mode de proxy Spring habituel, @Transactional associe une transaction à un appel intercepté. Par défaut, une RuntimeException ou Error déclenche le rollback, pas toutes les checked exceptions ; la règle peut être personnalisée. Un appel à une méthode transactionnelle via this ne traverse pas le proxy. Je place la frontière sur une opération métier interceptable et vérifie le comportement avec un test d’intégration.",
          "example": "Exemple illustratif local : le débit est conditionné au solde ; le rollback doit être vérifié si le second UPDATE échoue. La coordination des transferts concurrents nécessite aussi une stratégie de verrouillage.",
          "code": "import org.springframework.jdbc.core.JdbcTemplate;\nimport org.springframework.stereotype.Service;\nimport org.springframework.transaction.annotation.Transactional;\n\n@Service\nclass TransferService {\n    private final JdbcTemplate jdbc;\n    TransferService(JdbcTemplate jdbc) {\n        this.jdbc = jdbc;\n    }\n    @Transactional\n    public void transferOne(long from, long to) {\n        if (from == to) throw new IllegalArgumentException();\n        if (jdbc.update(\"UPDATE accounts SET units=units-1 WHERE id=? AND units>0\", from) != 1)\n            throw new IllegalStateException(\"Solde insuffisant\");\n        if (jdbc.update(\"UPDATE accounts SET units=units+1 WHERE id=?\", to) != 1)\n            throw new IllegalStateException(\"Compte introuvable\");\n    }\n}",
          "language": "java",
          "deepDive": "REQUIRED rejoint une transaction existante ou en crée une ; REQUIRES_NEW crée une transaction indépendante, si le gestionnaire le permet, et peut consommer une connexion supplémentaire. Une transaction locale ne rend pas un appel HTTP distant atomique. Évitez de conserver des verrous ouverts durant un appel lent ; organisez plutôt la cohérence selon le contrat métier.\n\nSource : [Documentation de référence](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html)"
        },
        {
          "id": "sp-11",
          "question": "Quel problème résout l’AOP et quelle est sa limite avec les proxies Spring ?",
          "answer": "L’AOP sépare certaines préoccupations transversales, comme la gestion des transactions ou des mesures, de l’opération métier. Un aspect définit un comportement appliqué à des points d’exécution sélectionnés. Spring AOP intercepte principalement des appels de méthodes sur des beans via des proxies. Il ne faut donc pas supposer que tout appel de méthode est intercepté.",
          "deepDive": "Un proxy JDK s’appuie sur les interfaces ; un proxy de classe comporte des restrictions sur les méthodes qui peuvent être redéfinies. L’auto-invocation ne passe généralement pas par le proxy. Je préfère une fonction ou un composant explicite plutôt qu’un aspect si la logique dépend fortement du contexte métier.\n\nSource : [Documentation de référence](https://docs.spring.io/spring-framework/reference/core/aop/proxying.html)"
        },
        {
          "id": "sp-12",
          "question": "Comment Spring Security protège-t-il une API HTTP ?",
          "answer": "Dans une application servlet, Spring Security utilise des chaînes de filtres pour traiter les requêtes, établir l’identité et appliquer les décisions d’autorisation. Une configuration SecurityFilterChain déclare les règles d’accès. Avec un resource server OAuth 2, le framework valide le token selon la configuration. Je vérifie aussi l’autorisation sur les ressources métier, pas seulement le rôle associé à l’URL.",
          "example": "Règles d’accès illustratives. Ce fragment ne configure pas toute l’authentification ni l’autorisation par objet.",
          "code": "import org.springframework.context.annotation.Bean;\nimport org.springframework.context.annotation.Configuration;\nimport org.springframework.security.config.annotation.web.builders.HttpSecurity;\nimport org.springframework.security.web.SecurityFilterChain;\n\n@Configuration\nclass ApiSecurity {\n    @Bean\n    SecurityFilterChain security(\n        HttpSecurity http\n    ) throws Exception {\n        return http.authorizeHttpRequests(auth -> auth\n                .requestMatchers(\"/health\").permitAll()\n                .anyRequest().authenticated())\n            .build();\n        // Ajouter le mécanisme d’authentification adapté.\n    }\n}",
          "language": "java",
          "deepDive": "Une API qui manipule une commande doit vérifier que l’utilisateur est autorisé à consulter cette commande particulière. Pour une application utilisant des cookies de session, la protection CSRF est importante. CORS, authentification, autorisation et CSRF répondent à des problèmes différents. Les choix diffèrent entre applications servlet et réactives.\n\nSource : [Documentation de référence](https://docs.spring.io/spring-security/reference/servlet/architecture.html)"
        },
        {
          "id": "sp-13",
          "question": "Comment renvoyer des erreurs API cohérentes avec Spring MVC ?",
          "answer": "Je centralise les erreurs communes avec @RestControllerAdvice et @ExceptionHandler. Une exception métier est traduite en statut HTTP adapté et corps d’erreur stable, sans stack trace ni donnée sensible. Spring MVC prend en charge ProblemDetail pour représenter des erreurs structurées. Je distingue les erreurs client corrigeables des pannes serveur et conserve les détails techniques dans les logs autorisés.",
          "example": "Le corps renvoie une erreur structurée sans révéler le message interne de l’exception.",
          "code": "import org.springframework.http.HttpStatus;\nimport org.springframework.http.ProblemDetail;\nimport org.springframework.web.bind.annotation.ExceptionHandler;\nimport org.springframework.web.bind.annotation.RestControllerAdvice;\n\n@RestControllerAdvice\nclass Errors {\n    @ExceptionHandler\n    ProblemDetail badInput(IllegalArgumentException e) {\n        return ProblemDetail.forStatusAndDetail(\n            HttpStatus.BAD_REQUEST, \"Entrée invalide\");\n    }\n}",
          "language": "java",
          "deepDive": "Un identifiant inexistant peut produire 404 ; une violation de validation produit généralement 400. Une requête non authentifiée et une requête non autorisée n’ont pas la même signification. Les exceptions de sécurité qui surviennent dans les filtres doivent être gérées par les mécanismes de Spring Security, pas supposées arriver au conseil MVC.\n\nSource : [Documentation de référence](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html)"
        },
        {
          "id": "sp-18",
          "question": "Quels endpoints Actuator exposer en production et pourquoi ?",
          "answer": "Actuator fournit des endpoints d’observation et de gestion. Je commence par health pour les sondes appropriées et les métriques utiles à l’exploitation, en activant explicitement les endpoints nécessaires et en contrôlant leur accès. Les informations de configuration et les endpoints de gestion ne doivent pas être rendus publics sans raison.",
          "example": "L’exposition reste distincte des permissions de Spring Security.",
          "code": "management.endpoints.web.exposure.include=health\nmanagement.endpoint.health.show-details=never",
          "language": "properties",
          "deepDive": "Une sonde de liveness indique si le processus doit être redémarré ; une indisponibilité d’une base partagée peut plutôt affecter la readiness, selon l’architecture. L’exposition HTTP et l’autorisation sont deux réglages distincts. Les métriques et logs doivent éviter les secrets et les identifiants à forte cardinalité.\n\nSource : [Documentation de référence](https://docs.spring.io/spring-boot/reference/actuator/endpoints.html)"
        },
        {
          "id": "sp-19",
          "question": "Comment choisir entre test unitaire, slice et test d’intégration Spring Boot ?",
          "answer": "Un test unitaire instancie le code métier sans démarrer Spring quand le conteneur n’est pas nécessaire. Un slice comme @WebMvcTest ou @DataJpaTest charge une partie ciblée du contexte. @SpringBootTest charge davantage de configuration pour vérifier des interactions réelles. Je choisis le test le plus petit qui peut détecter le défaut recherché, avec quelques parcours de bout en bout.",
          "deepDive": "Une règle de calcul ne nécessite pas de contexte Spring. Un test MVC vérifie notamment la validation et le contrat HTTP. Pour tester des requêtes PostgreSQL, des transactions et des migrations, une base réelle compatible est préférable à une base en mémoire qui n’a pas les mêmes caractéristiques. Un test de proxy transactionnel doit obtenir le bean via le conteneur.\n\nSource : [Documentation de référence](https://docs.spring.io/spring-boot/reference/testing/spring-boot-applications.html)"
        },
        {
          "id": "sp-20",
          "question": "Comment détecter et corriger un problème N+1 avec JPA ?",
          "answer": "Le N+1 apparaît lorsqu’une requête initiale charge des entités, puis l’accès à chaque association provoque une requête supplémentaire. Je mesure le nombre de requêtes et choisis un chargement ciblé : fetch join, entity graph, batch fetching ou projection selon le besoin. Passer toutes les associations en eager est rarement une solution fiable.",
          "deepDive": "Charger plusieurs collections par fetch join peut multiplier les lignes retournées ; cela peut aussi interagir avec la pagination. Une projection ou une stratégie en deux requêtes peut être préférable pour un écran paginé. Le test doit vérifier le résultat et le nombre de requêtes sur un volume représentatif, plutôt que seulement l’absence d’exception.\n\nSource : [Documentation de référence](https://jakarta.ee/specifications/persistence/)"
        }
      ]
    }
  ]
};
