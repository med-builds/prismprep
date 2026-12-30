import type { InterviewCategory } from '@core/models/interview.models';

export const javaCategory: InterviewCategory = {
  id: 'java',
  title: 'Java',
  color: 'background: var(--prism-success); color: white',
  description: 'Langage, collections, JVM, Java moderne et concurrence',
  i18n: {
    en: {
      title: 'Java',
      description: 'Language, collections, JVM, modern Java and concurrency',
    },
  },
  sections: [
    {
      id: 'java-jvm',
      title: 'Fondamentaux du langage',
      i18n: {
        en: {
          title: 'Language Fundamentals',
        },
      },
      questions: [
        {
          id: 'java-v3-oop',
          question: 'Comment distinguer une classe, une interface et le polymorphisme en Java ?',
          i18n: {
            en: {
              question: 'How do classes, interfaces, and polymorphism differ in Java?',
            },
          },
          answer:
            "Une classe définit données et comportement ; une interface définit un contrat de type qu'une classe peut implémenter. Le polymorphisme permet d'utiliser une implémentation via ce contrat et d'exécuter la méthode redéfinie à l'exécution.",
          example:
            'Un service reçoit un PaymentGateway ; deux implémentations peuvent payer par carte ou via un prestataire de test.',
          deepDive:
            "Choisissez une interface quand plusieurs comportements ou une frontière de dépendance le justifient. Une classe abstraite peut partager état et implémentation ; l'héritage implique un contrat de substitution.",
        },
        {
          id: 'java-v3-values',
          question: 'Java passe-t-il les objets par référence ou par valeur ?',
          i18n: {
            en: {
              question: 'Does Java pass objects by reference or by value?',
            },
          },
          answer:
            "Java passe toujours les arguments par valeur. Pour un objet, la valeur copiée est une référence : le paramètre et l'appelant peuvent désigner le même objet, mais réaffecter le paramètre ne change pas la variable de l'appelant.",
          example:
            "Une méthode qui appelle list.add modifie la liste partagée ; list = new ArrayList<>() ne réaffecte pas la variable de l'appelant.",
          deepDive:
            'Prédisez le résultat des deux appels et expliquez pourquoi les références final ne rendent pas un objet immuable.',
        },
        {
          id: 'java-16',
          question: 'Pourquoi String est-il immuable en Java et quand utiliser StringBuilder ?',
          i18n: {
            en: {
              question: 'Why is String immutable in Java and when should you use StringBuilder?',
            },
          },
          answer:
            'String est immuable : le contenu ne change pas après création, ce qui facilite le partage et les clés de dictionnaire. Le compilateur optimise de nombreuses concaténations simples. Pour accumuler des morceaux dans une boucle, StringBuilder évite les chaînes intermédiaires répétées.',
          deepDive:
            "StringBuffer fournit une synchronisation utile dans certains usages, mais un builder local n'en a pas besoin. Compact Strings est une optimisation d'implémentation, pas un contrat de représentation.",
          example:
            'Construire un CSV ligne par ligne avec StringBuilder ; pour deux chaînes, a + b suffit généralement.',
        },
        {
          id: 'java-13',
          question: 'Quelle différence entre checked exceptions, unchecked exceptions et Error ?',
          i18n: {
            en: {
              question:
                'What is the difference between checked exceptions, unchecked exceptions, and Errors?',
            },
          },
          answer:
            "Throwable regroupe Exception et Error. Les checked exceptions doivent être attrapées ou déclarées. RuntimeException et Error sont non vérifiées. Le choix dépend du contrat de l'API : une erreur métier prévue peut être une RuntimeException et une IOException peut être récupérable.",
          deepDive:
            "Ne transformez pas une exception en simple message qui perd la cause. Au niveau d'une frontière, traduisez-la en exception métier utile ou réponse HTTP sans détails internes.",
          example:
            'Un résultat invalide est signalé par IllegalArgumentException ; une lecture de fichier peut produire IOException.',
        },
        {
          id: 'java-5',
          question: 'Comment fonctionne la généricité en Java et que signifie le type erasure ?',
          i18n: {
            en: {
              question: 'How do Java generics work and what is type erasure?',
            },
          },
          answer:
            "Les génériques donnent des contrats de types vérifiés à la compilation. L'effacement remplace les variables de type par leur borne et le compilateur insère les adaptations nécessaires. Les types paramétrés sont invariants. Avec PECS, ? extends T permet de lire des T et ? super T d'en ajouter.",
          code: '// PECS : src produit des T (? extends), dst consomme des T (? super)\npublic static <T> void copy(List<? extends T> src, List<? super T> dst) {\n    for (T item : src) {\n        dst.add(item);\n    }\n}',
          language: 'java',
          deepDive:
            'Expliquez pourquoi instanceof List<?> est possible, contrairement au test général instanceof List<String>. Les méthodes pont peuvent maintenir le polymorphisme après effacement.',
          example:
            "List<Integer> n'est pas une List<Number>, mais peut être passée à une méthode qui lit List<? extends Number>.",
        },
        {
          id: 'java-v4-junit',
          question:
            'Une fonction de remise accepte des montants négatifs : quels tests JUnit écrire avant de la corriger ?',
          i18n: {
            en: {
              question:
                'A discount function accepts negative amounts: which JUnit tests would you write first?',
            },
          },
          answer:
            'Commencez par un test de la règle métier, puis les limites : zéro, minimum, maximum, montant négatif et cas nominal. Un test paramétré évite les répétitions ; assertThrows vérifie le contrat d’erreur. Le test doit échouer avant le correctif et réussir après.',
          example:
            'Si la règle interdit les montants négatifs, -1 doit provoquer IllegalArgumentException, alors que 0 doit rester autorisé.',
          deepDive:
            'Ne testez pas une méthode privée ou un enchaînement de mocks à la place du résultat utile. Si le contrat change, les tests documentent les différences.',
          language: 'java',
          code: "@ParameterizedTest\n@ValueSource(ints = {-1, -100})\nvoid rejectsNegativeAmount(int cents) {\n    assertThrows(IllegalArgumentException.class, () -> discount(cents));\n}\n@Test\nvoid acceptsZero() {\n    assertEquals(0, discount(0));\n}\n// discount : fonction de l'application testée",
        },
      ],
    },
    {
      id: 'java-collections',
      title: 'Collections & Java moderne',
      i18n: {
        en: {
          title: 'Collections & Modern Java',
        },
      },
      questions: [
        {
          id: 'java-v3-collections',
          question: 'Quand choisir List, Set ou Map, et quelles implémentations utiliser ?',
          i18n: {
            en: {
              question: 'When should you choose List, Set, or Map?',
            },
          },
          answer:
            'List conserve une séquence et accepte les doublons ; Set représente des éléments uniques ; Map associe clés et valeurs. ArrayList convient aux parcours et accès indicés, HashSet/HashMap aux recherches moyennes rapides, TreeSet/TreeMap aux opérations triées en O(log n).',
          example:
            'Pour dédupliquer des identifiants, utilisez un Set ; pour chercher un utilisateur par ID, une Map.',
          deepDive:
            'LinkedHashMap conserve un ordre défini ; ArrayList insertion au milieu implique un décalage. Comparez mémoire, ordre, mutation et concurrence, pas seulement la complexité.',
        },
        {
          id: 'java-v3-equality',
          question: 'Quelle différence entre ==, equals et hashCode ?',
          i18n: {
            en: {
              question: 'What is the difference between ==, equals, and hashCode?',
            },
          },
          answer:
            "Pour les objets, == compare l'identité des références ; equals peut exprimer une égalité de valeur. hashCode doit être identique pour deux objets égaux et stable si les champs d'égalité ne changent pas. Deux hashes identiques ne prouvent pas l'égalité.",
          example:
            'Deux String créées séparément avec le même texte peuvent être equals sans avoir la même référence.',
          code: 'var a = new String("Paris");\nvar b = new String("Paris");\nSystem.out.println(a == b);      // false\nSystem.out.println(a.equals(b)); // true',
          language: 'java',
          deepDive:
            'Écrivez un test qui insère deux valeurs équivalentes dans un HashSet et vérifie une seule entrée. Redéfinissez equals et hashCode ensemble.',
        },
        {
          id: 'java-17',
          question:
            'Comment fonctionne HashMap et pourquoi faut-il respecter le contrat equals/hashCode ?',
          i18n: {
            en: {
              question: 'How does HashMap work and why is the equals/hashCode contract important?',
            },
          },
          answer:
            "HashMap répartit les clés selon leur hash et teste equals pour les collisions. Les accès sont généralement en temps constant moyen si les hashes sont bien distribués. HotSpot/OpenJDK adapte certains buckets très chargés en arbres, sous des conditions d'implémentation. Une clé doit conserver une égalité et un hash stables pendant son utilisation.",
          deepDive:
            "Deux clés égales doivent avoir le même hash ; l'inverse est faux. Une clé record n'est pas nécessairement profondément immuable. Comparez les garanties de HashMap et TreeMap.",
          example:
            'Une clé contenant un statut mutable peut ne plus être retrouvée après modification du champ utilisé par hashCode.',
        },
        {
          id: 'java-20',
          question:
            'À quoi servent les Records, les Sealed Classes et le Pattern Matching depuis Java 17/21 ?',
          i18n: {
            en: {
              question:
                'What are Records, Sealed Classes, and Pattern Matching used for in Java 17/21?',
            },
          },
          answer:
            "Un record (Java 16) définit une structure de données avec accesseurs et égalité générés. Sealed (Java 17) limite les sous-types directs. Le pattern matching de switch et les record patterns (Java 21) permettent des variantes exhaustives. L'immuabilité des composants de record est superficielle.",
          code: 'sealed interface PaymentResult permits Approved, Declined {}\nrecord Approved(String txId, long amountCents) implements PaymentResult {}\nrecord Declined(String reason) implements PaymentResult {}\n\nString format(PaymentResult res) {\n    return switch (res) {\n        case Approved(var txId, var cents) -> "OK " + txId + " (" + cents + "c)";\n        case Declined(var reason) -> "Refusé : " + reason;\n    };\n}',
          language: 'java',
          deepDive:
            'Utilisez un constructeur compact pour valider et copier les composants mutables. Une hiérarchie sealed facilite les traitements exhaustifs, sous réserve de traiter null lorsque nécessaire.',
          example:
            "Une liste passée à un record peut encore changer si elle n'a pas été copiée ; List.copyOf impose une collection non modifiable.",
        },
        {
          id: 'java-22',
          question: 'Comment fonctionnent les Streams et quand éviter parallelStream() ?',
          i18n: {
            en: {
              question: 'How do streams work, and when should parallelStream be avoided?',
            },
          },
          answer:
            'Un Stream compose des opérations intermédiaires paresseuses puis une opération terminale. Le pipeline peut court-circuiter ; sorted et distinct peuvent nécessiter de conserver des données. parallelStream utilise normalement le pool ForkJoin commun ; paralléliser une petite collection ou des appels bloquants peut coûter plus cher.',
          code: 'List<String> activeEmails = users.stream()\n    .filter(User::active)\n    .map(User::email)\n    .distinct()\n    .toList();',
          language: 'java',
          deepDive:
            "Changez l'ordre filter/map uniquement si les opérations restent équivalentes. Mesurez la parallélisation sur le workload réel et évitez les effets de bord.",
          example:
            "Filtrer les utilisateurs actifs puis extraire leurs emails : toList retourne une liste non modifiable, sans garantir l'immuabilité des éléments.",
        },
        {
          id: 'java-v3-optional',
          question: 'Comment utiliser Optional sans multiplier les vérifications de null ?',
          i18n: {
            en: {
              question: 'How do you use Optional without repeated null checks?',
            },
          },
          answer:
            "Optional exprime une valeur de retour éventuellement absente. map et flatMap composent les transformations ; orElseGet évalue le défaut seulement en cas d'absence. Évitez get sans garantie et les Optional null.",
          example:
            'Un repository peut retourner Optional<User> ; le service convertit le résultat en DTO ou retourne une erreur métier.',
          deepDive:
            "Prédisez la différence entre orElse(expensive()) et orElseGet(this::expensive). N'utilisez pas Optional comme remplacement automatique de tous les champs nullable.",
        },
        {
          id: 'java-v4-frequency',
          question:
            'Comment détecter un doublon dans la liste d’identifiants non nuls [4, 7, 4, 2] sans comparer chaque paire ?',
          i18n: {
            en: {
              question:
                'How do you detect a duplicate in the non-null ID list [4, 7, 4, 2] without comparing every pair?',
            },
          },
          answer:
            'Un HashSet mémorise les identifiants déjà vus. Parcourez la liste et signalez un doublon lorsque add retourne false. Le coût attendu est O(n) en temps et O(n) au pire en mémoire, contre O(n²) pour deux boucles en général.',
          example: '[4, 7, 4, 2] retourne true ; une liste vide retourne false.',
          deepDive:
            'La méthode peut s’arrêter au premier doublon. Une variante comptant les occurrences exige une Map ; pour des volumes supérieurs à la mémoire disponible, un tri externe peut être préférable.',
          language: 'java',
          code: 'static boolean hasDuplicate(List<Long> ids) {\n    Set<Long> seen = new HashSet<>();\n    for (long id : ids) {\n        if (!seen.add(id)) return true;\n    }\n    return false;\n}',
        },
        {
          id: 'java-v4-complexity',
          question:
            'Une jointure en mémoire prend O(n × m) : comment la ramener à O(n + m) en moyenne ?',
          i18n: {
            en: {
              question: 'How can you reduce an in-memory join from O(n × m) to expected O(n + m)?',
            },
          },
          answer:
            'Construisez un index HashMap du côté à clé unique, puis effectuez une recherche par élément du second côté. Vous remplacez les comparaisons répétées par des accès attendus en temps constant. Le coût mémoire vaut O(m) pour l’index.',
          example:
            'Associez 100 000 commandes à 10 000 clients avec un index par identifiant de client plutôt que de reparcourir tous les clients pour chaque commande.',
          deepDive:
            'Une jointure N-N peut produire beaucoup de résultats : ajoutez le coût de la sortie. Si une base relationnelle contient déjà les deux ensembles, examinez d’abord une jointure SQL.',
        },
      ],
    },
    {
      id: 'java-concurrency',
      title: 'JVM, Concurrence & Performance',
      i18n: {
        en: {
          title: 'JVM, Concurrency & Performance',
        },
      },
      questions: [
        {
          id: 'java-8',
          question: 'Comment fonctionne le Garbage Collector dans la JVM ?',
          i18n: {
            en: {
              question: 'How does the JVM Garbage Collector work?',
            },
          },
          answer:
            'Le GC identifie les objets atteignables depuis les racines (threads, références statiques, JNI) puis peut récupérer la mémoire des autres. G1 est le choix par défaut de HotSpot sur les configurations serveur depuis Java 9. G1 et ZGC ont des organisations et objectifs distincts ; les générations ne sont pas un découpage universel.',
          deepDive:
            'Comparez les pauses, le débit et les allocations avec les logs GC et JFR. Choisissez un collecteur selon le service et des mesures, pas un seuil de pause universel.',
          example:
            "Une liste accessible conserve ses éléments même si l'application n'en a plus besoin.",
        },
        {
          id: 'java-9',
          question: 'Quelle est la différence entre StackOverflowError et OutOfMemoryError ?',
          i18n: {
            en: {
              question: 'What is the difference between StackOverflowError and OutOfMemoryError?',
            },
          },
          answer:
            "StackOverflowError indique qu'une pile d'appels ne peut plus accueillir de frames, par exemple lors d'une récursion trop profonde. OutOfMemoryError indique une allocation impossible : tas, métadonnées, mémoire directe ou ressources natives. Ce ne sont pas les mêmes causes ni les mêmes outils de diagnostic.",
          deepDive:
            'Lisez le message et le stack trace, puis examinez les logs GC ou un heap dump si la cause concerne les objets Java. Pour les ressources natives, examinez aussi les limites du processus.',
          example:
            "Une fonction récursive sans condition d'arrêt déborde la pile ; un cache illimité peut remplir le tas.",
        },
        {
          id: 'java-10',
          question: 'Comment identifier et éviter les fuites mémoire en Java ?',
          i18n: {
            en: {
              question: 'How do you detect and prevent memory leaks in Java?',
            },
          },
          answer:
            'Une fuite de mémoire Java apparaît lorsque des objets devenus inutiles restent atteignables. Les caches non bornés, listeners, ThreadLocal et références globales sont des suspects typiques. Un défaut de fermeture de ressources est distinct : il peut épuiser des connexions ou des descripteurs sans retenir beaucoup de tas.',
          code: 'try (var conn = dataSource.getConnection();\n     var stmt = conn.prepareStatement("SELECT id FROM orders WHERE status = ?")) {\n    stmt.setString(1, "PENDING");\n    // conn et stmt sont fermés automatiquement même en cas d\'exception\n}',
          language: 'java',
          deepDive:
            "Comparez les populations d'objets après GC et les chemins de rétention avec un heap dump. Mesurez JFR sur le service concerné ; bornez les caches et fermez les ressources avec try-with-resources.",
          example:
            'Un cache de profils conserve chaque ID visité, même ceux qui ne seront jamais relus.',
        },
        {
          id: 'java-v3-race',
          question: 'Comment reconnaître et corriger une race condition ?',
          i18n: {
            en: {
              question: 'How do you recognize and fix a race condition?',
            },
          },
          answer:
            "Une race condition dépend de l'entrelacement de tâches. count++ lit, calcule et écrit ; deux threads peuvent donc perdre une incrémentation. Un compteur atomique convient à ce cas, tandis qu'un verrou est nécessaire pour des invariants multi-champs.",
          example:
            'Deux requêtes lisent stock=1 avant de le décrémenter et acceptent chacune une commande.',
          deepDive:
            "Une protection dans un seul processus ne suffit pas si plusieurs instances modifient une base. Faites porter l'invariant sur une mise à jour SQL conditionnelle ou une transaction.",
        },
        {
          id: 'java-26',
          question: 'Quelle est la différence entre synchronized, volatile et les classes Atomic ?',
          i18n: {
            en: {
              question:
                'What is the difference between synchronized, volatile, and Atomic classes?',
            },
          },
          answer:
            "volatile assure visibilité et ordre pour un champ, pas l'atomicité d'une opération composée. synchronized et Lock protègent une section critique et l'ordre mémoire. AtomicInteger fournit des mises à jour atomiques. LongAdder répartit la contention, mais sum n'est pas un instantané atomique.",
          code: "private volatile boolean running = true;       // drapeau d'arrêt : visibilité seule\nprivate final LongAdder requests = new LongAdder(); // compteur très disputé : sans verrou",
          language: 'java',
          deepDive:
            "Sur Java 21, un bloc synchronized peut épingler un virtual thread lorsqu'il bloque ; JEP 491 a supprimé ce cas courant en Java 24. Mesurez avant de remplacer les verrous.",
          example:
            "Pour un drapeau d'arrêt : volatile. Pour décrémenter un stock lié à plusieurs invariants : verrou ou transaction.",
        },
        {
          id: 'java-18',
          question:
            'Comment ConcurrentHashMap assure-t-il la sûreté entre threads sans bloquer toute la table ?',
          i18n: {
            en: {
              question:
                'How does ConcurrentHashMap guarantee thread safety without locking the entire map?',
            },
          },
          answer:
            "ConcurrentHashMap offre des opérations concurrentes sûres, sans verrou global pour toutes les lectures. Ses opérations atomiques par clé, comme merge et putIfAbsent, évitent la course entre lecture et écriture. Les itérateurs sont faiblement cohérents et null n'est pas accepté.",
          code: 'var counters = new ConcurrentHashMap<String, Long>();\n// Opération atomique : évite la race condition get() + put()\ncounters.merge(endpoint, 1L, Long::sum);',
          language: 'java',
          deepDive:
            'La sécurité de chaque opération ne rend pas atomique une séquence de plusieurs clés. Gardez les fonctions computeIfAbsent courtes, sans appels bloquants ou modifications récursives.',
          example:
            "Deux threads incrémentent le même compteur avec merge plutôt qu'une paire get/put.",
        },
        {
          id: 'java-27',
          question:
            'Comment fonctionnent les Virtual Threads (Java 21) par rapport à un ExecutorService classique ?',
          i18n: {
            en: {
              question: 'How do Java 21 Virtual Threads compare to a traditional ExecutorService?',
            },
          },
          answer:
            "Les virtual threads (Java 21) sont des threads JVM légers multiplexés sur des threads porteurs. Ils rendent le style bloquant scalable pour de nombreuses tâches d'I/O, pas plus rapide pour les calculs CPU. Certaines opérations ou versions peuvent bloquer le porteur.",
          code: '// Les deux clients imposent réellement un timeout réseau, par appel.\ntry (var executor = Executors.newVirtualThreadPerTaskExecutor()) {\n    Future<User> user = executor.submit(() -> userClient.fetch(id, Duration.ofSeconds(2)));\n    Future<List<Order>> orders = executor.submit(() -> orderClient.list(id, Duration.ofSeconds(2)));\n    try {\n        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);\n        var u = user.get(Math.max(0, deadline - System.nanoTime()), TimeUnit.NANOSECONDS);\n        var o = orders.get(Math.max(0, deadline - System.nanoTime()), TimeUnit.NANOSECONDS);\n        return new Profile(u, o);\n    } finally {\n        user.cancel(true);\n        orders.cancel(true);\n    }\n}',
          language: 'java',
          deepDive:
            'Le délai global couvre l’attente des deux tâches ; cancel(true) demande l’interruption sans garantir l’arrêt d’une I/O. close() attend la fin des tâches : les clients doivent respecter un timeout réseau et l’interruption. Bornez aussi les connexions rares. Les exceptions sont propagées au code appelant.',
          example:
            'Un service lance deux lectures indépendantes avec un virtual thread par tâche puis attend les résultats.',
        },
        {
          id: 'java-v3-async',
          question: "Quand utiliser CompletableFuture plutôt qu'un virtual thread ?",
          i18n: {
            en: {
              question: 'When should you use CompletableFuture instead of a virtual thread?',
            },
          },
          answer:
            "CompletableFuture décrit un résultat asynchrone et permet composition et traitement d'erreurs. Un virtual thread peut exécuter des appels bloquants dans un style séquentiel. Choisissez selon les contrats des bibliothèques et la lisibilité ; ni l'un ni l'autre n'annule automatiquement tout travail distant.",
          example:
            'Deux appels indépendants peuvent être combinés avec thenCombine ou attendus dans deux tâches concurrentes.',
          deepDive:
            "Prévoyez un délai total et l'arrêt du travail inutile. Les variantes async sans executor explicite utilisent généralement le pool commun.",
        },
        {
          id: 'perf-1',
          question:
            'Quelle démarche suivez-vous pour diagnostiquer un problème de performance sur une application Java ?',
          i18n: {
            en: {
              question: 'How do you diagnose a performance bottleneck in a Java application?',
            },
          },
          answer:
            "Identifiez le symptôme avec latence, débit, saturation et erreurs. Localisez le goulot en comparant profil CPU, allocations, attentes I/O, verrous, requêtes SQL et pools. Faites un changement ciblé puis reproduisez le même scénario pour vérifier l'amélioration.",
          deepDive:
            'Expliquez les conditions du test, le volume, la distribution de latence et la régression éventuelle. Un flamegraph CPU ne décrit pas le temps passé bloqué.',
          example:
            "CPU faible mais p99 élevé : examinez les temps d'attente et la saturation JDBC avant de régler le GC.",
        },
        {
          id: 'java-v4-jit',
          question:
            'Pourquoi une application Java chauffe-t-elle avant d’atteindre sa latence stable ?',
          i18n: {
            en: { question: 'Why does a Java application warm up before its latency stabilizes?' },
          },
          answer:
            'HotSpot peut interpréter puis compiler les méthodes fréquemment utilisées en code natif en exploitant les profils observés. Chargement de classes et initialisation participent au démarrage. Le débit à froid peut donc différer du régime établi.',
          example:
            'Mesurez séparément le premier appel après démarrage et le même scénario après plusieurs appels. Comparez les distributions, pas seulement la moyenne.',
          deepDive:
            'Pour un microbenchmark utilisez JMH avec warmup, mesures et forks. JFR peut montrer compilation, allocations et pauses GC ; ne confondez pas JIT et garbage collection.',
        },
      ],
    },
  ],
};
