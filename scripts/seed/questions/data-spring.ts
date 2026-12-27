import type { InterviewCategory } from '@core/models/interview.models';

export const springCategory: InterviewCategory = {
  id: 'spring',
  title: 'Spring Boot',
  color: 'background: var(--mat-sys-primary); color: var(--mat-sys-on-primary)',
  description: 'IoC, JPA, transactions, Spring Security et exploitation',
  i18n: {
    en: {
      title: 'Spring Boot',
      description: 'IoC container, Spring Data JPA, transactions, Spring Security, and production ops',
    },
  },
  sections: [
    {
      id: 'sp-core',
      title: 'Cœur & Injection de dépendances',
      i18n: { en: { title: 'Core & Dependency Injection' } },
      questions: [
        {
          id: 'sp-14',
          question: 'Qu\'apporte Spring Boot par rapport au framework Spring classique et comment fonctionne l\'auto-configuration ?',
          i18n: { en: { question: 'What does Spring Boot add on top of Spring Framework and how does auto-configuration work?' } },
          answer:
            'Spring Framework fournit le conteneur IoC, AOP, MVC et l\'accès aux données, mais demande une configuration explicite importante. **Spring Boot** ajoute les *starters* (dépendances compatibles prêtes à l\'emploi), un serveur embarqué (Tomcat/Netty), **Actuator** et surtout l\'**auto-configuration**.\n\nAu démarrage, `@SpringBootApplication` déclenche `@EnableAutoConfiguration`, qui charge les classes listées dans `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` et les active conditionnellement selon le classpath et les propriétés (`@ConditionalOnClass`, `@ConditionalOnMissingBean`, `@ConditionalOnProperty`). Tout reste surchargeable en déclarant son propre bean.',
          deepDive: `# Mécanisme d'auto-configuration Spring Boot 3+

## Ordre d'évaluation

1. Les beans déclarés par l'application sont enregistrés en premier.
2. Les classes d'auto-configuration sont ensuite filtrées par leurs annotations \`@Conditional*\`.
3. \`@ConditionalOnMissingBean\` garantit que votre bean personnalisé prend toujours la priorité.

## Déboguer ce qui est activé

Lancez l'application avec \`--debug\` (ou \`logging.level.org.springframework.boot.autoconfigure=DEBUG\`) pour afficher le *Conditions Evaluation Report* : il liste chaque auto-configuration activée et la raison exacte de celles qui ont été ignorées.`,
        },
        {
          id: 'sp-2',
          question: 'Pourquoi privilégier l\'injection par constructeur plutôt que @Autowired sur un champ ?',
          i18n: { en: { question: 'Why prefer constructor injection over field injection with @Autowired?' } },
          answer:
            'L\'injection par constructeur rend les dépendances **immuables** (`final`), garantit que le bean est toujours dans un état valide dès sa création, et permet de **tester unitairement la classe sans démarrer le conteneur Spring**.\n\nElle détecte aussi immédiatement les **dépendances circulaires** au démarrage (alors que l\'injection par champ les masque ou impose des contournements) et rend visible le couplage excessif : un constructeur à 8 paramètres est un signal clair que la classe a trop de responsabilités.',
          code: `@Service
public class InvoiceService {
    private final InvoiceRepository repository;
    private final PaymentGateway gateway;

    // @Autowired implicite lorsqu'il n'y a qu'un seul constructeur
    public InvoiceService(InvoiceRepository repository, PaymentGateway gateway) {
        this.repository = repository;
        this.gateway = gateway;
    }
}`,
          language: 'java',
          deepDive: `# Scopes et cycle de vie des beans

## Scopes courants

- **\`singleton\`** (défaut) : une seule instance par \`ApplicationContext\`. Les beans doivent donc être **stateless** (aucun état mutable lié à une requête).
- **\`prototype\`** : nouvelle instance à chaque résolution. Attention : injecter un bean \`prototype\` dans un \`singleton\` ne crée qu'une seule instance sauf à utiliser \`ObjectProvider<T>\`.
- **\`request\` / \`session\`** : liés au cycle de vie HTTP (via proxy dynamique).`,
        },
        {
          id: 'sp-11',
          question: 'Comment fonctionne Spring AOP et pourquoi un appel interne (self-invocation) contourne-t-il @Transactional ou @Cacheable ?',
          i18n: { en: { question: 'How does Spring AOP work and why does self-invocation bypass @Transactional or @Cacheable?' } },
          answer:
            'Spring AOP repose sur des **proxies dynamiques** (CGLIB par défaut dans Spring Boot, ou proxy JDK si une interface est utilisée) qui enveloppent le bean cible. Quand un appelant externe invoque une méthode annotée (`@Transactional`, `@Cacheable`, `@Async`), l\'appel traverse d\'abord le proxy qui applique l\'aspect.\n\nSi la méthode `A` appelle directement `this.B()` dans la même classe, l\'appel ne passe plus par le proxy : les annotations sur `B` sont **silencieusement ignorées**. La solution propre consiste à extraire `B` dans un bean séparé plutôt que de s\'auto-injecter.',
          deepDive: `# Limites des proxies Spring AOP

## Ce que les proxies ne peuvent pas intercepter

- Les appels internes (\`this.method()\`).
- Les méthodes \`private\` ou \`final\` (CGLIB crée une sous-classe pour surcharger les méthodes).

## AspectJ vs Spring AOP

Spring AOP n'intercepte que l'exécution de méthodes sur des beans gérés par Spring. Si vous devez tisser des constructeurs, des champs ou des appels internes, il faut basculer sur du tissage **AspectJ** (compile-time ou load-time weaving), au prix d'une complexité build plus élevée.`,
        },
      ],
    },
    {
      id: 'sp-web-data',
      title: 'Web, JPA & Transactions',
      i18n: { en: { title: 'Web, JPA & Transactions' } },
      questions: [
        {
          id: 'sp-17',
          question: 'Comment structurer une API REST Spring Boot avec validation et gestion globale des erreurs ?',
          i18n: { en: { question: 'How do you structure validation and global error handling in a Spring Boot REST API?' } },
          answer:
            'On expose des DTO immuables (`record`) annotés avec **Jakarta Validation** (`@NotBlank`, `@Email`, `@Positive`) déclenchée par `@Valid` sur le `@RequestBody`. Jamais d\'entités JPA directement dans le contrôleur, pour éviter la fuite de champs sensibles et les problèmes de sérialisation lazy.\n\nLa gestion d\'erreurs est centralisée dans un `@RestControllerAdvice` qui renvoie des réponses conformes à **RFC 9457 (`ProblemDetail`)**, supporté nativement depuis Spring 6 / Spring Boot 3.',
          code: `@RestControllerAdvice
public class ApiExceptionHandler {
    @ExceptionHandler(OrderNotFoundException.class)
    ProblemDetail handleNotFound(OrderNotFoundException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
        problem.setTitle("Commande introuvable");
        return problem;
    }
}`,
          language: 'java',
          deepDive: `# Contrats API propres avec Spring Boot 3+

## \`@Valid\` vs \`@Validated\`

- \`@Valid\` (Jakarta) déclenche la validation sur les objets imbriqués et les paramètres de contrôleur.
- \`@Validated\` (Spring) ajoute le support des **groupes de validation** (ex. \`OnCreate\` vs \`OnUpdate\`) et la validation au niveau des \`@Service\`.

## Séparation DTO / Entité

Un contrôleur qui accepte une \`@Entity\` en \`@RequestBody\` expose l'application au *Mass Assignment* (un client injecte \`"role": "ADMIN"\` dans le JSON). Des \`record\` dédiés par cas d'usage éliminent ce risque à la racine.`,
        },
        {
          id: 'sp-20',
          question: 'Qu\'est-ce que le problème N+1 en JPA / Hibernate et comment le corriger proprement ?',
          i18n: { en: { question: 'What is the JPA/Hibernate N+1 query problem and how do you fix it cleanly?' } },
          answer:
            'Le problème N+1 se produit lorsqu\'une première requête charge `N` entités parentes (ex. 50 commandes) puis que l\'accès à une relation `@OneToMany` ou `@ManyToOne` en `LAZY` déclenche **1 requête SQL supplémentaire par parent**, soit 51 allers-retours base de données au lieu d\'un seul.\n\nTrois corrections selon le contexte : **`JOIN FETCH`** dans une requête JPQL ou **`@EntityGraph`** pour charger l\'association en une requête, des **projections DTO** quand seules quelques colonnes suffisent, ou `@BatchSize` / `default_batch_fetch_size` quand la pagination SQL est nécessaire (car `JOIN FETCH` sur une collection + `Pageable` force Hibernate à paginer en mémoire).',
          code: `public interface OrderRepository extends JpaRepository<Order, Long> {
    @EntityGraph(attributePaths = {"items"})
    List<Order> findByCustomerId(Long customerId);
}`,
          language: 'java',
          deepDive: `# Maîtriser les requêtes JPA sans piège de pagination

## Pourquoi \`JOIN FETCH\` + \`Pageable\` pose problème sur \`@OneToMany\`

Une jointure 1-N duplique les lignes parentes : une \`LIMIT 20\` SQL couperait les lignes enfants au milieu d'un parent. Hibernate affiche alors \`HHH90003004: firstResult/maxResults specified with collection fetch; applying in memory\` et charge **toute la table en RAM**.

## Solution paginée fiable (requête en 2 temps)

1. Requête 1 paginée : récupérer uniquement les \`N\` IDs des parents.
2. Requête 2 : \`WHERE o.id IN (:ids)\` avec \`JOIN FETCH\` sur les enfants.

Ajoutez toujours un test vérifiant le nombre exact de requêtes SQL (via \`datasource-proxy\` ou \`hibernate.generate_statistics\`).`,
        },
        {
          id: 'sp-10',
          question: 'Comment fonctionne @Transactional (propagation, rollback, lecture seule) ?',
          i18n: { en: { question: 'How does @Transactional work (propagation, rollback rules, readOnly)?' } },
          answer:
            '`@Transactional` ouvre une transaction base de données à l\'entrée de la méthode (via le proxy AOP) et la valide au retour, ou effectue un rollback en cas d\'exception.\n\nPoints clés à connaître : par défaut, Spring n\'effectue un rollback que sur les **unchecked exceptions** (`RuntimeException` et `Error`), pas sur les checked exceptions (sauf `rollbackFor = Exception.class`). Sur les méthodes de lecture, `@Transactional(readOnly = true)` désactive le *dirty checking* Hibernate et peut router vers un replica en lecture. La propagation par défaut est `REQUIRED` (rejoint la transaction courante) ; `REQUIRES_NEW` ouvre une transaction indépendante (utile pour un journal d\'audit qui doit persister même si l\'opération métier échoue).',
          deepDive: `# Pièges transactionnels en production

## Garder les transactions courtes

Ne placez jamais d'appels HTTP externes, d'envoi d'email ou de génération de PDF dans une méthode \`@Transactional\` : la connexion JDBC reste verrouillée pendant toute la durée de l'appel réseau, ce qui sature le pool HikariCP sous charge.

## \`open-in-view\`

Désactivez \`spring.jpa.open-in-view=false\` : sinon la session Hibernate reste ouverte jusqu'au rendu JSON dans le contrôleur, masquant les requêtes N+1 et monopolisant les connexions base de données.`,
        },
      ],
    },
    {
      id: 'sp-prod',
      title: 'Sécurité, Tests & Exploitation',
      i18n: { en: { title: 'Security, Testing & Operations' } },
      questions: [
        {
          id: 'sp-12',
          question: 'Comment fonctionne la chaîne de filtres dans Spring Security 6 pour une API stateless ?',
          i18n: { en: { question: 'How does the Spring Security 6 filter chain work for a stateless API?' } },
          answer:
            'Chaque requête HTTP traverse un `SecurityFilterChain` enregistré comme bean (en remplacement de l\'ancien `WebSecurityConfigurerAdapter` supprimé en Spring Security 6). Les filtres extraient les identifiants (ex. header `Authorization: Bearer <JWT>`), authentifient l\'utilisateur via `AuthenticationManager`, puis remplissent le `SecurityContextHolder` pour la durée de la requête.\n\nPour une API stateless avec JWT, on désactive la création de session (`SessionCreationPolicy.STATELESS`), on configure CORS explicitement, et on contrôle finement les droits par route ou par `@PreAuthorize`.',
          code: `@Bean
SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    return http
        .csrf(AbstractHttpConfigurer::disable)
        .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(auth -> auth
            .requestMatchers("/actuator/health").permitAll()
            .anyRequest().authenticated())
        .oauth2ResourceServer(oauth2 -> oauth2.jwt(Customizer.withDefaults()))
        .build();
}`,
          language: 'java',
          deepDive: `# Spring Security 6 et autorisation granulaire

## CSRF : quand désactiver ou garder

Désactiver CSRF n'est acceptable que si l'API n'utilise **aucun cookie d'authentification** envoyé automatiquement par le navigateur (uniquement header \`Authorization\`). Si vous utilisez des cookies \`HttpOnly\`, conservez la protection CSRF.

## Sécurité par méthode

Activez \`@EnableMethodSecurity\` et vérifiez la propriété des ressources (\`@PreAuthorize("@orderAccess.isOwner(#id, authentication)")\`) pour prévenir les failles IDOR.`,
        },
        {
          id: 'sp-18',
          question: 'Comment rendre un service Spring Boot observable et prêt pour Kubernetes avec Actuator ?',
          i18n: { en: { question: 'How do you make a Spring Boot service observable and Kubernetes-ready with Actuator?' } },
          answer:
            '**Spring Boot Actuator** expose des endpoints opérationnels (`/actuator/health`, `/metrics`, `/prometheus`) intégrés à **Micrometer** pour les métriques et le tracing distribué (OpenTelemetry).\n\nPour Kubernetes, activez `management.endpoint.health.probes.enabled=true` afin de séparer **`/health/liveness`** (l\'application est-elle bloquée ? si KO, Kubernetes redémarre le pod) et **`/health/readiness`** (la base ou les dépendances sont-elles prêtes ? si KO, Kubernetes retire le pod du load balancer sans le redémarrer). N\'exposez jamais `/env` ou `/heapdump` sur un réseau public.',
          deepDive: `# Probes Kubernetes et séparation des ports

## Isoler le port d'administration

Configurez \`management.server.port=8081\` afin que les endpoints Actuator restent accessibles uniquement sur le réseau interne du cluster (Prometheus, kubelet) et jamais via l'Ingress public.

## Liveness vs Readiness

Ne liez **jamais** une dépendance externe (base de données, API tierce) à la *liveness probe* : si la base vacille 10 secondes, Kubernetes redémarrerait tous vos pods en boucle (crash loop) au lieu de simplement suspendre le trafic via la *readiness probe*.`,
        },
        {
          id: 'sp-19',
          question: 'Quelle stratégie de tests appliquez-vous dans un projet Spring Boot ?',
          i18n: { en: { question: 'What testing strategy do you use in a Spring Boot project?' } },
          answer:
            'On privilégie des tests rapides et ciblés plutôt que de lancer `@SpringBootTest` partout :\n\n- **Tests unitaires purs** (JUnit 5 + Mockito, sans Spring) pour la logique métier et les services.\n- **Slice tests** : `@WebMvcTest` pour tester contrôleurs, sérialisation JSON, validation et sécurité sans base de données ; `@DataJpaTest` pour les requêtes repository.\n- **Tests d\'intégration réels** avec **Testcontainers** (PostgreSQL réel plutôt que H2, dont le dialecte SQL masque les bugs de requêtes natives, migrations Flyway et verrous).',
          code: `@DataJpaTest
@Testcontainers
@AutoConfigureTestDatabase(replace = Replace.NONE)
class OrderRepositoryTest {
    @Container @ServiceConnection
    static PostgreSQLContainer<?> pg = new PostgreSQLContainer<>("postgres:16-alpine");
}`,
          language: 'java',
          deepDive: `# Slice tests et réutilisation du contexte Spring

## Pourquoi \`@ServiceConnection\` simplifie Testcontainers

Depuis Spring Boot 3.1, \`@ServiceConnection\` injecte automatiquement l'URL, l'utilisateur et le mot de passe du conteneur dans la \`DataSource\` sans écrire de \`@DynamicPropertySource\`.

## Éviter la lenteur de la suite de tests

Chaque utilisation de \`@MockitoBean\` ou de profils différents crée un nouveau contexte Spring dans le cache de test. Regroupez les tests d'intégration partageant la même configuration pour ne démarrer le contexte qu'une seule fois.`,
        },
        {
          id: 'sp-9',
          question: 'Comment gérez-vous la configuration externalisée et les profils entre dev, staging et production ?',
          i18n: { en: { question: 'How do you manage externalized configuration and profiles across environments?' } },
          answer:
            'Un même artefact JAR immuable est déployé sur tous les environnements ; seule la configuration change via les **variables d\'environnement** (prioritaires sur `application.yml`) ou un gestionnaire de secrets (Vault, AWS Secrets Manager).\n\nRegroupez les paramètres métier dans des classes fortement typées `@ConfigurationProperties` (en `record` + `@Validated`) plutôt que de disperser des `@Value("${...}")` : en cas de variable manquante ou mal typée, l\'application échoue immédiatement au démarrage (*fail fast*).',
          code: `@Validated
@ConfigurationProperties(prefix = "app.stripe")
public record StripeProperties(
    @NotBlank String apiKey,
    @Positive Duration timeout
) {}`,
          language: 'java',
          deepDive: `# Ordre de précédence de configuration Spring Boot

Du plus prioritaire au moins prioritaire :
1. Arguments de ligne de commande (\`--server.port=9000\`)
2. Variables d'environnement (\`APP_STRIPE_API_KEY\`)
3. Fichier \`application-{profile}.yml\` externe au JAR
4. Fichier \`application.yml\` embarqué

## Sécurité des secrets

Ne commitez aucun mot de passe ou clé API dans \`application-prod.yml\`. Utilisez les variables d'environnement injectées par l'orchestrateur ou un fournisseur de secrets chiffré.`,
        },
      ],
    },
  ],
};