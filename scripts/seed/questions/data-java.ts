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
            'List représente une séquence ordonnée et accepte généralement les doublons ; Set impose l’unicité ; Map associe des clés uniques à des valeurs. ArrayList offre un accès par indice O(1), HashSet/HashMap un accès moyen O(1) si la distribution des hashes est bonne, TreeSet/TreeMap un ordre trié avec O(log n).',
          example:
            'Pour ordonner des identifiants en conservant les répétitions : ArrayList. Pour savoir si un ID a déjà été rencontré : HashSet. Pour accéder à un profil par ID : HashMap.',
          deepDive:
            "## Une structure par besoin d'accès\n\n| Besoin | Structure adaptée |\n|---|---|\n| Parcours ordonné et accès par index | `ArrayList` |\n| Déduplication sans ordre garanti | `HashSet` |\n| Recherche par identifiant | `HashMap` |\n| Ordre d'insertion déterministe | `LinkedHashMap` ou `LinkedHashSet` |\n| Clés triées, recherches de plage | `TreeMap` |\n\nLe choix ne dépend pas seulement de la taille. Une `ArrayList` donne un accès par index en temps constant et des ajouts en fin amortis ; une insertion au milieu déplace les éléments. Une `LinkedList` rend l'accès indicé linéaire et chaque nœud ajoute de la mémoire. L'ordre des clés d'une `TreeMap` dépend du comparateur ; un ordre incohérent avec `equals` surprend les utilisateurs de la Map.\n\nEn entretien, demandez si les données changent, quel ordre est observable et si plusieurs threads écrivent. Une collection non modifiable n'est pas forcément immuable profondément. Pour une file FIFO non concurrente, `ArrayDeque` est généralement plus adaptée qu'une liste manipulée par index.\n\n[Référence](https://dev.java/learn/)",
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
          id: 'java-20',
          question:
            'À quoi servent les records (Java 16), sealed classes (17) et pattern matching dans switch (21) ?',
          i18n: {
            en: {
              question:
                'What are records (Java 16), sealed classes (17), and switch pattern matching (21) useful for?',
            },
          },
          answer:
            "Un record (Java 16) définit une structure de données avec accesseurs et égalité générés. Sealed (Java 17) limite les sous-types directs. Le pattern matching de switch et les record patterns (Java 21) permettent des variantes exhaustives. L'immuabilité des composants de record est superficielle.",
          code: 'sealed interface PaymentResult permits Approved, Declined {}\nrecord Approved(String txId, long amountCents) implements PaymentResult {}\nrecord Declined(String reason) implements PaymentResult {}\n\nString format(PaymentResult res) {\n    return switch (res) {\n        case Approved(var txId, var cents) -> "OK " + txId + " (" + cents + "c)";\n        case Declined(var reason) -> "Refusé : " + reason;\n    };\n}',
          language: 'java',
          deepDive:
            '## Modélisation de résultats fermés\n\n```java\nsealed interface Result permits Ok, Failure {}\nrecord Ok(int count) implements Result {}\nrecord Failure(String reason) implements Result {}\n\nstatic String label(Result r) {\n    return switch (r) {\n        case Ok(int n) -> "OK: " + n;\n        case Failure(String s) -> s;\n    };\n}\n```\n\nLe compilateur connaît les sous-types directs permis de `Result` : ajouter une variante oblige à revoir le traitement exhaustif. Un `null` n\'est pas une variante métier ; sans `case null`, un switch de ce type peut le refuser à l\'exécution. Les records sont finaux et leurs composants ne sont pas réassignables, mais leurs objets internes peuvent muter.\n\nCe modèle convient aux valeurs transportées ou à un résultat de calcul. Il ne rend pas une entité à cycle de vie mutable automatiquement mieux modélisée. Un constructeur compact permet de vérifier les invariants et de copier une collection, par exemple `items = List.copyOf(items)`. Conservez un état explicite plutôt que des champs optionnels incompatibles.\n\n[Référence](https://dev.java/learn/)',
          example:
            'Une réponse de paiement est soit Approved soit Declined. Un switch exhaustif couvre les deux variantes ; un record contenant une liste reste superficiellement immuable, même si sa référence de liste est finale.',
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
          id: 'java-27',
          question:
            'Quelle différence entre les virtual threads de Java 21 et un pool de threads de plateforme ?',
          i18n: {
            en: { question: 'How do Java 21 virtual threads differ from a platform-thread pool?' },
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
          question: "Quand utiliser CompletableFuture plutôt qu'un virtual thread ?",
          i18n: {
            en: {
              question: 'When should you use CompletableFuture instead of a virtual thread?',
            },
          },
          answer:
            "CompletableFuture décrit un résultat asynchrone et permet composition et traitement d'erreurs. Un virtual thread peut exécuter des appels bloquants dans un style séquentiel. Choisissez selon les contrats des bibliothèques et la lisibilité ; ni l'un ni l'autre n'annule automatiquement tout travail distant.",
          example:
            'Deux lectures indépendantes peuvent être envoyées dans deux virtual threads puis attendues ; si les deux clients renvoient déjà des CompletionStage, thenCombine évite de changer leur modèle d’exécution.',
          deepDive:
            "## Coordonner plusieurs résultats\n\nChoisissez `CompletableFuture` lorsqu'une bibliothèque renvoie déjà des résultats asynchrones et que les étapes doivent être combinées. `thenCompose` aplatit une étape qui retourne un future ; `thenCombine` combine deux résultats indépendants. Une variante `...Async` sans executor explicite utilise généralement le pool commun. Un enchaînement n'est pas forcément une exécution parallèle.\n\nAvec des clients bloquants, un virtual thread par tâche permet au code d'utiliser les appels directs, des exceptions classiques et des scopes clairs. Pour deux lectures parallèles, prévoyez un budget commun à partir du début de la requête ; un timeout sur la future seule ne garantit pas que l'appel distant cesse. Configurez aussi les délais des clients et l'annulation coopérative.\n\n**Scénario :** une lecture de profil et une lecture de commandes, indépendantes, peuvent être combinées. Si le profil est introuvable, décidez si l'autre tâche doit être annulée et si un résultat partiel est autorisé. Évitez de cacher une erreur réseau sous une valeur vide. Favorisez la stratégie que l'équipe peut observer et tester simplement.\n\n[Référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ExecutorService.html)",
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
      ],
    },
  ],
};
