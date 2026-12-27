import type { InterviewCategory } from '@core/models/interview.models';

export const oopCategory: InterviewCategory = {
  "id": "oop",
  "title": "POO",
  "color": "background: #7C3AED; color: white",
  "description": "Programmation Orientée Objet",
  "sections": [
    {
      "id": "oop-base",
      "title": "Principes et contrats objets",
      "questions": [
        {
          "id": "oop-1",
          "question": "Comment les quatre principes de la POO aident-ils à concevoir du code évolutif ?",
          "answer": "L’encapsulation protège les invariants d’un objet, l’abstraction expose ce dont le client a besoin, le polymorphisme permet de traiter des implémentations selon un contrat commun et l’héritage exprime une relation de sous-type. Ce sont des outils, pas des objectifs de complexité. Je les utilise lorsque la modélisation ou l’évolution du comportement le justifie.",
          "deepDive": "Pour un système de paiement, une interface peut définir le contrat, plusieurs services le réaliser et chaque objet protéger ses données sensibles. Une hiérarchie de classes n’est pas nécessaire si la composition suffit. Les autres questions de cette section approfondissent les décisions concrètes ; ici on explique le rôle de chaque principe.\n\nSource : [Documentation de référence](https://docs.oracle.com/javase/tutorial/java/concepts/)"
        },
        {
          "id": "oop-2",
          "question": "Quelle différence entre cacher des champs et protéger un invariant ?",
          "answer": "L’encapsulation limite les manipulations possibles d’un objet. Mettre un champ private puis exposer un setter sans contrôle ne protège pas forcément sa validité. J’expose des opérations qui expriment le contrat métier et empêchent les états invalides. Les détails internes peuvent alors évoluer sans forcer les clients à modifier leur code.",
          "example": "Le stock reste à 1 après une tentative de retrait de 2.",
          "code": "static class Stock {\n    private int quantity = 2;\n\n    void remove(int units) {\n        if (units < 1 || units > quantity) {\n            throw new IllegalArgumentException();\n        }\n        quantity -= units;\n    }\n\n    int quantity() { return quantity; }\n}\n\n// Dans la méthode appelante :\nStock stock = new Stock();\nstock.remove(1); // quantité : 1",
          "language": "java",
          "deepDive": "Un stock ne devrait pas accepter une quantité négative via un setter. Une opération remove vérifie la quantité et garantit que l’état reste valide. Les collections mutables retournées directement peuvent exposer des détails internes ; une copie ou une vue appropriée réduit ce risque selon le contrat.\n\nSource : [Documentation de référence](https://docs.oracle.com/javase/specs/jls/se25/html/jls-6.html#jls-6.6)"
        },
        {
          "id": "oop-3",
          "question": "Quand l’héritage entre deux classes est-il justifié ?",
          "answer": "L’héritage convient lorsqu’un sous-type respecte effectivement le contrat du type parent et qu’une partie du comportement ou de la structure doit être partagée. Il ne sert pas seulement à éviter de recopier quelques lignes. Un sous-type doit pouvoir être utilisé à la place du parent sans casser ses attentes. Sinon, une composition ou une interface séparée est souvent préférable.",
          "example": "Le carré respecte le contrat Shape : la surface d’un carré de côté 3 vaut 9.",
          "code": "abstract static class Shape {\n    abstract double area();\n}\n\nstatic final class Square extends Shape {\n    private final double side;\n    Square(double side) { this.side = side; }\n    @Override double area() { return side * side; }\n}\n\n// Dans la méthode appelante :\nShape shape = new Square(3);\nSystem.out.println(shape.area()); // 9.0",
          "language": "java",
          "deepDive": "Une sous-classe qui renforce des préconditions ou invalide des garanties de la classe parente peut violer la substitution. Une méthode virtuelle peut être redéfinie ; le parent doit éviter les appels à des méthodes redéfinissables pendant la construction lorsque l’objet enfant n’est pas encore initialisé.\n\nSource : [Documentation de référence](https://docs.oracle.com/javase/specs/jls/se25/html/jls-8.html)"
        },
        {
          "id": "oop-4",
          "question": "Comment le polymorphisme évite-t-il un branchement sur les types ?",
          "answer": "Le polymorphisme permet d’appeler une opération via un type commun en laissant l’implémentation correspondante répondre. Par exemple, une interface PriceRule permet de calculer un prix sans que l’appelant connaisse les classes concrètes. On peut ajouter une implémentation sans modifier le traitement qui dépend du contrat. La surcharge de méthodes est un autre mécanisme, choisi à la compilation.",
          "example": "Le calcul utilise uniquement le contrat PriceRule ; il n’a pas besoin de tester les types.",
          "code": "interface PriceRule {\n    int apply(int cents);\n}\n\nstatic int quote(int cents, PriceRule rule) {\n    return rule.apply(cents);\n}\n\n// Dans la méthode appelante :\nSystem.out.println(quote(1000, cents -> cents / 2)); // 500",
          "language": "java",
          "deepDive": "Une liste de règles peut être parcourue en appelant rule.apply(...) pour chacune. Si les variantes forment un ensemble fermé, un switch exhaustif sur une hiérarchie sealed peut être plus lisible qu’une abstraction distribuée. Le choix dépend de la stabilité des variantes et des opérations à faire évoluer.\n\nSource : [Documentation de référence](https://docs.oracle.com/javase/specs/jls/se25/html/jls-15.html#jls-15.12.4.4)"
        },
        {
          "id": "oop-5",
          "question": "Quand choisir une interface plutôt qu’une classe abstraite en Java ?",
          "answer": "Une interface définit un contrat qu’une classe peut implémenter avec plusieurs autres interfaces. Une classe abstraite peut partager des champs d’instance, un constructeur et du comportement commun ; Java ne permet d’étendre qu’une classe. Les interfaces peuvent aussi déclarer des méthodes default, static ou privées, mais ne portent pas d’état d’instance comparable à celui d’une classe.",
          "deepDive": "Une interface convient pour des implémentations indépendantes qui partagent une capacité. Une classe abstraite peut être utile lorsqu’un cycle de vie ou des invariants communs doivent être contrôlés. Évitez de partager une classe de base uniquement pour mutualiser des utilitaires sans véritable relation de sous-type.\n\nSource : [Documentation de référence](https://docs.oracle.com/javase/specs/jls/se25/html/jls-9.html)"
        }
      ]
    },
    {
      "id": "oop-relations",
      "title": "Relations, choix et liaison",
      "questions": [
        {
          "id": "oop-6",
          "question": "Quelle différence entre surcharge et redéfinition d’une méthode Java ?",
          "answer": "La surcharge fournit plusieurs méthodes de même nom mais aux signatures différentes ; le compilateur sélectionne une méthode selon les types disponibles à la compilation. La redéfinition remplace le comportement d’une méthode d’instance héritée compatible ; l’exécution choisit l’implémentation du type réel de l’objet. Un changement de type de retour seul ne suffit pas pour surcharger.",
          "example": "format(42) appelle la redéfinition ; format(\"42\") est une autre signature.",
          "code": "static class Formatter {\n    String format(int n) { return \"number\"; }\n    String format(String s) { return \"text\"; }\n}\n\nstatic class CustomFormatter extends Formatter {\n    @Override String format(int n) { return \"custom\"; }\n}\n\n// Dans la méthode appelante :\nFormatter f = new CustomFormatter();\nSystem.out.println(f.format(42)); // custom",
          "language": "java",
          "deepDive": "Une classe qui déclare format(int) et format(String) surcharge format. Un sous-type qui redéfinit format(int) déclenche la liaison dynamique lorsque cette signature est appelée. Les méthodes static sont masquées plutôt que redéfinies de manière polymorphique. @Override aide à détecter une signature incorrecte.\n\nSource : [Documentation de référence](https://docs.oracle.com/javase/specs/jls/se25/html/jls-8.html#jls-8.4.8)"
        },
        {
          "id": "oop-7",
          "question": "Comment distinguer association, agrégation et composition en modélisation ?",
          "answer": "Une association exprime une relation entre objets. L’agrégation est une forme d’association tout-partie avec un lien de possession faible ; la composition représente une possession forte, où une partie appartient à un composite à un instant donné. Ces notions expriment le modèle et la durée de vie métier : une simple référence Java ne garantit pas ces règles.",
          "deepDive": "Une commande contient des lignes dont l’existence dépend normalement de la commande ; un client peut exister indépendamment de commandes. Le cycle de vie réel, la multiplicité et les règles de suppression doivent venir du domaine. N’activez pas automatiquement une cascade en base simplement parce que deux objets sont associés.\n\nSource : [Documentation de référence](https://www.omg.org/spec/UML/2.5.1/)"
        },
        {
          "id": "oop-8",
          "question": "Pourquoi préférer parfois la composition à l’héritage ?",
          "answer": "La composition construit un comportement à partir de collaborateurs séparés. Elle permet de changer une stratégie sans étendre la classe et sans dépendre des détails protégés d’un parent. L’héritage reste utile pour un véritable sous-type ou une structure commune stable. Je choisis la composition quand les axes de variation sont indépendants ou que les collaborateurs ont leur propre cycle de vie.",
          "example": "Le canal est un collaborateur remplaçable, non une sous-classe de Notifier.",
          "code": "interface Transport {\n    String send(String message);\n}\n\nrecord Notifier(Transport transport) {\n    String notifyUser(String message) {\n        return transport.send(message);\n    }\n}\n\n// Dans la méthode appelante :\nvar notifier = new Notifier(s -> \"mail: \" + s);\nSystem.out.println(notifier.notifyUser(\"OK\"));",
          "language": "java",
          "deepDive": "Une notification peut recevoir un transport Email ou SMS plutôt que créer une hiérarchie combinant le canal, le format et les retries. Cela facilite les tests et évite une multiplication de sous-classes. La composition ne signifie pas créer une interface pour chaque méthode : la séparation doit avoir une utilité réelle.\n\nSource : [Documentation de référence](https://docs.oracle.com/javase/tutorial/java/IandI/subclasses.html)"
        },
        {
          "id": "oop-9",
          "question": "Pourquoi Java autorise-t-il plusieurs interfaces mais une seule super-classe ?",
          "answer": "Java impose l’héritage d’une seule classe pour un type, mais permet l’implémentation de plusieurs interfaces. Les interfaces définissent des contrats et peuvent fournir des méthodes default, avec des règles explicites de résolution des conflits. Cela permet à une classe de réaliser plusieurs capacités sans hériter de plusieurs ensembles d’état et de constructeurs de classes.",
          "example": "La classe résout explicitement le conflit entre les deux implémentations default.",
          "code": "interface A {\n    default String label() { return \"A\"; }\n}\n\ninterface B {\n    default String label() { return \"B\"; }\n}\n\nstatic class Both implements A, B {\n    @Override public String label() { return A.super.label(); }\n}\n\n// Dans la méthode appelante :\nSystem.out.println(new Both().label()); // A",
          "language": "java",
          "deepDive": "Si deux interfaces non apparentées fournissent la même méthode default, la classe doit généralement la redéfinir pour résoudre l’ambiguïté. Une méthode héritée de la classe a priorité selon les règles du langage. L’objectif n’est pas de simuler systématiquement l’héritage multiple : la délégation peut exprimer des comportements indépendants.\n\nSource : [Documentation de référence](https://docs.oracle.com/javase/specs/jls/se25/html/jls-9.html#jls-9.4.1)"
        },
        {
          "id": "oop-10",
          "question": "Comment reconnaître un couplage excessif et une faible cohésion ?",
          "answer": "Une unité est cohésive lorsque ses éléments contribuent à une responsabilité claire. Un couplage est excessif lorsque modifier un module oblige à connaître ou modifier plusieurs détails sans rapport avec son contrat. Je cherche des frontières qui limitent les changements et expriment les dépendances nécessaires. Le nombre d’interfaces ou de fichiers ne prouve pas la qualité du découpage.",
          "deepDive": "Un service qui calcule un prix, envoie un email et configure le réseau mélange plusieurs responsabilités. Une séparation doit faciliter les changements, les tests ou le cycle de vie, sans introduire des appels inutiles entre composants. Observez les raisons de modification, les dépendances cycliques et la lisibilité des opérations.\n\nSource : [Documentation de référence](https://learn.microsoft.com/en-us/azure/architecture/guide/design-principles/)"
        },
        {
          "id": "oop-11",
          "question": "Comment la liaison dynamique sélectionne-t-elle une méthode à l’exécution ?",
          "answer": "Pour un appel de méthode d’instance virtuelle, Java détermine d’abord la signature lors de la compilation, puis sélectionne l’implémentation redéfinie selon le type réel de l’objet à l’exécution. Le type déclaré limite les méthodes que le code peut appeler ; il ne force pas l’implémentation du parent pour une méthode redéfinie. Les méthodes static ne suivent pas cette règle.",
          "example": "La référence est de type Animal ; la méthode sur Dog est appelée à l’exécution.",
          "code": "static class Animal {\n    String speak() { return \"...\"; }\n}\n\nstatic class Dog extends Animal {\n    @Override String speak() { return \"woof\"; }\n}\n\n// Dans la méthode appelante :\nAnimal animal = new Dog();\nSystem.out.println(animal.speak()); // woof",
          "language": "java",
          "deepDive": "Si Animal a = new Dog(), un appel à a.speak() peut invoquer Dog.speak(). En revanche, la résolution d’une surcharge speak(Animal) ou speak(Dog) utilise les types statiques des arguments. Cette distinction permet de prédire un résultat concret sans mélanger polymorphisme et surcharge.\n\nSource : [Documentation de référence](https://docs.oracle.com/javase/specs/jls/se25/html/jls-15.html#jls-15.12)"
        }
      ]
    }
  ]
};
