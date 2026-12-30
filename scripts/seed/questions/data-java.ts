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
          id: 'java-v6-primitives',
          question: 'Quels sont les types primitifs et que coûte l’autoboxing en Java ?',
          i18n: {
            en: {
              question: 'What are primitive types and what are the costs of autoboxing in Java?',
            },
          },
          answer:
            'Java possède huit types primitifs : boolean, byte, short, int, long, char, float, double. Les wrappers comme Integer sont des objets, éventuellement null ; l’autoboxing et l’unboxing convertissent automatiquement entre ces formes. Les calculs peuvent provoquer un débordement entier, et déballer null déclenche une NullPointerException.',
          example:
            'Integer n = null; int value = n; déclenche une NullPointerException. Pour additionner des compteurs, un long évite les conversions inutiles et offre une plage plus large qu’un int.',
          code: 'Integer n = 127;\nint x = n;\nSystem.out.println(x + 1); // 128\nSystem.out.println(Integer.MAX_VALUE + 1); // -2147483648\n// Math.addExact(Integer.MAX_VALUE, 1) lève ArithmeticException',
          language: 'java',
          deepDive:
            "## Choisir une représentation et éviter les surprises\n\nUn primitif contient une valeur, une variable de type référence peut désigner un objet ou être null. Les paramètres génériques actuels, comme List<Integer>, emploient des références : chaque élément représente un objet Integer. Le compilateur peut insérer Integer.valueOf lors du boxing et intValue lors de l'unboxing. Cette conversion peut donc introduire des allocations, des indirections ou un échec si la référence est absente. La JVM peut optimiser certaines allocations, mais ce n'est pas une garantie du langage.\n\nLes wrappers ne sont pas un moyen fiable de comparer des nombres avec == : l'identité de certains objets boxés est réutilisée, mais il ne faut pas dépendre du cache. Comparez les valeurs avec equals ou convertissez explicitement après avoir traité null. Les opérations sur byte et short sont généralement promues en int. En Java, une addition int qui dépasse la plage revient modulo 2³² ; Math.addExact permet de détecter le débordement. Le type long reste borné. Pour un flux de nombres, IntStream ou LongStream évitent de boxer chaque élément. Pour un montant monétaire, la représentation décimale ou les centimes entiers nécessitent une règle métier explicite.\n\n[Référence](https://docs.oracle.com/javase/specs/jls/se25/html/jls-5.html)",
        },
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
            "## Un contrat avant une implémentation\n\n`List<String> names = new ArrayList<>();` illustre trois notions : le type de la variable est `List`, l'objet construit est un `ArrayList` et un appel à `names.add(...)` passe par l'implémentation réelle. Une méthode redéfinie est choisie à l'exécution ; une surcharge est choisie à la compilation d'après les types déclarés des arguments. Une méthode statique n'est pas redéfinie polymorphiquement.\n\nUne interface convient quand des implémentations doivent respecter le même contrat. Une classe abstraite peut posséder un état, un constructeur et des méthodes communes. La composition est souvent préférable si le comportement varie indépendamment de l'identité de l'objet.\n\n**Cas d'entretien :** une interface `PaymentGateway` expose `pay`. Deux adaptateurs renvoient le même résultat métier, même si leurs SDK diffèrent. Si l'un refuse silencieusement des montants pourtant autorisés par le contrat, le polymorphisme seul ne garantit pas la substituabilité. Un test de contrat commun le détecte.\n\n[Référence](https://dev.java/learn/)",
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
            '## Suivre les références\n\n```java\nstatic void change(List<String> values) {\n    values.add("B");\n    values = new ArrayList<>();\n    values.add("C");\n}\nvar values = new ArrayList<>(List.of("A"));\nchange(values);\nSystem.out.println(values); // [A, B]\n```\n\nLa référence passée à `change` est copiée. Le premier ajout touche l\'objet partagé ; la réaffectation modifie uniquement le paramètre local. Ce n\'est pas une copie de la liste. Une référence `final` empêche de la réaffecter mais n\'interdit pas de modifier l\'objet visé.\n\nDans une API, recevoir une liste mutable implique que l\'appelant peut la modifier après l\'appel. Pour conserver un instantané non modifiable, `List.copyOf(values)` est adapté lorsque les éléments et `null` respectent son contrat. Cette copie est superficielle : les objets mutables contenus restent partagés. Distinguez donc mutation, alias de référence et copie défensive, notamment avec plusieurs threads.\n\n[Référence](https://dev.java/learn/)',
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
            'Pour deux références, == teste si elles désignent le même objet ; equals peut tester une égalité de valeur. hashCode doit être identique pour des objets égaux et stable si les informations utilisées pour equals ne changent pas. Une collision de hashes ne prouve pas l’égalité.',
          example:
            'Deux String créées séparément avec le même texte peuvent être equals sans avoir la même référence.',
          code: 'var a = new String("Paris");\nvar b = new String("Paris");\nSystem.out.println(a == b);             // false\nSystem.out.println(a.equals(b));        // true\nSystem.out.println(a.hashCode() == b.hashCode()); // true\nSystem.out.println(new HashSet<>(List.of(a, b)).size()); // 1',
          language: 'java',
          deepDive:
            "## Le contrat de valeur\n\n`equals` doit être réflexive, symétrique, transitive et cohérente tant que l'état pertinent ne change pas. Si deux valeurs sont égales, leur `hashCode` doit être identique ; des collisions entre valeurs non égales sont légales. Une égalité entre classes parentes et sous-classes peut rompre la symétrie si la sous-classe introduit de nouveaux champs.\n\n```java\nrecord CustomerId(long value) {}\nvar ids = new HashSet<CustomerId>();\nids.add(new CustomerId(42));\nids.add(new CustomerId(42));\nSystem.out.println(ids.size()); // 1\n```\n\nIci l'identité de référence est différente, l'égalité de valeur est générée par le record. Un record dont le composant est un tableau a cependant une égalité de tableau fondée sur l'identité, sauf traitement explicite. Pour utiliser un objet comme clé, choisissez les champs d'identité métier stables et testez `equals`, `hashCode`, la présence dans un Set et la recherche dans une Map avec deux instances distinctes.\n\n[Référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Object.html)",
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
            '## Immuabilité et construction de texte\n\nUne opération telle que `s.toUpperCase()` renvoie une chaîne résultante, sans changer `s`. Ce contrat permet de réutiliser une chaîne comme clé et de la partager sans verrou pour son contenu. Les chaînes littérales sont internées mais comparer des objets `String` avec `==` repose sur leur identité, pas sur leur texte.\n\nUne concaténation simple `city + ": " + count` est lisible : la compilation moderne peut optimiser ce cas. Une boucle qui réaffecte `result += part` peut en revanche recopier un préfixe de plus en plus grand ; un `StringBuilder` local accumule des caractères dans un tampon extensible. Initialisez sa capacité si la taille est raisonnablement connue, puis appelez `toString()` une fois.\n\nLa distinction `StringBuilder`/`StringBuffer` porte sur la synchronisation, pas sur la sécurité d\'une séquence composée de plusieurs appels. Pour générer un gros fichier, une écriture progressive vers un `Writer` évite également de retenir la sortie entière en mémoire. Mesurez plutôt que remplacer chaque `+` par un builder.\n\n[Référence](https://dev.java/learn/)',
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
            "## Choisir une frontière de récupération\n\nUne exception vérifiée impose un choix à l'appelant : la gérer ou déclarer sa propagation. `IOException` signale un échec d'entrée-sortie dont certains appelants peuvent changer de source ou réessayer. Une `IllegalArgumentException` signale souvent le non-respect d'un contrat ; la capturer partout masque le problème. `Error` représente une situation grave de l'exécution et n'est normalement pas une erreur métier récupérable.\n\n```java\ntry (var reader = Files.newBufferedReader(path)) {\n    return reader.readLine();\n} catch (IOException ex) {\n    throw new UncheckedIOException(\"Lecture impossible\", ex);\n}\n```\n\nLe `try` avec ressources ferme le lecteur même si la lecture échoue ; si la fermeture échoue aussi, l'exception de fermeture est généralement ajoutée comme exception supprimée. Préservez la cause lors d'une traduction. Au bord HTTP, rendez un problème exploitable, sans stack trace ni données internes. Ne faites pas de `catch (Exception)` pour retourner `null` et rendre un échec indiscernable d'une valeur absente.\n\n[Référence](https://dev.java/learn/catching-and-handling-exceptions/)",
          example:
            'Un argument invalide, par exemple une quantité négative, peut déclencher IllegalArgumentException ; un échec de lecture d’un fichier peut déclencher IOException.',
        },
      ],
    },
    {
      id: 'java-collections',
      title: 'Collections et structures de données',
      i18n: {
        en: {
          title: 'Collections and Data Structures',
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
            'List représente une séquence ordonnée et accepte généralement les doublons ; Set impose l’unicité ; Map associe des clés uniques à des valeurs. ArrayList offre un accès par indice O(1), HashSet/HashMap un accès moyen O(1) si la distribution des hashes est bonne, TreeSet/TreeMap un ordre trié avec O(log n).',
          example:
            'Pour ordonner des identifiants en conservant les répétitions : ArrayList. Pour savoir si un ID a déjà été rencontré : HashSet. Pour accéder à un profil par ID : HashMap.',
          deepDive:
            "## Une structure par besoin d'accès\n\n| Besoin | Structure adaptée |\n|---|---|\n| Parcours ordonné et accès par index | `ArrayList` |\n| Déduplication sans ordre garanti | `HashSet` |\n| Recherche par identifiant | `HashMap` |\n| Ordre d'insertion déterministe | `LinkedHashMap` ou `LinkedHashSet` |\n| Clés triées, recherches de plage | `TreeMap` |\n\nLe choix ne dépend pas seulement de la taille. Une `ArrayList` donne un accès par index en temps constant et des ajouts en fin amortis ; une insertion au milieu déplace les éléments. Une `LinkedList` rend l'accès indicé linéaire et chaque nœud ajoute de la mémoire. L'ordre des clés d'une `TreeMap` dépend du comparateur ; un ordre incohérent avec `equals` surprend les utilisateurs de la Map.\n\nEn entretien, demandez si les données changent, quel ordre est observable et si plusieurs threads écrivent. Une collection non modifiable n'est pas forcément immuable profondément. Pour une file FIFO non concurrente, `ArrayDeque` est généralement plus adaptée qu'une liste manipulée par index.\n\n[Référence](https://dev.java/learn/)",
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
            'Les génériques vérifient les types à la compilation. Après effacement, les variables de type utilisent leur borne (Object par défaut) ; le compilateur insère les conversions nécessaires. List<Integer> n’est pas un List<Number>. ? extends T permet de lire des T, ? super T permet d’ajouter des T : PECS (Producer Extends, Consumer Super).',
          code: '// PECS : src produit des T (? extends), dst consomme des T (? super)\npublic static <T> void copy(List<? extends T> src, List<? super T> dst) {\n    for (T item : src) {\n        dst.add(item);\n    }\n}',
          language: 'java',
          deepDive:
            "## Raisonnement de types\n\n`List<Integer>` n'est pas un sous-type de `List<Number>` : sinon un `Double` pourrait être inséré dans une liste d'entiers. Une source `List<? extends Number>` permet de lire des `Number` mais ne permet pas d'y ajouter arbitrairement un `Integer`. Une destination `List<? super Integer>` accepte des `Integer`, mais une lecture n'est sûre que comme `Object`.\n\nL'effacement maintient la compatibilité des classes compilées : `List<String>` et `List<Integer>` utilisent la même classe d'exécution. Il peut déclencher des conversions insérées par le compilateur et des méthodes pont. Certaines informations génériques restent disponibles dans les signatures réflexives, pas le paramètre concret de chaque objet. On ne peut pas créer directement `new T()` ou `new List<String>[10]` sans autre mécanisme.\n\n**Relance :** pourquoi un type brut `List` compile-t-il avec un avertissement alors qu'il peut provoquer une `ClassCastException` plus tard ? Le compilateur perd la garantie de type ; évitez d'introduire cette pollution du tas dans le code moderne.\n\n[Référence](https://dev.java/learn/introducing-generics/)",
          example:
            "List<Integer> n'est pas une List<Number>, mais peut être passée à une méthode qui lit List<? extends Number>.",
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
            'HashMap calcule un hash pour choisir un bucket ; elle compare aussi les clés avec equals lorsque nécessaire. Un bon hash répartit les entrées, d’où un accès attendu O(1). L’implémentation OpenJDK moderne peut convertir certains buckets fortement collisionnés en arbres. Une clé mutable dont l’égalité change peut devenir introuvable.',
          deepDive:
            "## Du hash à la clé\n\nUne HashMap utilise une capacité interne et une fonction de répartition pour choisir un bucket. Elle compare ensuite les clés candidates, ce qui distingue une collision entre deux hashes d'une vraie égalité. Lorsque la capacité est dépassée selon sa politique de charge, un redimensionnement coûte ponctuellement plus cher. La moyenne rapide suppose des hashes raisonnablement répartis ; les arbres de certains buckets sont une optimisation d'implémentation, pas une garantie de complexité de l'interface Map.\n\nUne clé mutable pose un problème concret : si `hashCode` dépend du code postal et que ce champ change après `put`, la recherche calcule potentiellement un autre bucket. Le même objet peut demeurer en mémoire dans la table sans être retrouvé normalement. Préférez un identifiant ou type valeur stable.\n\n`HashMap` ne garantit ni ordre ni sûreté en concurrence. Un dépassement de capacité ne se corrige pas en augmentant arbitrairement le facteur de charge : comparez coût de mémoire, collisions et fréquence des mutations. Quand un ordre déterministe est requis, choisissez explicitement une autre implémentation.\n\n[Référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Map.html)",
          example:
            'Une clé contenant un statut mutable peut ne plus être retrouvée après modification du champ utilisé par hashCode.',
        },
        {
          id: 'java-v6-queues',
          question: 'Quand choisir Queue, Deque ou PriorityQueue en Java ?',
          i18n: {
            en: {
              question: 'When should you choose Queue, Deque, or PriorityQueue in Java?',
            },
          },
          answer:
            'Une Queue organise des éléments à traiter. Une Deque permet d’insérer ou de retirer aux deux extrémités, par exemple ArrayDeque pour FIFO ou une pile. PriorityQueue retire d’abord l’élément minimal selon l’ordre naturel ou un Comparator ; son itérateur n’est pas trié. Ces implémentations ne sont pas synchronisées.',
          example:
            'Pour traiter trois tâches de priorités 3, 1 et 2, PriorityQueue.poll() renvoie 1 puis 2 puis 3. Pour respecter l’arrivée, ArrayDeque en mode FIFO convient.',
          code: 'Queue<Integer> fifo = new ArrayDeque<>(List.of(3, 1, 2));\nQueue<Integer> priority = new PriorityQueue<>(List.of(3, 1, 2));\nSystem.out.println(fifo.poll()); // 3\nSystem.out.println(priority.poll()); // 1\nSystem.out.println(priority.poll()); // 2',
          language: 'java',
          deepDive:
            "## Définir le prochain élément avant de choisir la structure\n\nAvec une ArrayDeque, addLast et pollFirst réalisent une file FIFO ; push et pop réalisent une pile LIFO. ArrayDeque s'appuie sur un tableau redimensionnable, et les opérations aux extrémités ont en général un coût amorti constant. Elle refuse null, ce qui évite notamment de confondre une valeur avec le résultat de poll lorsque la file est vide. remove et element lancent une exception sur une file vide, tandis que poll et peek renvoient null.\n\nPriorityQueue maintient un tas : consulter sa tête coûte O(1), insérer ou retirer la tête O(log n). Retirer une valeur arbitraire ou vérifier contains coûte O(n). Les éléments de même priorité ne sont pas forcément extraits dans l'ordre d'arrivée ; ajoutez un critère de séquence si cet ordre est important. Ne parcourez pas l'itérateur pour obtenir un tri complet. Dans une application multithread, utilisez par exemple une BlockingQueue bornée pour rendre la saturation explicite. Une file de priorité ne constitue pas un mécanisme d'équité : des tâches urgentes peuvent retarder indéfiniment les autres.\n\n[Référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/PriorityQueue.html)",
        },
        {
          id: 'java-v6-comparator',
          question:
            'Quelle différence entre Comparable et Comparator, et comment trier avec plusieurs critères ?',
          i18n: {
            en: {
              question:
                'What is the difference between Comparable and Comparator, and how do you sort by multiple fields?',
            },
          },
          answer:
            'Comparable définit l’ordre naturel d’un type via compareTo. Comparator définit un ordre externe, éventuellement différent selon le contexte. comparing puis thenComparing combinent des critères ; reversed inverse l’ordre du comparateur sur lequel il est appelé. Un comparateur doit respecter un ordre cohérent et transitif.',
          example:
            'Trier des mots par longueur, puis par ordre alphabétique en cas d’égalité. comparingInt évite le boxing et String::length désigne la méthode qui fournit la longueur de chaque mot.',
          code: 'var words = new ArrayList<>(List.of("bbb", "ab", "z", "aa"));\nwords.sort(Comparator.comparingInt(String::length)\n    .thenComparing(Comparator.naturalOrder()));\nSystem.out.println(words); // [z, aa, ab, bbb]',
          language: 'java',
          deepDive:
            "## Un ordre de tri n'est pas une règle d'identité\n\ncompareTo et compare renvoient une valeur négative, nulle ou positive selon la position relative ; le résultat n'est pas forcément -1, 0 ou 1. Évitez a - b pour comparer des int, car un débordement peut inverser le signe. Integer.compare ou comparingInt fournissent le comportement attendu sans cette erreur. Avec plusieurs critères, thenComparing ne s'applique que lorsque le premier donne zéro. Pour un prix décroissant puis un nom croissant, inversez uniquement le comparateur du prix avant de chaîner le nom.\n\nTreeSet et TreeMap utilisent leur ordre pour déterminer l'équivalence : si compare(a, b) vaut zéro, deux valeurs peuvent occuper la même position même lorsque equals les distingue. Un comparateur de produits limité à leur prix ferait disparaître des produits distincts dans un TreeSet. Ajoutez un identifiant unique si l'objectif est de conserver chaque produit. La politique de null doit être explicite, par exemple nullsLast autour du bon critère. Testez les égalités, des valeurs extrêmes et les permutations d'entrées ; un tri réussi sur deux éléments ne prouve pas la transitivité.\n\n[Référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Comparator.html)",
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
            "## Parcours et invariant\n\nPour `[4, 7, 4, 2]`, le Set commence vide. `add(4)` puis `add(7)` réussissent ; le deuxième `add(4)` renvoie `false`. L'algorithme s'arrête avant de lire `2` : `seen` ne contient que les clés déjà rencontrées. La mémoire supplémentaire est proportionnelle au nombre d'identifiants distincts examinés.\n\nPour compter les fréquences plutôt que détecter un doublon, utilisez une `Map<Integer,Integer>` avec `merge(id, 1, Integer::sum)`. Pour obtenir les clés dupliquées dans leur ordre d'apparition, conservez un LinkedHashSet distinct. Si l'entrée est déjà triée, une seule comparaison avec le précédent suffit, sans Set ; trier une entrée arbitraire coûte généralement O(n log n).\n\n**Tests :** liste vide, un élément, tous distincts, doublon en début ou fin, clés égales selon le contrat. Pour un flux trop grand pour la RAM, il faut un stockage/index externe ou un compromis probabiliste explicitement assumé. Une durée moyenne O(n) n'est pas une promesse pour toutes les distributions de hash.\n\n[Référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Map.html)",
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
            "## Une jointure n'est pas toujours une recherche unique\n\nUne boucle imbriquée entre `orders` (n) et `customers` (m) effectue jusqu'à n × m comparaisons. Si `customer.id` est unique, créez une Map des m clients puis recherchez chaque clé de commande. Pour 1 000 commandes et 200 clients, on passe d'au plus 200 000 comparaisons à 200 insertions et 1 000 recherches attendues, hors collisions et coût de construction.\n\nSi la clé n'est pas unique, une Map simple écrase silencieusement les doublons : il faut une `Map<K, List<V>>` et émettre toutes les correspondances voulues. Le coût inclut alors la taille de la sortie k, soit O(n + m + k) attendu. Pour une LEFT JOIN, une absence doit produire une ligne sans client au lieu de supprimer la commande.\n\nLisez également les contraintes mémoire et l'ordre demandé. Une jointure entre grands jeux déjà en base doit souvent être déléguée à SQL et au planificateur ; charger toutes les lignes côté Java peut annuler le gain de l'algorithme.\n\n[Référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Map.html)",
        },
      ],
    },
    {
      id: 'java-modern',
      title: 'Java moderne',
      i18n: {
        en: {
          title: 'Modern Java',
        },
      },
      questions: [
        {
          id: 'java-20',
          question: 'À quoi sert un record Java, et garantit-il l’immuabilité ?',
          i18n: {
            en: {
              question: 'What is a Java record, and does it guarantee immutability?',
            },
          },
          answer:
            'Un record, finalisé en Java 16, exprime une valeur composée de composants déclarés. Le compilateur fournit notamment le constructeur canonique, les accesseurs, equals, hashCode et toString. Les composants sont finaux, mais les objets qu’ils référencent peuvent rester mutables. Un constructeur compact permet de valider les valeurs et de réaliser des copies défensives.',
          example:
            'Un record de commande reçoit une liste de références produits. List.copyOf empêche une modification ultérieure de la liste source d’altérer la commande ; les objets mutable contenus nécessitent une autre protection.',
          code: 'record Order(List<String> items) {\n    Order { items = List.copyOf(items); }\n}\nvar source = new ArrayList<>(List.of("A"));\nvar order = new Order(source);\nsource.add("B");\nSystem.out.println(order.items()); // [A]',
          language: 'java',
          deepDive:
            "## Une valeur dont les composants expriment le contrat\n\nUn record est une classe finale qui déclare ses données dans son en-tête. Les accesseurs reprennent les noms des composants, sans préfixe get. Le constructeur compact peut normaliser ses paramètres avant l'affectation automatique des champs. La classe peut aussi déclarer des méthodes supplémentaires et implémenter une interface, mais pas ajouter des champs d'instance indépendants de ses composants. Elle ne sert donc pas à modéliser toute entité possédant un cycle de vie mutable.\n\nUne référence finale interdit seulement de la réaffecter. Dans l'exemple, List.copyOf protège contre la modification de la liste source, refuse les éléments null et fournit une liste non modifiable, mais ne copie pas en profondeur chaque objet. Pour un record contenant un tableau, les méthodes générées ne comparent pas automatiquement son contenu comme une liste de valeurs. Choisissez des composants ayant le contrat d'égalité attendu et validez les invariants au constructeur. Un test doit vérifier l'égalité de deux valeurs construites séparément et la résistance aux mutations externes. Le record ne dispense ni de traiter cet aliasing ni de protéger des données sensibles dans sa représentation textuelle.\n\n[Référence](https://docs.oracle.com/javase/specs/jls/se25/html/jls-8.html#jls-8.10)",
        },
        {
          id: 'java-v6-sealed',
          question:
            'Comment combiner sealed types et pattern matching pour représenter un résultat métier ?',
          i18n: {
            en: {
              question: 'How do sealed types and pattern matching model a business result?',
            },
          },
          answer:
            'Un type sealed (Java 17) limite ses sous-types directs. Le pattern matching de switch et les record patterns (Java 21) permettent de reconnaître et décomposer les variantes avec vérification d’exhaustivité. Le modèle convient aux résultats dont les alternatives sont connues et incompatibles.',
          example:
            'Un paiement renvoie Approved ou Declined. Un switch exhaustif impose d’examiner une nouvelle variante ajoutée au modèle lors de la recompilation.',
          code: 'sealed interface Result permits Approved, Declined {}\nrecord Approved(String id) implements Result {}\nrecord Declined(String reason) implements Result {}\nstatic String label(Result r) {\n    return switch (r) {\n        case Approved(var id) -> "OK: " + id;\n        case Declined(var reason) -> "Refus: " + reason;\n    };\n}\n// label(new Approved("A1")) -> "OK: A1"',
          language: 'java',
          deepDive:
            "## Des états valides plutôt que des champs incompatibles\n\nLorsque le métier prévoit exactement les variantes succès et refus, un objet unique avec un booléen success, un identifiant nullable et une raison nullable autorise des combinaisons incohérentes. Une hiérarchie sealed avec des records distincts rend les états visibles dans les types. Les sous-types directs d'une classe sealed doivent respecter les règles de déclaration, notamment final, sealed ou non-sealed selon le modèle ; un record est déjà final. Dans un switch expression exhaustif, un ajout à la hiérarchie oblige à traiter la variante lors de la recompilation si aucune branche générale ne la couvre.\n\nUn record pattern permet d'extraire les composants sans cast manuel. Une branche de type plus large placée avant une branche plus précise peut la rendre inaccessible et être rejetée à la compilation. null ne doit pas servir de variante métier implicite : sans case null un switch peut lever une NullPointerException. Ne fermez pas artificiellement une interface conçue pour être enrichie par des modules externes. Pour ce modèle, testez chaque résultat autorisé et définissez séparément le traitement des erreurs d'infrastructure. Le pattern matching ne transforme pas un échec réseau en refus métier.\n\n[Référence](https://docs.oracle.com/javase/specs/jls/se25/html/jls-14.html#jls-14.11)",
        },
        {
          id: 'java-v6-lambdas',
          question:
            'Qu’est-ce qu’une interface fonctionnelle et comment fonctionnent les lambdas Java ?',
          i18n: {
            en: {
              question: 'What is a functional interface and how do Java lambdas work?',
            },
          },
          answer:
            'Une interface fonctionnelle possède un seul contrat de méthode abstraite ; les méthodes default et static sont possibles. Une lambda fournit son implémentation selon un type cible. Elle peut capturer des variables locales final ou effectivement finales. Predicate, Function, Consumer et Supplier expriment des rôles différents.',
          example:
            'Predicate<String> nonBlank = s -> !s.isBlank(); peut être fourni à filter. Une méthode de transformation Function<String, Integer> produit une longueur.',
          code: 'Predicate<String> nonBlank = s -> !s.isBlank();\nFunction<String, Integer> length = String::length;\nvar lengths = List.of("Java", "", "SQL").stream()\n    .filter(nonBlank).map(length).toList();\nSystem.out.println(lengths); // [4, 3]',
          language: 'java',
          deepDive:
            "## Comprendre le contrat du type cible\n\nUne lambda ne définit pas seule un type nominal ; le contexte d'affectation, le paramètre de méthode ou la conversion explicite détermine l'interface fonctionnelle qu'elle implémente. @FunctionalInterface est facultatif, mais permet au compilateur de vérifier cette intention. Predicate retourne un booléen et peut être combiné avec and, or et negate. Function retourne une valeur et compose des transformations ; Consumer représente plutôt un effet de bord, Supplier produit une valeur sans argument.\n\nUne lambda utilise le this du contexte englobant, contrairement à une classe anonyme. Lorsqu'elle capture une variable locale, celle-ci doit rester final ou effectivement finale ; cela ne signifie pas que l'objet référencé devient immuable ni thread-safe. Une lambda passée à un traitement concurrent qui ajoute dans une ArrayList externe reste problématique. Préférez une fonction pure lorsqu'un résultat suffit. Une référence de méthode comme String::length n'est qu'une écriture concise d'une invocation compatible avec le type cible ; utilisez une lambda explicite si elle rend la transformation plus claire. N'inventez pas une interface maison lorsqu'un type standard décrit déjà le contrat.\n\n[Référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/function/package-summary.html)",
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
            'findById(id).map(UserDto::from).orElseThrow(NotFoundException::new) convertit une présence en DTO et traduit l’absence en erreur, sans appeler get().',
          deepDive:
            "## Absence, valeur et erreur\n\n`Optional` ne représente que la présence ou l'absence. Un repository peut retourner `Optional<Order>` lorsqu'aucune commande n'existe. Une panne de la base doit rester une erreur distincte ; retourner `Optional.empty()` en cas de timeout falsifie le résultat métier.\n\n```java\nreturn repository.findById(id)\n    .map(OrderDto::from)\n    .orElseThrow(OrderNotFoundException::new);\n```\n\n`map` applique une fonction à la valeur présente ; si elle renvoie elle-même un Optional, `flatMap` évite l'imbrication. `orElse(loadDefault())` évalue la fonction même si la valeur est présente ; `orElseGet(this::loadDefault)` ne le fait que pour une absence. Ce piège compte pour un appel I/O ou un effet de bord.\n\nNe forcez pas des Optional dans tous les champs et paramètres, notamment lorsqu'un contrat existant utilise des valeurs nullable. Les Optional sont des objets fondés sur la valeur, pas des moniteurs à synchroniser. Testez présence, absence et exception séparément.\n\n[Référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Optional.html)",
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
            "## Comprendre l'évaluation du pipeline\n\n`filter`, `map` et `limit` construisent un pipeline ; `findFirst` le déclenche et peut s'arrêter dès le premier élément compatible. Avec une source ordonnée, `sorted` avant `limit` peut devoir examiner beaucoup plus d'éléments. Ne déplacez pas une opération si cela change la signification du résultat. Un Stream consommé n'est pas une collection réutilisable.\n\nPour un agrégat, `reduce` exige une opération associative et une identité correcte ; en parallèle la combinaison de résultats partiels peut se produire dans un ordre différent. Un accumulateur mutable partagé (`ArrayList` externe modifiée dans `forEach`) n'est pas une réduction sûre. Utilisez un collecteur adapté ou `toList()`.\n\n**Cas pratique :** traiter dix éléments avec `parallelStream()` apporte souvent du surcoût. Pour des appels réseau, des tâches bloquantes avec virtual threads et un quota externe peuvent être plus lisibles. Un traitement CPU lourd divisible justifie une mesure avec un benchmark représentatif ; ne supposez pas que le parallélisme accélère tous les pipelines.\n\n[Référence](https://dev.java/learn/)",
          example:
            'Avec trois utilisateurs dont deux actifs ayant le même email, filter(active), map(email), distinct() et toList() renvoient une liste contenant cet email une seule fois ; elle est non modifiable.',
        },
        {
          id: 'java-v6-collectors',
          question:
            'Comment agréger des commandes par client et gérer des clés dupliquées avec les collecteurs ?',
          i18n: {
            en: {
              question:
                'How can collectors aggregate orders by customer and handle duplicate keys?',
            },
          },
          answer:
            'groupingBy associe chaque clé à un résultat calculé par un collecteur en aval ; summingLong additionne des montants entiers. toMap construit une table clé-valeur et nécessite une fonction de fusion si des clés peuvent se répéter. Choisissez une structure adaptée et évitez une accumulation mutable partagée dans forEach.',
          example:
            'Les commandes A: 120, B: 50 et A: 30 donnent les totaux A=150 et B=50, indépendamment de l’ordre d’itération de la Map.',
          code: 'record Order(String customer, long cents) {}\nvar orders = List.of(new Order("A", 120), new Order("B", 50), new Order("A", 30));\nMap<String, Long> totals = orders.stream().collect(\n    Collectors.groupingBy(Order::customer, Collectors.summingLong(Order::cents)));\n// totals.equals(Map.of("A", 150L, "B", 50L)) -> true',
          language: 'java',
          deepDive:
            "## Définir l'agrégat avant le pipeline\n\nPour compter, additionner ou lister des commandes par client, groupingBy reçoit une fonction de classification et un collecteur en aval. groupingBy(Order::customer) construit des listes par clé ; si le seul besoin est le total, summingLong évite de conserver toutes les listes de commandes intermédiaires. Le nombre de groupes détermine la taille de la table résultat. Les centimes entiers conviennent ici tant que la somme reste dans la plage de long ; si le domaine exige des décimales arbitraires, utilisez une réduction BigDecimal avec une politique de précision explicite.\n\nUne autre solution utilise toMap(Order::customer, Order::cents, Long::sum). Sans troisième argument, plusieurs éléments portant la même clé provoquent IllegalStateException. La fusion dépend du métier : somme, maximum, sélection d'une version ou rejet d'un doublon invalide. Ne choisissez pas arbitrairement la première valeur pour masquer une anomalie. Un collecteur ne garantit ni un type concret de Map ni un ordre d'itération par défaut ; si le rapport doit être trié, rendez cette exigence explicite. Testez une entrée vide, une clé unique, des commandes dupliquées et plusieurs clients.\n\n[Référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/stream/Collectors.html)",
        },
      ],
    },
    {
      id: 'java-concurrency',
      title: 'Concurrence et asynchronisme',
      i18n: {
        en: {
          title: 'Concurrency and Asynchrony',
        },
      },
      questions: [
        {
          id: 'java-v3-race',
          question: 'Comment reconnaître et corriger une race condition ?',
          i18n: {
            en: {
              question: 'How do you recognize and fix a race condition?',
            },
          },
          answer:
            'Une race condition rend le résultat dépendant de l’ordre d’exécution des tâches. count++ lit, calcule puis écrit ; deux threads peuvent donc perdre une incrémentation. AtomicInteger convient à ce cas. Pour préserver un invariant multi-champs, protégez l’opération entière, par verrou ou mise à jour atomique d’un état cohérent.',
          example:
            'Deux requêtes lisent stock=1 avant de le décrémenter et acceptent chacune une commande.',
          deepDive:
            "## Une opération apparemment simple peut être composée\n\nDeux tâches lisent `count = 0`, calculent chacune `1` et écrivent `1`. Le compteur final est incorrect même si chaque lecture ou écriture seule est atomique. Un `AtomicInteger.incrementAndGet()` traite le compteur ; un invariant qui lie `stock` et `reserved` peut demander une section critique protégeant les deux champs ou une transaction.\n\nPour le stock partagé entre plusieurs instances du backend, synchroniser un service Java ne protège que le moniteur de cette instance. Une mise à jour conditionnelle en base (`WHERE available > 0`) dont on vérifie le nombre de lignes touchées place l'invariant au bon endroit. Les appels externes requièrent aussi des clés d'idempotence si leur succès peut être incertain.\n\nUn test de concurrence doit démarrer les tâches avec une barrière et vérifier l'invariant final, pas seulement l'absence d'exception. Répéter une exécution sans contrôler l'entrelacement peut cacher la course. Distinguez race condition, interblocage (attente circulaire), et problème de visibilité mémoire.\n\n[Référence](https://dev.java/learn/)",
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
          code: "private volatile boolean running = true; // publication du drapeau d'arrêt\nprivate final AtomicInteger active = new AtomicInteger(); // compteur exact\nprivate final LongAdder requests = new LongAdder(); // statistiques à forte contention",
          language: 'java',
          deepDive:
            "## Visibilité, ordre et atomicité\n\nUne écriture `volatile` suivie d'une lecture du même champ établit un ordre de visibilité selon le modèle mémoire Java. Cela ne transforme pas `count++` en opération indivisible. Libérer un moniteur `synchronized` puis acquérir le même moniteur établit également une relation happens-before ; des verrous différents ne se protègent pas mutuellement.\n\n`AtomicInteger.compareAndSet` applique une transition conditionnelle atomique : une boucle de mise à jour peut devoir réessayer sous contention. Un compteur `LongAdder` est approprié aux métriques à forte concurrence, mais `sum()` peut observer des mises à jour différentes et ne convient pas à l'attribution d'une séquence stricte.\n\nPour transférer un montant entre deux comptes en mémoire, n'utilisez pas deux incrémentations atomiques indépendantes : l'invariant entre comptes reste exposé. Verrouillez dans un ordre stable ou utilisez une transaction. Avec Java 24+, JEP 491 a réduit le pinning lié aux moniteurs ; ne remplacez pas mécaniquement `synchronized` uniquement à cause des virtual threads.\n\n[Référence](https://dev.java/learn/)",
          example:
            'volatile rend observable un drapeau d’arrêt. AtomicInteger.incrementAndGet() incrémente et renvoie la nouvelle valeur atomiquement. LongAdder convient au nombre de requêtes, pas à une décision stricte de quota.',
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
            "## Choisir une opération atomique, pas une collection par superstition\n\n```java\nvar counts = new ConcurrentHashMap<String, Long>();\ncounts.merge(\"paid\", 1L, Long::sum);\n```\n\nFaire `get` puis `put` séparément n'est pas atomique, même si les deux méthodes sont sûres pour plusieurs threads. `merge`, `compute`, `putIfAbsent` permettent une décision par clé ; l'atomicité n'englobe pas une autre clé ni un autre stockage. Les callbacks doivent rester courts ; certaines opérations sur la Map peuvent attendre pendant un calcul. Évitez un appel réseau dans `computeIfAbsent`.\n\nLes itérateurs sont faiblement cohérents : ils ne représentent pas nécessairement un instantané parfait pendant des écritures. `size()` peut être utile pour l'observation, pas pour établir un quota strict conjointement à une insertion. `null` est rejeté ; une valeur absente est donc ambiguë moins souvent. Une Map concurrente distribuée entre instances exige une coordination externe séparée.\n\n[Référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html)",
          example:
            "Deux threads incrémentent le même compteur avec merge plutôt qu'une paire get/put.",
        },
        {
          id: 'java-v6-executors',
          question:
            'Comment utiliser ExecutorService et Future en limitant la concurrence et les délais ?',
          i18n: {
            en: {
              question: 'How do ExecutorService and Future help bound concurrency and deadlines?',
            },
          },
          answer:
            'ExecutorService sépare la soumission des tâches de leur exécution. Future permet d’attendre un résultat, d’observer un échec ou de demander une annulation. Un pool de threads n’est pas nécessairement une file bornée ; il faut choisir la capacité, la politique de rejet et les délais selon la ressource. L’interruption est coopérative.',
          example:
            'Un service d’export n’a que quatre places de calcul et seize places d’attente. Au-delà, il refuse explicitement le travail au lieu de laisser croître la file.',
          code: 'try (var pool = new ThreadPoolExecutor(4, 4, 0L, TimeUnit.MILLISECONDS,\n        new ArrayBlockingQueue<>(16), new ThreadPoolExecutor.AbortPolicy())) {\n    Future<Integer> task = pool.submit(() -> 42);\n    try {\n        System.out.println(task.get(100, TimeUnit.MILLISECONDS)); // normalement 42\n    } catch (TimeoutException e) {\n        task.cancel(true);\n    }\n}',
          language: 'java',
          deepDive:
            "## Admission, exécution et annulation\n\nexecute accepte un Runnable sans Future de résultat ; submit peut retourner un Future de Callable. get attend et propage un échec de la tâche via ExecutionException. Une attente avec timeout borne l'attente de l'appelant, pas forcément l'exécution : demandez explicitement l'annulation et configurez les délais au niveau des appels réseau. cancel(true) tente d'interrompre le thread, mais ne garantit ni une interruption immédiate ni l'annulation d'un effet déjà effectué. Une tâche doit respecter InterruptedException ; si une couche ne peut pas la propager, restaurez le statut d'interruption avant de quitter.\n\nExecutors.newFixedThreadPool utilise une file non bornée ; un nombre fixe de threads ne suffit donc pas à limiter le travail accepté. Choisissez une file bornée lorsque la charge peut dépasser la capacité. AbortPolicy déclenche RejectedExecutionException que la frontière d'appel doit traiter. Un pool de service vit généralement pendant la durée de vie de l'application ; le try-with-resources de l'exemple montre la fermeture d'un pool local seulement. close attend la terminaison, il ne rend donc pas magiquement l'exemple soumis à une échéance globale. Pour une ressource externe avec quota, bornez également la concurrence à cette ressource.\n\n[Référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ExecutorService.html)",
        },
        {
          id: 'java-v6-deadlock',
          question: 'Comment diagnostiquer et prévenir un deadlock en Java ?',
          i18n: {
            en: {
              question: 'How do you diagnose and prevent a deadlock in Java?',
            },
          },
          answer:
            'Un deadlock survient lorsque des threads attendent mutuellement des ressources que les autres détiennent et ne peuvent plus avancer. Utiliser un ordre global d’acquisition, limiter les sections critiques et éviter les appels bloquants sous verrou réduit le risque. Un thread dump et ThreadMXBean aident à identifier les verrous et les détenteurs.',
          example:
            'Une tâche verrouille compte A puis B, une autre B puis A : chacune peut attendre indéfiniment. Faire acquérir les mêmes deux verrous selon un ordre stable élimine ce cycle.',
          code: '// Chaque opération qui utilise les deux verrous suit le même ordre.\nvoid transfer() {\n    synchronized (lockA) {\n        synchronized (lockB) {\n            updateBalances();\n        }\n    }\n}',
          language: 'java',
          deepDive:
            "## Reconstruire le cycle d'attente\n\nUne attente de verrou n'est pas forcément un deadlock : un thread qui détient un verrou et finit son travail permet aux autres de progresser. Dans un cycle, chaque participant attend qu'un autre libère une ressource tout en conservant la sienne. Pour le diagnostic, capturez un thread dump avec jcmd <pid> Thread.print, puis reliez les identifiants des moniteurs ou synchroniseurs détenus à ceux attendus. Le programme peut être presque sans activité CPU. ThreadMXBean.findDeadlockedThreads permet une détection programmatique des cycles sur threads de plateforme pour les moniteurs et synchroniseurs pris en charge ; il ne détecte pas toute attente externe ni tous les cycles impliquant des virtual threads.\n\nLe correctif doit respecter le même ordre de verrouillage dans tous les parcours, pas seulement la méthode observée. Ne construisez pas cet ordre à partir d'une valeur mutable. Avec ReentrantLock, tryLock et un délai peuvent constituer une stratégie de récupération si le métier admet un abandon ; libérez toujours les verrous effectivement acquis. Un appel de service distant réalisé sous verrou peut aussi bloquer la progression sans cycle de moniteurs. Évitez de le confondre avec un deadlock. Un test concurrent doit vérifier l'invariant final et la terminaison dans un délai borné.\n\n[Référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/locks/ReentrantLock.html)",
        },
        {
          id: 'java-27',
          question:
            'Quelle différence entre les virtual threads de Java 21 et un pool de threads de plateforme ?',
          i18n: {
            en: {
              question: 'How do Java 21 virtual threads differ from a platform-thread pool?',
            },
          },
          answer:
            'Les virtual threads (Java 21) sont des threads JVM légers multiplexés sur des threads de plateforme porteurs. Executors.newVirtualThreadPerTaskExecutor() crée un virtual thread par tâche, sans pool de réutilisation. Cela améliore la capacité à traiter de nombreuses I/O bloquantes, pas la vitesse d’un calcul CPU.',
          code: '// Les deux clients imposent réellement un timeout réseau par appel.\nlong deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);\ntry (var executor = Executors.newVirtualThreadPerTaskExecutor()) {\n    Future<User> user = executor.submit(() -> userClient.fetch(id, Duration.ofSeconds(2)));\n    Future<List<Order>> orders = executor.submit(() -> orderClient.list(id, Duration.ofSeconds(2)));\n    try {\n        var u = user.get(Math.max(0, deadline - System.nanoTime()), TimeUnit.NANOSECONDS);\n        var o = orders.get(Math.max(0, deadline - System.nanoTime()), TimeUnit.NANOSECONDS);\n        return new Profile(u, o);\n    } finally {\n        user.cancel(true);\n        orders.cancel(true);\n    }\n}',
          language: 'java',
          deepDive:
            "## Dimensionner la concurrence I/O\n\nUn virtual thread est planifié par la JVM sur un nombre plus limité de threads porteurs et peut être démonté lors de nombreuses opérations bloquantes. La programmation reste séquentielle du point de vue du thread, mais beaucoup plus de tâches en attente peuvent coexister. Sur un calcul CPU-bound, le nombre de cœurs et l'algorithme dominent toujours.\n\nUn `newVirtualThreadPerTaskExecutor()` ne constitue pas une limite de concurrence : si la base n'a que 20 connexions, ouvrir des milliers de tâches ne crée pas mille connexions supplémentaires. Définissez un budget de requête, un timeout de l'opération I/O et, si nécessaire, un quota de concurrence avec sémaphore ou pool existant. Une annulation par interruption dépend de la coopération de la tâche ; `close()` du service attend normalement sa terminaison.\n\nEn production, mesurez files d'attente, temps JDBC et p99 sous charge. En Java 21, certaines opérations sous moniteur peuvent épingler le porteur ; JDK 24 a amélioré ce cas. Ne promettez pas qu'aucune opération native ne bloque jamais.\n\n[Référence](https://dev.java/learn/api/virtual-threads/)",
          example:
            'Un service lance deux lectures indépendantes avec un virtual thread par tâche puis attend les résultats.',
        },
        {
          id: 'java-v3-async',
          question:
            'Quand conserver une API CompletableFuture ou utiliser des appels bloquants sur des virtual threads ?',
          i18n: {
            en: {
              question:
                'When should you keep a CompletableFuture API or use blocking calls on virtual threads?',
            },
          },
          answer:
            "CompletableFuture décrit un résultat asynchrone et permet composition et traitement d'erreurs. Un virtual thread peut exécuter des appels bloquants dans un style séquentiel. Choisissez selon les contrats des bibliothèques et la lisibilité ; ni l'un ni l'autre n'annule automatiquement tout travail distant.",
          example:
            'Deux lectures indépendantes peuvent être envoyées dans deux virtual threads puis attendues ; si les deux clients renvoient déjà des CompletionStage, thenCombine évite de changer leur modèle d’exécution.',
          deepDive:
            "## Coordonner plusieurs résultats\n\nChoisissez `CompletableFuture` lorsqu'une bibliothèque renvoie déjà des résultats asynchrones et que les étapes doivent être combinées. `thenCompose` aplatit une étape qui retourne un future ; `thenCombine` combine deux résultats indépendants. Une variante `...Async` sans executor explicite utilise généralement le pool commun. Un enchaînement n'est pas forcément une exécution parallèle.\n\nAvec des clients bloquants, un virtual thread par tâche permet au code d'utiliser les appels directs, des exceptions classiques et des scopes clairs. Pour deux lectures parallèles, prévoyez un budget commun à partir du début de la requête ; un timeout sur la future seule ne garantit pas que l'appel distant cesse. Configurez aussi les délais des clients et l'annulation coopérative.\n\n**Scénario :** une lecture de profil et une lecture de commandes, indépendantes, peuvent être combinées. Si le profil est introuvable, décidez si l'autre tâche doit être annulée et si un résultat partiel est autorisé. Évitez de cacher une erreur réseau sous une valeur vide. Favorisez la stratégie que l'équipe peut observer et tester simplement.\n\n[Référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/CompletableFuture.html)",
        },
      ],
    },
    {
      id: 'java-runtime',
      title: 'JVM, mémoire et performance',
      i18n: {
        en: {
          title: 'JVM, Memory and Performance',
        },
      },
      questions: [
        {
          id: 'java-v6-jdk',
          question: 'Quel est le rôle du JDK, du bytecode, de la JVM et des classloaders ?',
          i18n: {
            en: {
              question: 'What roles do the JDK, bytecode, JVM, and class loaders play?',
            },
          },
          answer:
            'Le JDK fournit les outils et bibliothèques nécessaires au développement et à l’exécution, notamment javac et java. Javac compile le code source en fichiers .class contenant du bytecode ; la JVM charge, vérifie, lie et initialise les classes avant leur utilisation. Les classloaders participent à la recherche et à l’identité des classes.',
          example:
            'javac Invoice.java produit Invoice.class. javap -c Invoice affiche les instructions de bytecode ; java Invoice lance le programme si son point d’entrée est valide.',
          deepDive:
            "## Du fichier source à la classe exécutable\n\nLe bytecode est une représentation indépendante de l'architecture décrite par la spécification JVM. Le JDK est la distribution d'outils et de runtime qui permet aussi de compiler et d'analyser un programme. JRE désigne historiquement un environnement d'exécution ; il n'est pas nécessaire de chercher une distribution JRE séparée pour chaque Java moderne. Une image runtime adaptée peut être construite au besoin avec jlink.\n\nLa JVM distingue plusieurs étapes : le chargement trouve ou crée la classe, la liaison vérifie notamment le bytecode et prépare les champs statiques, l'initialisation exécute les initialisateurs selon les règles de la spécification. La résolution des références symboliques peut être différée. Le code JVM peut être interprété ou compilé en code natif par des mécanismes comme le JIT de HotSpot. L'identité à l'exécution d'une classe dépend de son nom binaire et du chargeur qui la définit : deux composants chargeant séparément le même nom peuvent donc produire des types incompatibles. En cas d'erreur, examinez ClassNotFoundException, NoClassDefFoundError et UnsupportedClassVersionError séparément. Vérifiez le classpath ou module path, les dépendances empaquetées et la version de bytecode au lieu d'ajouter des bibliothèques au hasard.\n\n[Référence](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-5.html)",
        },
        {
          id: 'java-v6-memory',
          question:
            'Quelles sont les principales zones mémoire de la JVM : heap, piles, Metaspace et code cache ?',
          i18n: {
            en: {
              question:
                'What are the main JVM memory areas: heap, stacks, Metaspace, and code cache?',
            },
          },
          answer:
            'Le tas JVM contient conceptuellement les objets et tableaux ; chaque thread possède sa pile de frames pour les méthodes actives. La JVM définit aussi une zone de méthodes et des pools de constantes. HotSpot utilise notamment Metaspace pour des métadonnées de classes et un code cache pour du code compilé. La mémoire du processus dépasse le seul tas.',
          example:
            'Une application configurée avec -Xmx512m peut dépasser 512 Mo de mémoire résidente : piles natives, métadonnées, buffers directs, code compilé et structures du GC s’ajoutent au tas.',
          deepDive:
            "## Distinguer le contrat JVM de l'implémentation HotSpot\n\nUne frame de pile contient notamment les variables locales et une pile d'opérandes. Une variable locale peut porter une référence vers un objet situé conceptuellement dans le tas. Ne résumez pas cela à « toutes les variables dans la stack » : des champs peuvent contenir des valeurs et les optimisations de la JVM peuvent éliminer certaines allocations. La JVM ne prescrit pas l'emplacement physique de chaque objet.\n\nMetaspace est une notion d'implémentation HotSpot, en dehors du tas Java principal ; le code cache héberge des formes de code machine compilé. Les buffers directs peuvent aussi détenir de la mémoire native, et créer beaucoup de threads de plateforme consomme des ressources de pile. Les virtual threads ont un modèle de pile différent et ne doivent pas être dimensionnés comme autant de threads natifs. -Xmx borne le tas, pas la mémoire totale du processus ni toutes les autres régions. Dans un conteneur, comparez la mémoire résidente, les limites du processus et les métriques par zone. Native Memory Tracking de HotSpot, lorsqu'il est activé au démarrage, aide à décomposer une partie de la mémoire native, tandis qu'un heap dump montre principalement les objets Java retenus. Choisissez l'outil d'après la zone qui croît.\n\n[Référence](https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-2.html#jvms-2.5)",
        },
        {
          id: 'java-v4-jit',
          question:
            'Pourquoi la latence d’une application Java varie-t-elle entre le démarrage et le régime établi ?',
          i18n: {
            en: {
              question:
                'Why does Java application latency differ between startup and steady state?',
            },
          },
          answer:
            'HotSpot peut interpréter puis compiler les méthodes fréquemment utilisées en code natif en exploitant les profils observés. Chargement de classes et initialisation participent au démarrage. Le débit à froid peut donc différer du régime établi.',
          example:
            'Comparez les premières réponses HTTP après démarrage aux réponses du même scénario après échauffement : le chargement de classes et la compilation JIT peuvent expliquer un écart, à confirmer avec JFR.',
          deepDive:
            "## Pourquoi un résultat à froid peut tromper\n\nHotSpot peut interpréter le bytecode puis compiler progressivement les méthodes et boucles fréquentes en instructions natives. Le compilateur utilise des observations sur les types et branches pour optimiser certains appels, notamment par inlining. Si une hypothèse cesse d'être valide, une déoptimisation et une recompilation peuvent se produire. Le modèle dépend de la JVM et de la configuration ; le langage Java n'impose pas cette stratégie.\n\nLe démarrage comporte aussi chargement, liaison et initialisation de classes, création des pools, premières connexions et éventuellement compilation. Une application qui touche une requête nouvelle peut présenter un coût à froid même si le serveur est prêt. Ne confondez pas ce temps avec la performance en régime stable.\n\nPour un microbenchmark, utilisez un outil conçu pour gérer échauffement, forks et élimination de code mort (JMH) ; mesurez le résultat effectivement consommé. Pour un service, testez séparément cold start, premières requêtes et p99 stabilisé sous une charge représentative. Une optimisation native ou AOT change ces compromis, pas automatiquement tous les coûts.\n\n[Référence](https://docs.oracle.com/en/java/javase/25/troubleshoot/troubleshoot-performance-issues-using-jfr.html)",
        },
        {
          id: 'java-8',
          question: 'Comment fonctionne le Garbage Collector dans la JVM ?',
          i18n: {
            en: {
              question: 'How does the JVM Garbage Collector work?',
            },
          },
          answer:
            'Le GC part des racines (références des piles de threads, champs statiques, JNI…) pour identifier ce qui reste atteignable et peut récupérer la mémoire des autres objets. HotSpot utilise G1 par défaut sur les configurations serveur depuis Java 9. G1 et ZGC ont des organisations et objectifs distincts.',
          deepDive:
            "## Récupération et coût de la mémoire\n\nLe collecteur part des racines GC et détermine quelles références rendent des objets encore accessibles. Un cycle de deux objets sans accès depuis une racine peut être récupéré ; une référence dans un cache global maintient en revanche l'objet vivant. Un collecteur peut marquer, copier ou compacter, avec des phases concurrentes et des pauses selon l'implémentation.\n\nDans G1, le tas est divisé en régions et la collecte vise notamment les régions où récupérer de l'espace est rentable. ZGC cherche à limiter les pauses avec davantage de travail concurrent. Le choix dépend du débit, de la taille du tas et des objectifs de latence. Ni le déclenchement d'une collecte ni le respect d'un objectif de pause ne sont garantis au moment précis demandé par le code.\n\n**Diagnostic :** comparez allocations, temps et fréquence des pauses, taille vivante après collecte et CPU de GC. Une courbe de tas en dents de scie peut être normale ; une base après GC qui monte durablement suggère une rétention. Ne réglez pas le GC avant d'identifier le problème observé.\n\n[Référence](https://docs.oracle.com/en/java/javase/25/troubleshoot/troubleshoot-performance-issues-using-jfr.html)",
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
            "## Commencer par le message de l'erreur\n\n`StackOverflowError` survient typiquement dans une récursion sans borne ou une chaîne d'appels extrêmement profonde. La pile contient les cadres des appels ; la taille du tas ne corrige pas un dépassement de pile. Cherchez une répétition de frames dans la stack trace et vérifiez la condition d'arrêt ou remplacez la récursion par une boucle lorsque pertinent.\n\nUne `OutOfMemoryError: Java heap space` demande une analyse du tas : taux d'allocation, taille limite et objets retenus. `Metaspace` oriente vers les métadonnées et le chargement de classes ; une erreur de mémoire directe ou d'incapacité à créer un thread requiert d'examiner aussi la mémoire native ou les limites du système. Les causes ne se traitent pas toutes en augmentant `-Xmx`.\n\nPréparez des logs GC et un dump en cas d'erreur de tas, avec suffisamment d'espace disque et une politique de confidentialité. Sur une plateforme conteneurisée, distinguez l'erreur Java d'un arrêt par la limite mémoire du conteneur, lequel peut ne laisser aucun dump JVM.\n\n[Référence](https://docs.oracle.com/en/java/javase/25/troubleshoot/diagnostic-tools.html)",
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
          code: '// Fermeture de ressources JDBC, distincte d\'une fuite d\'objets du tas.\ntry (var conn = dataSource.getConnection();\n     var stmt = conn.prepareStatement("SELECT id FROM orders WHERE status = ?")) {\n    stmt.setString(1, "PENDING");\n    try (var rs = stmt.executeQuery()) {\n        while (rs.next()) {\n            processId(rs.getLong("id"));\n        }\n    }\n}',
          language: 'java',
          deepDive:
            "## Retrouver la rétention, pas seulement les allocations\n\nUn cache `Map<ID, Profile>` sans éviction, alimenté à chaque visite, peut garder des profils qui ne seront jamais relus. JFR peut mettre en évidence les allocations ; un heap dump permet de chercher les objets dominants et les chemins jusqu'aux racines GC. Une classe très allouée n'est pas forcément celle qui retient longtemps le plus de mémoire.\n\nReproduisez la charge, comparez le nombre et la taille retenue des objets après des collectes comparables, puis identifiez la référence responsable : collection statique, listener jamais retiré, contexte de requête dans un ThreadLocal, etc. Validez le correctif sur la même durée et un volume supérieur.\n\nUne fuite de connexions JDBC présente souvent un pool plein et des attentes même si le tas reste stable ; fermez les ressources selon leur contrat avec try-with-resources. Un cache borné doit aussi avoir une politique de fraîcheur et un budget cohérent. Un dump contient potentiellement des données sensibles : produisez-le et stockez-le dans un environnement autorisé.\n\n[Référence](https://docs.oracle.com/en/java/javase/25/troubleshoot/troubleshoot-performance-issues-using-jfr.html)",
          example:
            'Un cache de profils conserve chaque ID visité, même ceux qui ne seront jamais relus.',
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
            "## Une investigation reproductible\n\nSupposons que le p99 d'un endpoint passe de 200 ms à 2 s alors que son débit et les erreurs sont stables. Comparez les hypothèses, sans conclure que la JVM est responsable : saturation du pool de connexions, requête SQL lente, GC, verrou, attente HTTP. Le p99 seul ne révèle pas le chemin critique.\n\nCorrélez une trace de requête lente à des métriques de pool et à un profil JFR. Si le CPU est faible et que les temps d'attente JDBC sont élevés, inspectez d'abord la durée des transactions et le plan des requêtes. Si une phase CPU est chaude, recherchez la méthode et la complexité, puis mesurez les allocations et la pression du GC. Un profil de CPU n'explique pas le temps passé en attente.\n\nReproduisez la charge avec les mêmes volumes de données, ressources et versions ; réchauffez la JVM si vous mesurez le régime stable. Corrigez un goulot, comparez p50/p95/p99, débit et erreurs avant/après, puis vérifiez qu'une lecture plus rapide n'a pas dégradé les écritures ou la mémoire.\n\n[Référence](https://docs.oracle.com/en/java/javase/25/troubleshoot/troubleshoot-performance-issues-using-jfr.html)",
          example:
            "CPU faible mais p99 élevé : examinez les temps d'attente et la saturation JDBC avant de régler le GC.",
        },
      ],
    },
    {
      id: 'java-practical',
      title: 'Pratique et tests',
      i18n: {
        en: {
          title: 'Practical Java and Testing',
        },
      },
      questions: [
        {
          id: 'java-v6-bigdecimal',
          question:
            'Comment calculer des montants monétaires avec BigDecimal sans perdre de précision ?',
          i18n: {
            en: {
              question: 'How do you calculate monetary amounts accurately with BigDecimal?',
            },
          },
          answer:
            'BigDecimal représente des décimaux avec une précision arbitraire et une échelle. Construisez les montants depuis des chaînes ou des unités entières, définissez la règle d’arrondi à la frontière métier et évitez new BigDecimal(double) pour des décimales saisies. compareTo compare les valeurs numériques ; equals tient aussi compte de l’échelle.',
          example:
            'Un montant 19,99 multiplié par une taxe de 20 % donne 3,998 avant arrondi, puis 4,00 avec une règle à deux décimales HALF_UP.',
          code: 'var amount = new BigDecimal("19.99");\nvar tax = amount.multiply(new BigDecimal("0.20"))\n    .setScale(2, RoundingMode.HALF_UP);\nSystem.out.println(tax); // 4.00\nSystem.out.println(new BigDecimal("4.0").compareTo(tax) == 0); // true\nSystem.out.println(new BigDecimal("4.0").equals(tax)); // false',
          language: 'java',
          deepDive:
            "## Fixer la politique métier avant l'opération\n\nLa représentation binaire de double ne permet pas de représenter exactement toutes les fractions décimales. BigDecimal construit à partir d'une chaîne conserve la valeur décimale voulue ; new BigDecimal(0.1) capture précisément la valeur binaire approchée de ce double. BigDecimal.valueOf(double) utilise une représentation décimale canonique du double, mais ne corrige pas une erreur accumulée en amont.\n\nLes opérations créent des valeurs nouvelles ; setScale ne modifie pas l'objet source. Une division telle que 1/3 n'a pas d'écriture décimale finie : divide sans arrondi peut lever ArithmeticException. Précisez l'échelle et le mode quand le domaine le demande. L'échelle fixe le nombre de décimales ; MathContext fixe la précision en chiffres significatifs. Arrondir chaque ligne de facture et arrondir la somme finale peut donner des résultats différents : suivez la règle comptable explicite, sans imposer HALF_UP partout. Les devises n'ont pas toutes deux décimales. Pour les tests, compareTo vérifie une égalité numérique et equals vérifie aussi l'échelle ; choisissez selon le contrat. Un BigDecimal exact ne dit rien de la devise : transportez celle-ci séparément.\n\n[Référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/math/BigDecimal.html)",
        },
        {
          id: 'java-v6-time',
          question:
            'Comment choisir Instant, LocalDate, ZonedDateTime et Clock pour gérer le temps en Java ?',
          i18n: {
            en: {
              question: 'How do you choose Instant, LocalDate, ZonedDateTime, and Clock in Java?',
            },
          },
          answer:
            'Instant représente un point sur la ligne du temps ; LocalDate une date civile sans fuseau ; ZonedDateTime combine date, heure et zone. Duration décrit un temps écoulé et Period une durée calendaire. Un Clock injecté rend l’instant courant explicite et permet de tester les échéances sans dormir.',
          example:
            'Une offre expire à 12:00 UTC. Avec Clock.fixed positionné exactement à 12:00, une règle « à partir de la date d’expiration » doit renvoyer true.',
          code: 'static boolean expired(Instant deadline, Clock clock) {\n    return !Instant.now(clock).isBefore(deadline);\n}\nvar deadline = Instant.parse("2026-12-30T12:00:00Z");\nvar clock = Clock.fixed(deadline, ZoneOffset.UTC);\nSystem.out.println(expired(deadline, clock)); // true',
          language: 'java',
          deepDive:
            "## Temps absolu, calendrier local et frontière de test\n\nPour stocker un instant de création ou une échéance globale, utilisez Instant. Une date de naissance n'est pas un instant et LocalDate décrit mieux son sens. Pour une réunion récurrente à neuf heures à Casablanca, il faut la zone IANA Africa/Casablanca et une règle de calendrier, car le décalage UTC peut évoluer. Une LocalDateTime seule ne précise pas quel instant est représenté. Pour un passage d'heure saisonnier, certaines heures locales sont absentes ou ambiguës : la politique de conversion du domaine doit être choisie plutôt que supposer un décalage fixe.\n\nDuration.ofHours(24) représente 24 heures ; ajouter un jour calendaire à un ZonedDateTime peut traverser une journée locale d'une longueur différente. Pour comparer une échéance à l'heure courante, fournissez Clock à la logique, Clock.systemUTC en production lorsque seule la chronologie importe et Clock.fixed dans les tests. Testez une nanoseconde avant, exactement à et après l'échéance. Pour mesurer la durée d'une opération dans un processus, System.nanoTime est approprié : ce n'est pas une date ni un compteur de temps civil. Évitez d'ajouter Thread.sleep dans les tests de logique temporelle ; avancez l'horloge de test sans attendre.\n\n[Référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/time/Clock.html)",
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
            "## Le test doit démontrer la règle qui a été cassée\n\nÉcrivez d'abord un test qui échoue pour la raison précise : un montant négatif est accepté. Le comportement attendu doit être décidé par le contrat de `discount`, pas par le test existant. Ajoutez zéro, un montant positif et les bornes d'une remise exprimée en centimes ; si la règle prévoit une exception, `assertThrows` vérifie le type attendu. Évitez les comparaisons de montants par `double` sans règle d'arrondi.\n\nUn test paramétré est utile pour plusieurs entrées qui suivent le même invariant ; les cas d'erreur peuvent être distincts des cas nominaux. Chaque test instancie la logique pure sans réseau ni conteneur Spring. Un repository ou une transaction demandent un autre niveau de test.\n\n**Régression :** faites échouer le test avec l'ancien code, appliquez la validation, puis relancez toute la suite. Un mock configuré pour jeter une exception ne prouve pas que le vrai calcul refuse un montant négatif. Testez le comportement public et non le nombre de méthodes internes appelées.\n\n[Référence](https://junit.org/junit5/docs/current/user-guide/)",
          language: 'java',
          code: "@ParameterizedTest\n@ValueSource(ints = {-1, -100})\nvoid rejectsNegativeAmount(int cents) {\n    assertThrows(IllegalArgumentException.class, () -> discount(cents));\n}\n@Test\nvoid acceptsZero() {\n    assertEquals(0, discount(0));\n}\n// discount : fonction de l'application testée",
        },
      ],
    },
  ],
};
