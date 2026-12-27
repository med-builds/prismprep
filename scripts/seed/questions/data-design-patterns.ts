import type { InterviewCategory } from '@core/models/interview.models';

export const designPatternsCategory: InterviewCategory = {
  "id": "patterns",
  "title": "Design Patterns",
  "color": "background: var(--color-success); color: white",
  "description": "Patterns de création, structure, comportement",
  "sections": [
    {
      "id": "dp-creation",
      "title": "Patterns de Création",
      "questions": [
        {
          "id": "dp-1",
          "question": "Dans quels cas un Singleton est-il utile et quels sont ses risques ?",
          "answer": "Le pattern Singleton limite la création à une instance dans un contexte défini et fournit un accès à cette instance. Il peut convenir à une ressource réellement unique, mais un accès global rend les dépendances implicites et complique tests et concurrence. Je préfère souvent un conteneur d’injection qui gère une instance partagée avec un cycle de vie clair.",
          "example": "Un enum à une constante est unique pour sa classe chargée, pas entre plusieurs processus.",
          "code": "enum ClockRegistry {\n    INSTANCE;\n    java.time.Clock clock() {\n        return java.time.Clock.systemUTC();\n    }\n}\n\n// Dans la méthode appelante :\nvar registry = ClockRegistry.INSTANCE;",
          "language": "java",
          "deepDive": "Un enum à une constante peut implémenter un singleton Java par chargeur de classes, mais il ne rend pas un état mutable thread-safe et ne crée pas une unicité distribuée. Un singleton Spring est par bean et conteneur. L’unicité d’une tâche entre plusieurs instances nécessite une coordination externe, pas le pattern lui-même.\n\nSource : [Documentation de référence](https://docs.oracle.com/javase/specs/jls/se25/html/jls-8.html#jls-8.9)"
        },
        {
          "id": "dp-2",
          "question": "Quand utiliser Factory Method plutôt qu’un constructeur direct ?",
          "answer": "Factory Method sépare le moment de la création du code qui connaît le type concret à construire. Dans sa forme classique, un créateur expose une méthode de fabrication qu’un sous-type peut redéfinir. Cela convient lorsque la création varie indépendamment du traitement commun. Si le type est simple, un constructeur ou une fonction factory explicite évite une hiérarchie inutile.",
          "example": "Le créateur garde le traitement commun et le sous-type choisit le parser.",
          "code": "interface Parser {\n    String parse(String input);\n}\n\nstatic abstract class ImportJob {\n    protected abstract Parser createParser();\n\n    String execute(String input) {\n        return createParser().parse(input);\n    }\n}\n\nstatic class TrimJob extends ImportJob {\n    protected Parser createParser() { return String::trim; }\n}\n\n// Dans la méthode appelante :\nSystem.out.println(new TrimJob().execute(\" hello \"));",
          "language": "java",
          "deepDive": "Un processus de lecture peut s’appuyer sur un Parser créé selon le format supporté. La factory doit retourner le contrat requis et gérer les cas non pris en charge. Une factory statique simple et le pattern Factory Method ne sont pas exactement la même chose ; choisissez le mécanisme adapté plutôt que multiplier les classes.\n\nSource : [Documentation de référence](https://www.informit.com/store/design-patterns-elements-of-reusable-object-oriented-9780201633610)"
        },
        {
          "id": "dp-3",
          "question": "Quel problème résout un Builder ?",
          "answer": "Un Builder construit un objet en plusieurs étapes, ce qui rend plus lisibles les nombreux paramètres optionnels ou les choix combinables. Il peut valider la cohérence au moment de build et produire un objet immuable. Pour un type avec peu de propriétés requises, un constructeur ou un record est généralement plus simple.",
          "example": "Le builder produit la requête ; aucune requête HTTP n’est envoyée.",
          "code": "var request = java.net.http.HttpRequest.newBuilder()\n    .uri(java.net.URI.create(\"https://example.com/items\"))\n    .header(\"Accept\", \"application/json\")\n    .GET()\n    .build();\nif (!request.method().equals(\"GET\")) throw new AssertionError();",
          "language": "java",
          "deepDive": "Le HttpRequest.Builder du JDK permet de définir l’URI, la méthode et les en-têtes avant de produire une requête. Un builder reste mutable ; il ne doit pas être partagé entre threads sans contrat explicite. Le constructeur final doit vérifier les invariants, plutôt que supposer que les méthodes du builder seront appelées dans un ordre particulier.\n\nSource : [Documentation de référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.net.http/java/net/http/HttpRequest.Builder.html)"
        }
      ]
    },
    {
      "id": "dp-structure",
      "title": "Patterns Structurels",
      "questions": [
        {
          "id": "dp-4",
          "question": "Comment un Adapter permet-il d’intégrer une bibliothèque externe ?",
          "answer": "Un Adapter traduit le contrat d’un composant existant vers l’interface attendue par l’application. Le domaine n’a pas à connaître les types et conventions de la bibliothèque. Je l’utilise notamment pour isoler un fournisseur et convertir explicitement données et erreurs. Il ne doit pas masquer des différences de sémantique importantes.",
          "example": "L’adapter convertit la représentation externe vers le contrat métier ; une précision non représentable est rejetée.",
          "code": "interface PriceSource {\n    int cents();\n}\n\nrecord ExternalPrice(java.math.BigDecimal euros) {}\n\nrecord PriceAdapter(ExternalPrice external) implements PriceSource {\n    public int cents() {\n        return external.euros().movePointRight(2).intValueExact();\n    }\n}\n\n// Dans la méthode appelante :\nvar adapter = new PriceAdapter(new ExternalPrice(new java.math.BigDecimal(\"12.34\")));\nSystem.out.println(adapter.cents()); // 1234",
          "language": "java",
          "deepDive": "Un fournisseur peut retourner un montant en décimales et une erreur spécifique ; l’adapter le transforme vers le modèle et les règles d’arrondi convenus. Les conversions doivent être vérifiées par tests. Si les deux composants ont déjà le même contrat, un adapter supplémentaire peut n’ajouter que de la complexité.\n\nSource : [Documentation de référence](https://learn.microsoft.com/en-us/azure/architecture/patterns/anti-corruption-layer)"
        },
        {
          "id": "dp-5",
          "question": "Quelle différence entre Decorator et modification directe d’une classe ?",
          "answer": "Decorator enveloppe un composant en respectant son interface et ajoute un comportement avant, après ou autour de ses opérations. Plusieurs décorateurs peuvent être combinés. Cela évite de modifier l’implémentation centrale lorsque les comportements se composent réellement, mais l’ordre des décorateurs peut avoir une influence sur le résultat.",
          "example": "BufferedInputStream enveloppe un InputStream tout en conservant son contrat de lecture.",
          "code": "byte[] input = {1, 2, 3};\ntry (var stream = new java.io.BufferedInputStream(\n        new java.io.ByteArrayInputStream(input))) {\n    if (stream.read() != 1 || stream.read() != 2)\n        throw new AssertionError();\n}",
          "language": "java",
          "deepDive": "Les flux Java proposent des wrappers qui ajoutent tampon ou transformations autour d’un flux. Pour instrumenter un client, un décorateur peut mesurer la durée en préservant son contrat. Évitez l’empilement de wrappers si une opération explicite est plus lisible ; ne changez pas silencieusement les garanties d’erreur ou de fermeture.\n\nSource : [Documentation de référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/io/FilterInputStream.html)"
        },
        {
          "id": "dp-6",
          "question": "Comment distinguer Proxy, Decorator et Adapter ?",
          "answer": "Un Proxy présente le même contrat que l’objet cible et contrôle l’accès à celui-ci, par exemple pour une création différée ou un appel distant. Un Decorator ajoute principalement un comportement autour du composant, et un Adapter traduit un contrat différent. Les structures peuvent se ressembler, mais c’est leur intention qui distingue les patterns.",
          "example": "Proxy illustratif en mémoire : le même contrat est exposé, mais l’accès est contrôlé. Un vrai serveur décide des droits, pas un booléen fourni par le client.",
          "code": "interface Report {\n    String read();\n}\n\nrecord AuthorizedReport(Report target, boolean allowed) implements Report {\n    public String read() {\n        if (!allowed) throw new SecurityException(\"Access denied\");\n        return target.read();\n    }\n}\n\n// Dans la méthode appelante :\nReport report = new AuthorizedReport(() -> \"report\", true);\nSystem.out.println(report.read());",
          "language": "java",
          "deepDive": "Un proxy Spring peut intercepter un appel transactionnel, et un proxy distant introduit des erreurs réseau qu’un appel local n’aurait pas. Ne cachez pas ces différences sans définir leur sémantique. Les proxies Java dynamiques basés sur interfaces sont un mécanisme de langage/runtime, pas l’unique manière d’implémenter le pattern.\n\nSource : [Documentation de référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/reflect/Proxy.html)"
        }
      ]
    },
    {
      "id": "dp-comportement",
      "title": "Comportements et persistance",
      "questions": [
        {
          "id": "dp-7",
          "question": "Quand utiliser Strategy plutôt qu’un switch sur un mode de calcul ?",
          "answer": "Strategy représente un algorithme interchangeable derrière un contrat commun. Le composant appelant délègue la décision de calcul à la stratégie choisie. Cela rend les variantes testables indépendamment si elles évoluent réellement. Pour deux cas stables et simples, un switch local peut rester plus clair qu’une série de classes.",
          "example": "Le tri reçoit une stratégie de comparaison indépendante du type ArrayList.",
          "code": "var names = new java.util.ArrayList<>(\n        java.util.List.of(\"Nora\", \"Ali\", \"Ines\"));\nnames.sort(java.util.Comparator.comparingInt(String::length)\n        .thenComparing(java.util.Comparator.naturalOrder()));\nif (!names.equals(java.util.List.of(\"Ali\", \"Ines\", \"Nora\")))\n    throw new AssertionError();",
          "language": "java",
          "deepDive": "Comparator est un exemple pratique : la même opération de tri accepte plusieurs critères. Une stratégie métier peut être choisie explicitement à partir de la configuration ou de la demande validée. Évitez de créer une abstraction pour une variante hypothétique ; introduisez-la quand le coût du branchement ou des changements le justifie.\n\nSource : [Documentation de référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Comparator.html)"
        },
        {
          "id": "dp-8",
          "question": "Comment fonctionne Observer et quels problèmes faut-il anticiper ?",
          "answer": "Observer permet à un sujet de notifier des abonnés lorsqu’un changement pertinent se produit. Il réduit le couplage direct entre l’émetteur et les réactions, mais il faut définir la durée de vie des abonnements et la politique d’exécution. Des notifications synchrones peuvent bloquer l’émetteur ; des notifications asynchrones introduisent ordre, livraison et erreurs à gérer.",
          "example": "Après désabonnement, le second événement ne déclenche plus le listener.",
          "code": "var changes = new java.beans.PropertyChangeSupport(new Object());\nvar seen = new java.util.ArrayList<String>();\njava.beans.PropertyChangeListener listener =\n    event -> seen.add((String) event.getNewValue());\nchanges.addPropertyChangeListener(listener);\nchanges.firePropertyChange(\"status\", \"pending\", \"done\");\nchanges.removePropertyChangeListener(listener);\nchanges.firePropertyChange(\"status\", \"done\", \"archived\");\nif (!seen.equals(java.util.List.of(\"done\"))) throw new AssertionError();",
          "language": "java",
          "deepDive": "Un composant d’interface peut écouter les changements d’état et se désabonner lors de sa destruction. Ne confondez pas Observer en mémoire et messagerie durable distribuée. Un observateur défaillant, un cycle de notifications ou un abonnement oublié peuvent affecter la qualité du système.\n\nSource : [Documentation de référence](https://docs.oracle.com/en/java/javase/25/docs/api/java.desktop/java/beans/PropertyChangeSupport.html)"
        },
        {
          "id": "dp-9",
          "question": "Quel rôle joue un Repository dans une architecture métier ?",
          "answer": "Un Repository fournit un accès aux objets persistés via un contrat exprimé dans les termes du domaine. Il sépare l’usage des données des détails de leur stockage et peut représenter les collections d’agrégats. Ce n’est pas un pattern comportemental du GoF, mais un pattern de persistance. Je le garde ciblé plutôt que construire un repository générique qui masque toutes les capacités de requête.",
          "example": "Le code dépend du contrat métier ; un double de test permet de vérifier le comportement sans base.",
          "code": "record Order(long id, boolean active) {}\n\ninterface OrderRepository {\n    java.util.Optional<Order> findActive(long id);\n}\n\nstatic boolean hasActiveOrder(OrderRepository repo, long id) {\n    return repo.findActive(id).isPresent();\n}\n\n// Dans la méthode appelante :\nOrderRepository repo = id -> java.util.Optional.of(new Order(id, true));\nSystem.out.println(hasActiveOrder(repo, 1)); // true",
          "language": "java",
          "deepDive": "Un service métier peut demander une commande active via un contrat de repository, sans manipuler une EntityManager. Une projection optimisée pour un tableau de bord peut nécessiter un accès de lecture différent ; elle ne doit pas forcer la reconstruction de chaque agrégat. Spring Data JPA est une implémentation technique possible, étudiée séparément.\n\nSource : [Documentation de référence](https://martinfowler.com/eaaCatalog/repository.html)"
        }
      ]
    }
  ]
};
