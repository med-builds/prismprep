import type { InterviewCategory } from '@core/models/interview.models';

export const javaCategory: InterviewCategory = {
  "id": "java",
  "title": "Java",
  "color": "background: var(--color-success); color: white",
  "description": "Java Core, Collections, Concurrence",
  "sections": [
    {
      "id": "java-fondamentaux",
      "title": "Fondamentaux",
      "questions": [
        {
          "id": "java-1",
          "question": "Comment choisissez-vous la visibilité d’une classe ou d’un membre Java ?",
          "answer": "Je limite la visibilité au contrat réellement nécessaire. Un membre private reste accessible dans le corps de la classe englobante, y compris ses classes imbriquées. Sans modificateur, l’accès est limité au package. protected ajoute l’accès depuis les sous-classes, sous certaines restrictions hors package. public expose le membre aux clients autorisés à accéder au type. L’encapsulation passe par des opérations métier, pas systématiquement par des getters et setters.",
          "deepDive": "Une classe de premier niveau ne peut être que public ou package-private. Dans un autre package, une sous-classe ne peut pas accéder au membre protected d’une instance arbitraire de la super-classe. Avec les modules Java, un type public n’est accessible depuis un autre module que si son package est exporté et le module lisible. Les règles d’accès du langage sont distinctes du Security Manager, désactivé définitivement depuis JDK 24.\n\nSource : [Documentation de référence](https://docs.oracle.com/javase/specs/jls/se25/html/jls-6.html#jls-6.6)"
        },
        {
          "id": "java-2",
          "question": "Quelle différence faites-vous entre un membre static et un membre d’instance ?",
          "answer": "Un membre static appartient à la classe, pas à un objet. Une méthode statique n’a pas de this et ne peut accéder directement à un champ d’instance. Un champ static est partagé entre les instances du même type chargé. Je l’utilise pour des constantes ou des opérations sans état ; un état global mutable complique les tests et doit être synchronisé s’il est partagé entre threads.",
          "deepDive": "Une méthode statique est masquée, et non redéfinie polymorphiquement, dans une sous-classe. La méthode invoquée dépend du type statique de l’expression. Un champ static final qui référence une collection ne rend pas cette collection immuable. Évitez de transformer les services avec dépendances et état en utilitaires statiques uniquement pour éviter l’injection.\n\nSource : [Documentation de référence](https://docs.oracle.com/javase/specs/jls/se25/html/jls-8.html)"
        },
        {
          "id": "java-3",
          "question": "Quelle différence entre final, finally et finalize() ?",
          "answer": "final limite la réaffectation d’une variable, la redéfinition d’une méthode ou l’héritage d’une classe. finally est un bloc exécuté lors de la sortie normale ou exceptionnelle d’un try, sauf par exemple si la JVM s’arrête brutalement. finalize() est une ancienne méthode d’Object liée au ramasse-miettes, dépréciée pour suppression mais encore présente dans Java 25. Pour fermer une ressource de manière fiable, j’utilise AutoCloseable et try-with-resources.",
          "deepDive": "Une référence final n’implique pas que son objet soit immuable. Une instruction return ou une exception dans finally peut masquer le résultat ou l’exception initiale ; n’y placez pas de return. La finalisation peut être désactivée et son appel n’est jamais garanti. Cleaner ne remplace pas la fermeture explicite d’une ressource.\n\nSource : [Documentation de référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Object.html#finalize())"
        },
        {
          "id": "java-4",
          "question": "À quoi sert transient lors de la sérialisation Java ?",
          "answer": "transient exclut un champ d’instance du mécanisme de sérialisation Java par défaut. Lors de la désérialisation, le champ retrouve généralement sa valeur par défaut, sauf logique personnalisée. Ce mot-clé ne protège pas une donnée sensible en mémoire ni dans les autres formats comme JSON ; chaque bibliothèque dispose de ses propres règles.",
          "deepDive": "Si une classe persistée contient un cache calculé, on peut le déclarer transient et le reconstruire après lecture. Les champs static ne font pas partie de l’état sérialisé d’une instance. La sérialisation Java native ne doit pas accepter des objets provenant de sources non fiables sans contrôles adaptés.\n\nSource : [Documentation de référence](https://docs.oracle.com/en/java/javase/25/docs/specs/serialization/serial-arch.html)"
        },
        {
          "id": "java-5",
          "question": "Pourquoi les génériques Java sont-ils utiles et quelle est leur limite ?",
          "answer": "Les génériques expriment le type attendu à la compilation, par exemple List<String>, et évitent des casts fragiles. Une List<Integer> n’est pas une List<Number> : les types paramétrés sont invariants. J’utilise ? extends T pour lire des valeurs comme T et ? super T pour pouvoir y ajouter des T. La plupart des informations de type générique sont effacées à l’exécution.",
          "deepDive": "Une méthode qui calcule une somme accepte List<? extends Number>. Une méthode qui ajoute des entiers accepte List<? super Integer>. On ne peut pas créer directement new T() ou new T[] dans le cas général. Les primitives nécessitent des types enveloppes dans les génériques actuels : List<Integer> plutôt que List<int>.\n\nSource : [Documentation de référence](https://docs.oracle.com/javase/specs/jls/se25/html/jls-4.html#jls-4.5)"
        },
        {
          "id": "java-6",
          "question": "Quand rendez-vous une classe ou une méthode final ?",
          "answer": "Je déclare une classe final si l’héritage n’est pas prévu dans son contrat, et une méthode final si sa redéfinition compromet un invariant. Cela réduit les possibilités d’extension mais ne garantit pas l’immuabilité. Si plusieurs implémentations sont nécessaires, une interface et la composition offrent souvent une meilleure extension. Les classes sealed sont adaptées à un ensemble volontairement limité de sous-types.",
          "deepDive": "Une classe final peut implémenter plusieurs interfaces, et ses méthodes peuvent modifier son état. Une méthode final peut appeler une autre méthode non finale qui reste redéfinissable. Le choix doit répondre à un invariant, pas à une optimisation supposée du JIT.\n\nSource : [Documentation de référence](https://docs.oracle.com/javase/specs/jls/se25/html/jls-8.html)"
        },
        {
          "id": "java-7",
          "question": "Pourquoi préférer try-with-resources à une fermeture manuelle ?",
          "answer": "try-with-resources ferme automatiquement les objets AutoCloseable déclarés ou référencés dans le try, y compris si le corps lève une exception. Plusieurs ressources sont fermées dans l’ordre inverse de leur acquisition. Si le corps et la fermeture échouent, l’exception principale reste celle du corps et l’autre est accessible par getSuppressed(). Cela simplifie le code et évite les fuites de fichiers ou connexions.",
          "code": "try (var reader = new java.io.StringReader(\"Prism\")) {\n    if (reader.read() != 'P') throw new AssertionError();\n}",
          "language": "java",
          "deepDive": "Un flux obtenu avec Files.lines() doit être fermé ; un try-with-resources convient. Le mot-clé ne ferme pas magiquement les objets qui ne sont pas AutoCloseable. Respectez le contrat de propriété : un objet reçu d’un appelant ne doit pas forcément être fermé par la méthode qui le reçoit.\n\nSource : [Documentation de référence](https://docs.oracle.com/javase/specs/jls/se25/html/jls-14.html#jls-14.20.3)"
        }
      ]
    },
    {
      "id": "java-memoire",
      "title": "Mémoire",
      "questions": [
        {
          "id": "java-8",
          "question": "Comment le ramasse-miettes Java décide-t-il qu’un objet peut être libéré ?",
          "answer": "Le GC récupère la mémoire des objets qui ne sont plus accessibles selon les règles de portée et de références de la JVM. Un cycle d’objets n’empêche donc pas leur collecte s’il est inaccessible depuis les racines du GC. Les collecteurs diffèrent par leurs compromis de latence, débit et coût mémoire. Le GC ne gère pas automatiquement la durée de vie utile des connexions ou fichiers.",
          "deepDive": "Pour diagnostiquer des pauses, observez les allocations, le temps passé en GC et la taille du tas avec JFR et les logs GC. Une forte allocation n’est pas nécessairement une fuite. Mesurez le comportement de la charge réelle avant de changer de collecteur ou d’augmenter le heap.\n\nSource : [Documentation de référence](https://docs.oracle.com/en/java/javase/25/gctuning/)"
        },
        {
          "id": "java-9",
          "question": "Comment distinguez-vous StackOverflowError et OutOfMemoryError ?",
          "answer": "StackOverflowError survient lorsque la pile des appels ne peut plus grandir, souvent à cause d’une récursion excessive. OutOfMemoryError survient lorsque la JVM ne peut pas satisfaire une allocation dans une zone mémoire, par exemple le heap, le metaspace ou des buffers directs. Le diagnostic dépend du message et des métriques ; augmenter la mémoire sans comprendre la cause peut seulement retarder la panne.",
          "deepDive": "Pour une récursion sans cas terminal, corrigez l’algorithme. Pour un heap saturé, analysez un heap dump et l’évolution de la mémoire après GC. Une limite de threads natifs ou de mémoire du conteneur requiert un diagnostic différent du heap. Évitez les captures mémoire contenant des données sensibles sans protection.\n\nSource : [Documentation de référence](https://docs.oracle.com/en/java/javase/25/troubleshoot/troubleshooting-memory-leaks.html)"
        },
        {
          "id": "java-10",
          "question": "Comment détecter une fuite mémoire dans une application Java ?",
          "answer": "Une fuite signifie que des objets qui ne servent plus restent accessibles et ne peuvent pas être collectés. Exemples : cache sans limite, listeners jamais retirés et collections globales qui accumulent les données. Je reproduis le problème sous charge, compare la mémoire après GC, puis analyse les objets dominants et les chaînes de références dans un heap dump.",
          "deepDive": "Une utilisation mémoire croissante n’est pas à elle seule une preuve de fuite. Comparez plusieurs périodes de charge stabilisée, distinguez heap, mémoire native et ressources externes. Un cache doit avoir une politique de taille ou expiration adaptée au besoin. Après correction, rejouez la charge et vérifiez que la mémoire se stabilise.\n\nSource : [Documentation de référence](https://docs.oracle.com/en/java/javase/25/troubleshoot/troubleshooting-memory-leaks.html)"
        }
      ]
    },
    {
      "id": "java-exceptions",
      "title": "Exceptions",
      "questions": [
        {
          "id": "java-11",
          "question": "Où intercepter une exception et quand la propager ?",
          "answer": "J’intercepte une exception au niveau où je peux la traiter utilement : récupération, traduction en erreur métier, ou réponse à l’appelant. Si je ne peux pas agir, je la propage en conservant sa cause. Je n’avale pas les exceptions et je n’expose pas de stack traces aux clients. Les ressources sont fermées avec try-with-resources.",
          "code": "try (var reader = new java.io.StringReader(\"OK\")) {\n    System.out.println(reader.read());\n} catch (java.io.IOException e) {\n    throw new java.io.UncheckedIOException(\"Lecture impossible\", e);\n}",
          "language": "java",
          "deepDive": "Une erreur d’entrée invalide doit être distinguée d’une panne temporaire de base. Un retry n’est pertinent que si l’opération est sûre à répéter et que la panne est transitoire. Ne loguez pas la même exception à toutes les couches : choisissez la frontière qui possède le contexte et sait gérer les informations sensibles.\n\nSource : [Documentation de référence](https://docs.oracle.com/javase/specs/jls/se25/html/jls-11.html)"
        },
        {
          "id": "java-12",
          "question": "À quoi servent throw et throws ?",
          "answer": "throw déclenche une exception à un endroit précis du code. throws fait partie de la déclaration d’une méthode ou d’un constructeur et indique les exceptions susceptibles de s’en échapper. Une checked exception doit être interceptée ou déclarée ; une unchecked exception peut être déclarée mais ce n’est pas obligatoire. throws ne lance aucune exception par lui-même.",
          "code": "int age = -1;\ntry {\n    if (age < 0) throw new IllegalArgumentException(\"Âge négatif\");\n    throw new AssertionError();\n} catch (IllegalArgumentException expected) {\n    System.out.println(expected.getMessage());\n}",
          "language": "java",
          "deepDive": "Une méthode qui lit un fichier peut déclarer throws IOException. Si le fichier manque, l’implémentation peut propager l’exception ou la traduire en exception métier en conservant la cause. Dans une méthode redéfinie, les checked exceptions déclarées ne peuvent pas élargir sans restriction le contrat de la méthode parente.\n\nSource : [Documentation de référence](https://docs.oracle.com/javase/specs/jls/se25/html/jls-11.html)"
        },
        {
          "id": "java-13",
          "question": "Quelle différence entre checked et unchecked exceptions ?",
          "answer": "Les checked exceptions obligent le code appelant à les intercepter ou à les déclarer. Les sous-types de RuntimeException et Error sont unchecked. Je choisis une exception en fonction du contrat et de la possibilité de récupération, pas selon une règle simpliste « métier = checked ». Error représente généralement des problèmes graves de l’environnement et n’est pas destiné à une récupération normale.",
          "deepDive": "IOException est checked, IllegalArgumentException unchecked. La transaction Spring, par défaut, ne traite pas toutes ces exceptions de la même façon : c’est une politique du framework, distincte de la règle Java. N’utilisez pas les exceptions comme mécanisme ordinaire de contrôle de flux dans une boucle intensive.\n\nSource : [Documentation de référence](https://docs.oracle.com/javase/specs/jls/se25/html/jls-11.html)"
        }
      ]
    },
    {
      "id": "java-collections",
      "title": "Collections & Strings",
      "questions": [
        {
          "id": "java-14",
          "question": "Quand utiliser un tableau plutôt qu’une ArrayList ?",
          "answer": "Un tableau possède une taille fixe, accepte des primitives et donne un accès indexé direct. ArrayList est une liste redimensionnable d’objets, avec des opérations de collection plus pratiques. L’accès indexé est O(1) pour les deux ; les ajouts en fin de ArrayList sont O(1) amorti, tandis que les insertions au milieu coûtent O(n). Je choisis selon la taille, les opérations nécessaires et les contraintes mémoire.",
          "deepDive": "Pour un nombre fixe d’échantillons int, un int[] évite le boxing. Pour des résultats accumulés pendant un traitement, ArrayList facilite add et remove. Un tableau n’est pas immuable parce que sa taille ne change pas. Une ArrayList n’est pas thread-safe par défaut.\n\nSource : [Documentation de référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/ArrayList.html)"
        },
        {
          "id": "java-15",
          "question": "Pourquoi ArrayList est-elle souvent préférable à LinkedList ?",
          "answer": "ArrayList offre un accès indexé constant, une bonne localité mémoire et des ajouts en fin amortis. LinkedList parcourt les nœuds pour atteindre un index ; une insertion à une position déjà connue via un itérateur peut être constante, mais la recherche de cette position coûte souvent O(n). Je prends ArrayList par défaut pour une liste et ArrayDeque pour une file ou une pile.",
          "deepDive": "L’intérêt de LinkedList ne se résume pas à « insertion rapide » : allocation des nœuds et localité mémoire comptent aussi. Les files FIFO et LIFO n’ont généralement pas besoin d’accès indexé et ArrayDeque fournit des opérations de tête et de fin amorties. Mesurez si les perf importent.\n\nSource : [Documentation de référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/LinkedList.html)"
        },
        {
          "id": "java-16",
          "question": "Quand utiliser String, StringBuilder ou StringBuffer ?",
          "answer": "String est immuable ; de nouvelles chaînes sont nécessaires pour les modifications. StringBuilder accumule du texte mutable, notamment dans une boucle. StringBuffer propose des opérations synchronisées pour un buffer partagé, mais cette synchronisation ne rend pas automatiquement une séquence d’opérations atomique. J’utilise String pour les valeurs et StringBuilder pour une construction locale répétée.",
          "deepDive": "Le compilateur optimise certaines concaténations avec + ; écrire un builder pour chaque expression simple n’apporte pas forcément un gain. Pour construire une chaîne à partir de n éléments, String.join peut être plus expressif. Dans un traitement parallèle, des builders locaux à chaque thread sont souvent plus simples qu’un buffer partagé.\n\nSource : [Documentation de référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/StringBuilder.html)"
        },
        {
          "id": "java-17",
          "question": "Comment HashMap retrouve-t-elle une valeur à partir de sa clé ?",
          "answer": "HashMap utilise le hashCode de la clé pour sélectionner une zone de stockage, puis equals pour distinguer les clés qui entrent en collision. Les opérations get/put ont un coût constant attendu si les hashes sont bien répartis ; les redimensionnements et les collisions influencent le coût réel. Une clé ne doit pas changer d’une manière qui modifie son hash ou son égalité pendant son stockage.",
          "code": "var map = new java.util.HashMap<String, Integer>();\nmap.put(\"Java\", 25);\nif (map.get(new String(\"Java\")) != 25) throw new AssertionError();",
          "language": "java",
          "deepDive": "equals et hashCode doivent respecter leur contrat : deux objets égaux ont le même hash. HashMap autorise une clé null et des valeurs null ; son ordre d’itération n’est pas garanti. Les arbres de collisions sont un détail d’implémentation, pas une garantie générale de l’interface Map. Pour un accès concurrent, choisissez une structure adaptée.\n\nSource : [Documentation de référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/HashMap.html)"
        },
        {
          "id": "java-18",
          "question": "Comment partager une map mutable entre plusieurs threads ?",
          "answer": "ConcurrentHashMap fournit des opérations concurrentes sûres, avec des lectures généralement non bloquantes. Pour une opération composée, j’utilise les méthodes atomiques appropriées comme putIfAbsent ou computeIfAbsent plutôt qu’un get suivi d’un put. Elle n’autorise ni clé ni valeur null. Une itération peut refléter des modifications concurrentes ; ce n’est pas un snapshot atomique.",
          "code": "var counts = new java.util.concurrent.ConcurrentHashMap<String, Integer>();\ncounts.merge(\"java\", 1, Integer::sum);\ncounts.merge(\"java\", 1, Integer::sum);\nif (counts.get(\"java\") != 2) throw new AssertionError();",
          "language": "java",
          "deepDive": "Pour un compteur par clé, compute ou merge évite une mise à jour perdue lors d’un read-modify-write. Une fonction de mapping doit rester courte et ne pas modifier récursivement la même map. Si plusieurs clés forment un invariant global, la map seule ne suffit pas : il faut coordonner cette transaction logique.\n\nSource : [Documentation de référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html)"
        },
        {
          "id": "java-19",
          "question": "Quelle différence entre Comparable et Comparator ?",
          "answer": "Comparable définit l’ordre naturel d’un type via compareTo. Comparator exprime un ordre externe, éventuellement différent selon l’usage, via compare. Il doit respecter cohérence, antisymétrie et transitivité pour que tri et collections ordonnées fonctionnent. Je choisis Comparable lorsqu’un ordre naturel a un sens, et Comparator pour les différents critères de tri d’une application.",
          "code": "record Person(String name, int age) {}\nvar byName = java.util.Comparator.comparing(Person::name)\n    .thenComparingInt(Person::age);\nif (byName.compare(new Person(\"A\", 20), new Person(\"B\", 18)) >= 0)\n    throw new AssertionError();",
          "language": "java",
          "deepDive": "Comparator.comparing(Person::name).thenComparingInt(Person::age) compose deux critères. Pour les nombres, utilisez Integer.compare plutôt qu’une soustraction susceptible de déborder. Un ordre qui retourne zéro pour deux objets distincts selon equals peut avoir des conséquences sur TreeSet ou TreeMap, qui s’appuient sur la comparaison.\n\nSource : [Documentation de référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Comparator.html)"
        },
        {
          "id": "java-20",
          "question": "Qu’est-ce qu’un record en Java et quelles sont ses limites ?",
          "answer": "Un record représente une donnée avec un ensemble fixe de composants. Le compilateur fournit le constructeur canonique, les accesseurs et les méthodes equals, hashCode et toString. Les champs sont finaux, mais un composant mutable reste mutable : l’immuabilité n’est que superficielle. Les records conviennent aux DTO et objets-valeurs ; ils ne remplacent pas toutes les entités métier. Ils sont stables depuis Java 16.",
          "code": "record User(String name, java.util.List<String> roles) {\n    User { roles = java.util.List.copyOf(roles); }\n}\nvar original = new java.util.ArrayList<>(java.util.List.of(\"reader\"));\nvar user = new User(\"Amine\", original);\noriginal.clear();\nif (user.roles().size() != 1) throw new AssertionError();",
          "language": "java",
          "deepDive": "Un composant List doit être copié défensivement si l’on veut empêcher une mutation externe. Le constructeur compact peut imposer cette règle et valider les données. Un record est implicitement final, ne peut pas étendre une autre classe et peut implémenter des interfaces. L’accesseur s’appelle name(), pas getName().\n\nSource : [Documentation de référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Record.html)"
        }
      ]
    },
    {
      "id": "java-8plus",
      "title": "Java moderne : lambdas, streams et types",
      "questions": [
        {
          "id": "java-21",
          "question": "Comment une expression lambda Java est-elle typée ?",
          "answer": "Une lambda fournit l’implémentation d’une interface fonctionnelle à partir d’un contexte de type connu. Elle peut referencer des variables locales finales ou effectivement finales. Elle ne crée pas un nouveau this comme une classe anonyme. J’utilise les lambdas pour exprimer une opération courte et lisible, et une méthode nommée lorsque sa logique mérite un nom ou des tests dédiés.",
          "code": "java.util.function.Predicate<String> nonEmpty = s -> !s.isBlank();\nif (!nonEmpty.test(\"Prism\")) throw new AssertionError();",
          "language": "java",
          "deepDive": "Predicate<String> transforme une lambda en test booléen, Function<String,Integer> en transformation. Une lambda n’a pas de type autonome indépendant du contexte : le compilateur en déduit les paramètres et le retour. Une capture doit être examinée si elle contient un objet mutable partagé entre threads.\n\nSource : [Documentation de référence](https://docs.oracle.com/javase/specs/jls/se25/html/jls-15.html#jls-15.27)"
        },
        {
          "id": "java-22",
          "question": "Comment fonctionne un pipeline Stream en Java ?",
          "answer": "Un Stream enchaîne des opérations intermédiaires, comme filter et map, puis une opération terminale, comme toList ou reduce. Les étapes intermédiaires sont généralement paresseuses : elles sont évaluées lorsque le terminal demande des éléments. Un Stream ne se réutilise pas après consommation. Je réserve parallelStream aux traitements adaptés et mesurés, sans état partagé non synchronisé.",
          "code": "var names = java.util.List.of(\"Ali\", \"Nora\", \"Amine\");\nvar count = names.stream().filter(n -> n.startsWith(\"A\")).count();\nif (count != 2) throw new AssertionError();",
          "language": "java",
          "deepDive": "Pour filtrer une liste et compter les résultats, filter(...).count() suffit. Évitez les effets de bord dans map ou filter : ils compliquent la parallélisation et peuvent être élidés par des optimisations du pipeline. Les streams issus de ressources d’I/O doivent être fermés ; ceux issus de collections n’en ont généralement pas besoin.\n\nSource : [Documentation de référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/stream/package-summary.html)"
        },
        {
          "id": "java-23",
          "question": "Quel problème Optional résout-il et quand ne pas l’utiliser ?",
          "answer": "Optional matérialise l’absence possible d’une valeur, principalement dans les types de retour. Il évite de faire circuler des null sans contrat explicite. Je préfère map, flatMap, orElseGet ou orElseThrow à un get non protégé. Optional ne doit pas lui-même être null et n’est pas destiné à remplacer tous les champs ou paramètres.",
          "code": "var name = java.util.Optional.of(\"Nora\");\nString result = name.orElseGet(() -> \"Inconnu\");\nif (!result.equals(\"Nora\")) throw new AssertionError();",
          "language": "java",
          "deepDive": "orElse(calc()) évalue calc même si une valeur est présente, tandis que orElseGet(() -> calc()) ne l’évalue qu’en cas d’absence. Cette distinction compte si le calcul est coûteux ou comporte des effets de bord. N’empilez pas Optional<List<T>> lorsqu’une liste vide représente naturellement l’absence de résultats.\n\nSource : [Documentation de référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Optional.html)"
        },
        {
          "id": "java-24",
          "question": "Qu’est-ce qu’une interface fonctionnelle en Java ?",
          "answer": "Une interface fonctionnelle possède un unique contrat de méthode abstraite, malgré la présence possible de méthodes default et static et de certaines méthodes héritées d’Object. Elle sert de type cible aux lambdas et références de méthode. @FunctionalInterface permet de vérifier ce contrat à la compilation. Les interfaces standard Predicate, Function, Consumer et Supplier couvrent de nombreux usages.",
          "code": "@FunctionalInterface\ninterface Operation { int apply(int a, int b); }\nstatic void verify() {\n    Operation add = (a, b) -> a + b;\n    if (add.apply(5, 3) != 8) throw new AssertionError();\n}",
          "language": "java",
          "deepDive": "Une interface spécialisée est utile lorsque le nom ou le contrat métier apporte du sens, notamment pour les exceptions déclarées. Pour une transformation ordinaire, Function<T,R> est suffisante. Les relations entre méthodes héritées peuvent permettre plusieurs déclarations syntaxiques correspondant au même contrat abstrait.\n\nSource : [Documentation de référence](https://docs.oracle.com/javase/specs/jls/se25/html/jls-9.html#jls-9.8)"
        },
        {
          "id": "java-25",
          "question": "Quand utiliser une classe ou une interface sealed ?",
          "answer": "sealed permet de limiter les sous-types directs autorisés via permits, ou par inférence dans certains cas. Un sous-type direct autorisé doit être final, sealed ou non-sealed. C’est utile pour modéliser un ensemble fini de variantes et faciliter les switch exhaustifs. La fonctionnalité est stable depuis Java 17 ; les pattern switches sont stables depuis Java 21.",
          "code": "sealed interface Result permits Success, Failure {}\nrecord Success(String value) implements Result {}\nrecord Failure(String reason) implements Result {}\nstatic String describe(Result r) {\n    return switch (r) {\n        case Success s -> s.value();\n        case Failure f -> f.reason();\n    };\n}\nstatic void verify() {\n    if (!describe(new Success(\"OK\")).equals(\"OK\")) throw new AssertionError();\n}",
          "language": "java",
          "deepDive": "Un type Result peut autoriser uniquement Success et Failure. Le compilateur peut alors vérifier qu’un switch couvre les variantes attendues. Une hiérarchie fermée rend les évolutions de variantes visibles aux consommateurs ; ne l’utilisez pas comme modèle extensible par des plugins arbitraires.\n\nSource : [Documentation de référence](https://docs.oracle.com/javase/specs/jls/se25/html/jls-8.html#jls-8.1.6)"
        }
      ]
    },
    {
      "id": "java-avance",
      "title": "Concurrence & Avancé",
      "questions": [
        {
          "id": "java-26",
          "question": "Quelle différence entre volatile et synchronized ?",
          "answer": "volatile garantit notamment la visibilité et l’ordre des lectures/écritures de la variable via le modèle mémoire Java. Cela ne rend pas un incrément composé atomique. synchronized établit une exclusion mutuelle pour les threads qui utilisent le même moniteur et garantit la relation happens-before au verrouillage suivant. Pour un compteur indépendant, AtomicInteger est souvent approprié.",
          "deepDive": "Un drapeau d’arrêt lu par plusieurs threads peut être volatile. Un invariant entre deux champs doit être protégé ensemble, par exemple sous le même verrou. Déclarer un objet volatile ne rend pas ses champs automatiquement thread-safe. Les choix doivent être liés à l’invariant, pas seulement à la vitesse supposée.\n\nSource : [Documentation de référence](https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html)"
        },
        {
          "id": "java-27",
          "question": "Comment choisir entre ExecutorService et CompletableFuture ?",
          "answer": "ExecutorService gère la soumission et l’exécution de tâches, avec une politique de threads et de cycle de vie. CompletableFuture représente un résultat futur et permet de composer plusieurs opérations asynchrones, enchaîner des transformations et traiter les erreurs. Les méthodes async utilisent un exécuteur explicite ou un exécuteur par défaut. Les deux outils peuvent donc être complémentaires.",
          "code": "try (var executor = java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor()) {\n    var result = java.util.concurrent.CompletableFuture\n        .supplyAsync(() -> 21, executor).thenApply(n -> n * 2);\n    if (result.join() != 42) throw new AssertionError();\n}",
          "language": "java",
          "deepDive": "Avec Java 21+, un exécuteur par tâche utilisant des virtual threads peut convenir aux opérations I/O bloquantes, sans supprimer les limites des ressources externes. Un pool borné peut mieux convenir à un calcul CPU. Précisez où s’exécute le traitement, appliquez des timeouts adaptés et fermez l’exécuteur lorsqu’il vous appartient.\n\nSource : [Documentation de référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/CompletableFuture.html)"
        },
        {
          "id": "java-28",
          "question": "Dans quels cas la réflexion Java est-elle justifiée ?",
          "answer": "La réflexion inspecte et manipule des classes, méthodes et champs à l’exécution. Elle permet aux frameworks de découvrir des annotations ou construire dynamiquement des objets. Elle réduit toutefois certaines garanties de compilation, facilite les erreurs et doit respecter les restrictions d’accès, notamment les modules. Je privilégie des interfaces, annotations ou génération de code lorsque le contrat est connu.",
          "deepDive": "Class.getDeclaredMethods expose les méthodes déclarées, y compris non publiques. Invoquer une méthode nécessite de respecter l’accès permis ; setAccessible ne contourne pas toutes les restrictions des modules. Les API reposant sur des types inconnus à l’exécution peuvent justifier la réflexion, mais pas un simple appel de méthode déjà connu.\n\nSource : [Documentation de référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/reflect/package-summary.html)"
        },
        {
          "id": "java-29",
          "question": "Qu’est-ce qu’un type de retour covariant lors d’une redéfinition ?",
          "answer": "Une méthode redéfinie peut retourner un sous-type du type de retour de la méthode parente, à condition de respecter les autres règles de redéfinition. Le client qui manipule la super-classe conserve son contrat, tandis que celui qui connaît la sous-classe bénéficie d’un résultat plus précis. Modifier uniquement le type de retour ne suffit pas à créer une surcharge.",
          "code": "static class Animal {}\nstatic class Dog extends Animal {}\nstatic class Factory { Animal create() { return new Animal(); } }\nstatic class DogFactory extends Factory {\n    @Override Dog create() { return new Dog(); }\n}\nstatic void verify() {\n    if (!(new DogFactory().create() instanceof Dog)) throw new AssertionError();\n}",
          "language": "java",
          "deepDive": "Si une méthode parente déclare Animal create(), une sous-classe peut déclarer Dog create() avec @Override. Une méthode qui retournerait String au lieu d’Animal ne respecte pas le contrat. Pour les types primitifs, la règle n’autorise pas de telles conversions covariantes.\n\nSource : [Documentation de référence](https://docs.oracle.com/javase/specs/jls/se25/html/jls-8.html#jls-8.4.5)"
        },
        {
          "id": "java-30",
          "question": "Pourquoi choisir un enum plutôt que des constantes String ou int ?",
          "answer": "Un enum définit un ensemble fini de valeurs nommées et typées. Il permet de vérifier les affectations à la compilation, d’utiliser des switch et d’associer propriétés et comportements à chaque constante. Je l’utilise pour un état métier fermé. Si les valeurs doivent être définies par les utilisateurs ou étendues indépendamment du code, un enum ne convient généralement pas.",
          "code": "enum Status {\n    OPEN(\"open\"), CLOSED(\"closed\");\n    private final String code;\n    Status(String code) { this.code = code; }\n    String code() { return code; }\n}\nstatic void verify() {\n    if (!Status.OPEN.code().equals(\"open\")) throw new AssertionError();\n}",
          "language": "java",
          "deepDive": "Un enum peut avoir un constructeur, des champs et des méthodes, et implémenter des interfaces. Ne stockez pas ordinal() en base : réordonner les constantes changerait leur signification. Choisissez un identifiant de persistance stable. Une EnumMap est pratique pour associer une valeur à chaque constante.\n\nSource : [Documentation de référence](https://docs.oracle.com/javase/specs/jls/se25/html/jls-8.html#jls-8.9)"
        }
      ]
    }
  ]
};
