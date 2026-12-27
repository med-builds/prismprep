import type { InterviewCategory } from '@core/models/interview.models';

export const javaCategory: InterviewCategory = {
  id: 'java',
  title: 'Java',
  color: 'background: var(--prism-success); color: white',
  description: 'JVM, mémoire, collections, Java 21+ et concurrence',
  i18n: {
    en: {
      title: 'Java',
      description: 'JVM internals, memory, collections, modern Java 21+, and concurrency',
    },
  },
  sections: [
    {
      id: 'java-jvm',
      title: 'Fondamentaux & JVM',
      i18n: { en: { title: 'Core Language & JVM' } },
      questions: [
        {
          id: 'java-8',
          question: 'Comment fonctionne le Garbage Collector dans la JVM ?',
          i18n: { en: { question: 'How does the JVM Garbage Collector work?' } },
          answer:
            'La JVM libère automatiquement les objets inatteignables depuis les GC Roots (variables locales de pile, champs statiques, threads actifs) en suivant l\'hypothèse générationnelle : la majorité des objets meurent jeunes.\n\nLe Heap est découpé en **Young Generation** (Eden + Survivor, collectes mineures rapides) et **Old Generation** (objets promus, collectes plus coûteuses). Depuis Java 17+, **G1** est le collecteur par défaut (compromis débit/latence), tandis que **ZGC générationnel** (Java 21+) vise des pauses inférieures à la milliseconde même sur des tas de plusieurs centaines de Go.',
          deepDive: `# Fonctionnement du Garbage Collector JVM

## Marquage par accessibilité (GC Roots)

Le GC ne compte pas les références (ce qui échouerait sur les cycles). Il parcourt le graphe d'objets depuis les **GC Roots** : piles des threads actifs, références statiques, classes chargées et références JNI. Tout objet non visité est éligible à la collecte.

## Organisation mémoire et collecteurs modernes

| Collecteur | Objectif | Cas d'usage |
|---|---|---|
| **G1 GC** (défaut) | Pauses prévisibles (~50-200 ms) | Services web généralistes |
| **ZGC** (Java 21+ gén.) | Pauses < 1 ms | APIs temps réel, très gros heaps |
| **Serial / Parallel** | Empreinte minimale ou débit maximal | Batchs, petits conteneurs (< 512 Mo) |

## Diagnostic en production

Activez les logs GC (\`-Xlog:gc*:file=gc.log\`) et surveillez deux métriques : le taux d'allocation (Mo/s) et la part du temps CPU passée en GC (> 5 % indique souvent une pression mémoire ou un heap sous-dimensionné).`,
        },
        {
          id: 'java-9',
          question: 'Quelle est la différence entre StackOverflowError et OutOfMemoryError ?',
          i18n: { en: { question: 'What is the difference between StackOverflowError and OutOfMemoryError?' } },
          answer:
            '**`StackOverflowError`** survient quand la pile d\'appels d\'un thread déborde, presque toujours à cause d\'une récursion infinie ou d\'une boucle de délégation (`toString()` / `equals()` cycliques).\n\n**`OutOfMemoryError`** signifie que la JVM ne peut plus allouer de mémoire, généralement dans le **Heap** (`Java heap space`), dans le **Metaspace** (fuites de classloaders) ou lors de la création de trop nombreux threads natifs. Pour diagnostiquer un OOM, capturez un heap dump avec `-XX:+HeapDumpOnOutOfMemoryError` et analysez les **dominator trees** dans Eclipse MAT.',
          deepDive: `# StackOverflowError vs OutOfMemoryError

## Pile (Stack) vs Tas (Heap)

- **Stack** : une pile par thread, stocke les frames d'appel, primitives locales et références. Taille configurable par \`-Xss\` (1 Mo par défaut sur Linux x64).
- **Heap** : partagé entre tous les threads, stocke toutes les instances d'objets. Taille bornée par \`-Xmx\`.

## Variantes fréquentes d'OutOfMemoryError

1. \`Java heap space\` : rétention d'objets (caches non bornés, collections statiques, listeners non désabonnés) ou charge légitime supérieure à \`-Xmx\`.
2. \`Metaspace\` : génération dynamique répétée de classes (proxies CGLIB/ByteBuddy, redéploiements).
3. \`unable to create native thread\` : trop de threads OS créés (un bon signal pour migrer vers un pool borné ou des Virtual Threads).`,
        },
        {
          id: 'java-10',
          question: 'Comment identifier et éviter les fuites mémoire en Java ?',
          i18n: { en: { question: 'How do you detect and prevent memory leaks in Java?' } },
          answer:
            'En Java, une fuite mémoire survient quand des objets inutilisés restent atteignables depuis une GC Root et ne peuvent donc pas être collectés. Les causes classiques sont les caches non bornés (`HashMap` statique sans éviction), les listeners non désenregistrés, les `ThreadLocal` jamais nettoyés dans un pool de threads, et les flux/connexions non fermés.\n\nPour diagnostiquer : observez une courbe mémoire en dents de scie dont le plancher monte après chaque GC complet, enregistrez avec **Java Flight Recorder (JFR)** puis inspectez un heap dump dans **Eclipse MAT** ou **VisualVM**.',
          code: `try (var conn = dataSource.getConnection();
     var stmt = conn.prepareStatement("SELECT id FROM orders WHERE status = ?")) {
    stmt.setString(1, "PENDING");
    // conn et stmt sont fermés automatiquement même en cas d'exception
}`,
          language: 'java',
          deepDive: `# Prévention et diagnostic des fuites mémoire

## Causes récurrentes en production

- **Caches maison** : remplacez un \`ConcurrentHashMap\` illimité par **Caffeine** avec \`maximumSize\` et \`expireAfterWrite\`.
- **\`ThreadLocal\` sur pools de threads** : appelez systématiquement \`remove()\` dans un bloc \`finally\`, ou migrez vers \`ScopedValue\` (Java 21+ preview / 25).
- **Classes internes non statiques** : elles capturent une référence implicite \`Outer.this\`. Déclarez-les \`static\` dès qu'elles n'accèdent pas à l'instance englobante.

## Workflow JFR en production

\`\`\`bash
jcmd <pid> JFR.start name=leak settings=profile duration=10m filename=leak.jfr
jcmd <pid> GC.heap_dump /tmp/heap.hprof
\`\`\`

JFR a un surcoût inférieur à 1 % et permet de corréler les sites d'allocation exacts avec la rétention mémoire.`,
        },
        {
          id: 'java-13',
          question: 'Quelle différence entre checked exceptions, unchecked exceptions et Error ?',
          i18n: { en: { question: 'What is the difference between checked exceptions, unchecked exceptions, and Errors?' } },
          answer:
            'Toutes héritent de `Throwable` :\n\n- **Checked exceptions** (`IOException`, `SQLException`) : vérifiées à la compilation, obligent l\'appelant à les attraper ou les déclarer (`throws`). Utiles pour les pannes externes récupérables.\n- **Unchecked exceptions** (`RuntimeException` : `IllegalArgumentException`, `NullPointerException`) : représentent des bugs de programmation ou violations de contrat non récupérables localement.\n- **`Error`** (`OutOfMemoryError`, `StackOverflowError`) : pannes graves de la JVM qu\'une application ne doit pas tenter d\'attraper.\n\nEn pratique moderne (Spring, lambdas/Streams), on privilégie des exceptions métier **unchecked** ciblées avec un gestionnaire global plutôt que de polluer toutes les signatures avec `throws`.',
          deepDive: `# Hiérarchie des exceptions Java

## Quand convertir une checked exception

Dans une couche d'accès aux données ou un appel HTTP, encapsulez la checked exception bas niveau dans une exception métier non vérifiée en conservant toujours la cause d'origine (\`new OrderPersistenceException("Échec sauvegarde", cause)\`) afin de préserver la stack trace.

## Ce qu'il faut éviter

- Avaler silencieusement une exception dans un \`catch\` vide.
- Attraper \`Exception\` ou \`Throwable\` trop tôt sans re-lever ou journaliser le contexte.
- Utiliser des exceptions pour du contrôle de flux nominal (la construction de la stack trace est coûteuse).`,
        },
        {
          id: 'java-5',
          question: 'Comment fonctionne la généricité en Java et que signifie le type erasure ?',
          i18n: { en: { question: 'How do Java generics work and what is type erasure?' } },
          answer:
            'La généricité garantit la sûreté de typage à la compilation sans casts manuels (`List<Order>`). Par compatibilité historique avec le bytecode antérieur à Java 5, le compilateur applique le **type erasure** : les paramètres de type sont remplacés par leur borne (`Object` ou la borne `extends`) dans le bytecode, et les casts nécessaires sont insérés automatiquement.\n\nConséquences directes : impossible d\'écrire `new T()`, `instanceof List<String>` ou de surcharger deux méthodes qui ne diffèrent que par leur type générique. Pour la variance, appliquez la règle **PECS** : *Producer Extends* (`? extends T`), *Consumer Super* (`? super T`).',
          code: `// PECS : src produit des T (? extends), dst consomme des T (? super)
public static <T> void copy(List<? extends T> src, List<? super T> dst) {
    for (T item : src) {
        dst.add(item);
    }
}`,
          language: 'java',
          deepDive: `# Type Erasure et Variance (PECS)

## Pourquoi les génériques sont invariants

\`List<Integer>\` n'est pas un sous-type de \`List<Number>\`. Si c'était le cas, on pourrait insérer un \`Double\` dans une \`List<Integer>\` via une référence \`List<Number>\` et casser la sûreté de type à l'exécution.

## PECS en une règle mnémotechnique

- **\`? extends T\`** : lecture sûre en tant que \`T\`, écriture interdite (sauf \`null\`).
- **\`? super T\`** : écriture sûre d'un \`T\` ou sous-type, lecture uniquement en \`Object\`.`,
        },
      ],
    },
    {
      id: 'java-collections',
      title: 'Collections & Java moderne (17–25)',
      i18n: { en: { title: 'Collections & Modern Java (17–25)' } },
      questions: [
        {
          id: 'java-17',
          question: 'Comment fonctionne HashMap en interne et pourquoi le contrat equals/hashCode est-il critique ?',
          i18n: { en: { question: 'How does HashMap work internally and why does the equals/hashCode contract matter?' } },
          answer:
            '`HashMap` repose sur un tableau de buckets indexé par le hash de la clé (`(n - 1) & hash`). En cas de collision, les entrées d\'un même bucket forment une liste chaînée qui se transforme en **arbre rouge-noir** (`O(log n)`) dès qu\'un bucket dépasse 8 éléments (si la capacité du tableau est d\'au moins 64). Quand le facteur de charge dépasse `0.75`, la table double de taille et réindexe ses entrées.\n\nContrat impératif : si `a.equals(b)` est vrai, `a.hashCode() == b.hashCode()` doit l\'être aussi. De plus, les clés doivent être **immuables** (`String`, `UUID`, `record`), sinon modifier un champ après insertion rend la clé introuvable.',
          deepDive: `# Internes de HashMap

## Étapes d'un \`put(key, value)\`

1. Calcul du hash avec brassage des bits de poids fort : \`(h = key.hashCode()) ^ (h >>> 16)\`.
2. Index du bucket : \`(table.length - 1) & hash\` (possible car la capacité est toujours une puissance de 2).
3. Parcours du bucket : si une clé vérifie \`hash == e.hash && (key == e.key || key.equals(e.key))\`, la valeur est remplacée ; sinon insertion en fin de chaîne ou dans l'arbre rouge-noir.
4. Redimensionnement (\`resize\`) si \`size > capacity * loadFactor\`.

## Mauvais usages courants

- Utiliser une entité JPA mutable comme clé de \`HashMap\` ou élément de \`HashSet\`.
- Oublier de redéfinir \`hashCode()\` après avoir redéfini \`equals()\` : deux objets égaux atterrissent dans des buckets différents.`,
        },
        {
          id: 'java-18',
          question: 'Comment ConcurrentHashMap assure-t-il la sûreté entre threads sans bloquer toute la table ?',
          i18n: { en: { question: 'How does ConcurrentHashMap guarantee thread safety without locking the entire map?' } },
          answer:
            'Contrairement à `Collections.synchronizedMap()` qui pose un verrou global sur chaque opération, `ConcurrentHashMap` (Java 8+) combine des **lectures sans verrou** (champs `volatile`) avec des opérations **CAS** (`Compare-And-Swap`) pour insérer dans un bucket vide, et ne synchronise que la **tête du bucket concerné** en cas de collision.\n\nEn contrepartie, les clés et valeurs `null` sont interdites (pour éviter toute ambiguïté entre clé absente et valeur `null` en contexte concurrent) et ses itérateurs sont **weakly consistent** (pas de `ConcurrentModificationException`).',
          code: `var counters = new ConcurrentHashMap<String, Long>();
// Opération atomique : évite la race condition get() + put()
counters.merge(endpoint, 1L, Long::sum);`,
          language: 'java',
          deepDive: `# Concurrence dans ConcurrentHashMap

## Opérations composées atomiques

Un enchaînement \`if (!map.containsKey(k)) map.put(k, v)\` reste vulnérable aux race conditions même avec \`ConcurrentHashMap\`. Utilisez toujours les méthodes atomiques : \`putIfAbsent\`, \`computeIfAbsent\`, \`compute\` et \`merge\`.

## Attention au blocage dans \`computeIfAbsent\`

La lambda passée à \`computeIfAbsent\` s'exécute sous verrou du bucket : n'y effectuez jamais d'appel réseau ou d'accès base de données lent, au risque de bloquer les écritures sur les clés partageant le même bucket.`,
        },
        {
          id: 'java-20',
          question: 'À quoi servent les Records, les Sealed Classes et le Pattern Matching depuis Java 17/21 ?',
          i18n: { en: { question: 'What are Records, Sealed Classes, and Pattern Matching used for in Java 17/21?' } },
          answer:
            'Ces trois fonctionnalités apportent la **modélisation algébrique de données** (Data-Oriented Programming) à Java :\n\n- **`record`** (Java 16) : porteur de données immuable qui génère constructeur canonique, accesseurs, `equals`, `hashCode` et `toString`, idéal pour les DTO et événements.\n- **`sealed interface/class`** (Java 17) : restreint la liste exacte des sous-types autorisés (`permits`).\n- **Pattern Matching pour `switch` et déconstruction de records** (Java 21) : permet au compilateur de vérifier l\'**exhaustivité** des cas sans branche `default` fragile.',
          code: `sealed interface PaymentResult permits Approved, Declined {}
record Approved(String txId, long amountCents) implements PaymentResult {}
record Declined(String reason) implements PaymentResult {}

String format(PaymentResult res) {
    return switch (res) {
        case Approved(var txId, var cents) -> "OK " + txId + " (" + cents + "c)";
        case Declined(var reason) -> "Refusé : " + reason;
    };
}`,
          language: 'java',
          deepDive: `# Data-Oriented Programming en Java moderne

## Constructeur compact de Record

Un \`record\` peut valider ou normaliser ses invariants dans un constructeur compact sans répéter les affectations :

\`\`\`java
public record Email(String value) {
    public Email {
        if (value == null || !value.contains("@")) {
            throw new IllegalArgumentException("Email invalide");
        }
        value = value.trim().toLowerCase();
    }
}
\`\`\`

## Pourquoi éviter les Records pour les entités JPA

Hibernate repose sur des proxies mutables et un constructeur sans argument ; les \`record\` sont \`final\` et immuables. Utilisez-les pour les **projections Spring Data** et les **DTO API**, pas pour les \`@Entity\`.`,
        },
        {
          id: 'java-22',
          question: 'Comment fonctionnent les Streams et Optional, et quand faut-il éviter parallelStream() ?',
          i18n: { en: { question: 'How do Streams and Optional work, and when should you avoid parallelStream()?' } },
          answer:
            'Un **Stream** décrit un pipeline déclaratif de transformations sur une source de données. Les opérations intermédiaires (`filter`, `map`, `flatMap`) sont **paresseuses** : rien ne s\'exécute tant qu\'une opération terminale (`toList`, `reduce`, `findFirst`) n\'est pas invoquée, et les éléments traversent le pipeline un par un (fusion de boucles et court-circuitage).\n\n**`Optional<T>`** rend l\'absence explicite en type de retour de méthode (jamais en champ d\'entité ni en paramètre). Évitez `parallelStream()` pour les tâches I/O ou les petites collections : il partage le `ForkJoinPool.commonPool()` global de toute la JVM et peut affamer le reste de l\'application.',
          code: `List<String> activeEmails = users.stream()
    .filter(User::active)
    .map(User::email)
    .distinct()
    .toList();`,
          language: 'java',
          deepDive: `# Streams paresseux et bon usage d'Optional

## Ordre des opérations dans un Stream

Placez toujours \`filter\` avant \`map\` ou \`sorted\` pour réduire le nombre d'éléments transformés. Privilégiez \`toList()\` (Java 16+, immuable) plutôt que \`collect(Collectors.toList())\` quand vous n'avez pas besoin de muter le résultat.

## Pièges avec \`Optional\`

- \`orElse(computeDefault())\` évalue \`computeDefault()\` **même si la valeur est présente**. Utilisez \`orElseGet(this::computeDefault)\` dès que le calcul a un coût.
- N'appelez jamais \`get()\` sans contrôle ; préférez \`orElseThrow()\`, \`map()\` ou \`flatMap()\`.`,
        },
        {
          id: 'java-16',
          question: 'Pourquoi String est-il immuable en Java et quand utiliser StringBuilder ?',
          i18n: { en: { question: 'Why is String immutable in Java and when should you use StringBuilder?' } },
          answer:
            'L\'immutabilité de `String` autorise le **String Pool** (partage mémoire des littéraux), le **cache du `hashCode()`** (idéal comme clé de `HashMap`), la **sûreté entre threads** sans synchronisation, et la **sécurité** (un chemin de fichier ou une URL validée ne peut pas être mutée après coup).\n\nUne concaténation simple (`a + b`) est optimisée par le compilateur via `invokedynamic` (`StringConcatFactory`), mais une concaténation **en boucle** recrée un objet à chaque itération (`O(n²)`). Dans une boucle, utilisez **`StringBuilder`** (`StringBuffer` est obsolète car synchronisé inutilement).',
          deepDive: `# Compact Strings et concaténation

## Compact Strings (Java 9+)

En interne, \`String\` stocke un \`byte[]\` accompagné d'un indicateur d'encodage (\`LATIN1\` = 1 octet/caractère ou \`UTF16\` = 2 octets/caractère), divisant par deux l'empreinte mémoire de la majorité des chaînes ASCII/européennes.

## \`String::intern()\`

Réservez \`intern()\` aux ensembles bornés de chaînes très répétées ; interner des chaînes dynamiques (IDs, requêtes utilisateur) augmente inutilement la pression sur le String Pool.`,
        },
      ],
    },
    {
      id: 'java-concurrency',
      title: 'Concurrence & Performance',
      i18n: { en: { title: 'Concurrency & Performance' } },
      questions: [
        {
          id: 'java-26',
          question: 'Quelle est la différence entre synchronized, volatile et les classes Atomic ?',
          i18n: { en: { question: 'What is the difference between synchronized, volatile, and Atomic classes?' } },
          answer:
            'Le modèle mémoire Java (JMM) distingue deux propriétés : la **visibilité** (un thread voit les écritures récentes des autres) et l\'**atomicité** (une opération composée ne peut pas être interrompue).\n\n- **`volatile`** garantit la **visibilité** et interdit certains réordonnancements CPU, mais pas l\'atomicité (`count++` reste non sûr).\n- **`synchronized`** (ou `ReentrantLock`) garantit **visibilité et exclusion mutuelle** sur un bloc critique.\n- **`AtomicInteger` / `LongAdder`** garantissent l\'atomicité sans verrou bloquant grâce aux instructions CPU **CAS** (`Compare-And-Swap`).',
          code: `private volatile boolean running = true;       // drapeau d'arrêt : visibilité seule
private final LongAdder requests = new LongAdder(); // compteur très disputé : sans verrou`,
          language: 'java',
          deepDive: `# Modèle mémoire Java (happens-before)

## Choisir la bonne primitive

| Besoin | Primitive recommandée |
|---|---|
| Drapeau booléen lu par N threads, écrit par 1 | \`volatile\` |
| Compteur simple ou référence mise à jour atomiquement | \`AtomicLong\`, \`AtomicReference\` |
| Compteur à très forte contention en écriture | \`LongAdder\` |
| Invariant portant sur plusieurs champs | \`ReentrantLock\` ou \`synchronized\` |

## Pourquoi \`ReentrantLock\` plutôt que \`synchronized\` avec Virtual Threads (Java 21)

En Java 21, bloquer sur de l'I/O dans un bloc \`synchronized\` provoque du *thread pinning* du carrier thread (corrigé en Java 24 via JEP 491). \`ReentrantLock\` évite ce blocage dès Java 21.`,
        },
        {
          id: 'java-27',
          question: 'Comment fonctionnent les Virtual Threads (Java 21) par rapport à un ExecutorService classique ?',
          i18n: { en: { question: 'How do Java 21 Virtual Threads compare to a traditional ExecutorService?' } },
          answer:
            'Un thread classique (`platform thread`) correspond 1:1 à un thread du système d\'exploitation (~1 Mo de pile, changement de contexte noyau coûteux), ce qui limite une JVM à quelques milliers de threads.\n\nLes **Virtual Threads** (Project Loom, Java 21) sont gérés par la JVM et multiplexés sur un petit pool de *carrier threads*. Dès qu\'un virtual thread bloque sur une opération I/O (HTTP, JDBC, socket), la JVM le **démonte** de son carrier thread pour exécuter un autre virtual thread. On conserve un code impératif lisible (un thread par requête) tout en passant à l\'échelle sur des centaines de milliers d\'opérations I/O concurrentes.',
          code: `try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
    Future<User> user = executor.submit(() -> userClient.fetch(id));
    Future<List<Order>> orders = executor.submit(() -> orderClient.list(id));
    return new Profile(user.get(), orders.get());
}`,
          language: 'java',
          deepDive: `# Virtual Threads en production

## Quand les utiliser (et quand ne pas les utiliser)

- **Idéal pour les charges I/O-bound** : appels REST, requêtes SQL, lectures disque, messaging.
- **Inutile pour les charges CPU-bound** : le nombre de cœurs physiques reste le goulot ; un \`ForkJoinPool\` ou un pool fixe de taille \`availableProcessors()\` reste plus adapté.

## Erreurs à éviter

- **Ne jamais pooler les Virtual Threads** : ils sont conçus pour être créés à la demande et jetés après usage. Pour limiter la concurrence vers une base de données, utilisez un \`Semaphore\`, pas un thread pool.`,
        },
        {
          id: 'perf-1',
          question: 'Quelle démarche suivez-vous pour diagnostiquer un problème de performance sur une application Java ?',
          i18n: { en: { question: 'How do you diagnose a performance bottleneck in a Java application?' } },
          answer:
            'On ne devine jamais avant de mesurer. La démarche suit trois étapes :\n\n1. **Qualifier le symptôme** : latence p95/p99, débit, saturation CPU, pauses GC ou épuisement des pools (threads, connexions JDBC).\n2. **Profiler en conditions réelles** avec **Java Flight Recorder (JFR)** ou **async-profiler** pour obtenir un *flamegraph* CPU et allocations (surcoût < 2 %, utilisable en production).\n3. **Traiter le vrai goulot** : dans 80 % des cas backend, c\'est une requête SQL sans index, un problème N+1 ou un appel réseau synchrone non mis en cache avant même d\'être un problème de JVM.',
          deepDive: `# Méthode de profiling Java

## Lire un Flamegraph

- **Largeur de la barre** : temps CPU (ou octets alloués) passé dans la méthode et ses enfants. Cherchez les plateaux larges en haut de pile.
- **CPU vs Wall-clock** : un profil CPU ignore les threads en attente d'I/O ou de verrous. Pour un service lent à faible CPU, capturez un profil **wall-clock** ou **lock contention**.

## Ordre d'impact des optimisations

1. Architecture et accès données (N+1, index, batching, cache).
2. Complexité algorithmique et sérialisation (JSON, allocations répétées).
3. Réglage JVM (choix du GC, taille du heap) uniquement en dernier recours.`,
        },
      ],
    },
  ],
};