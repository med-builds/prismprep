UPDATE questions SET deep_dive = '
# Record en Java (Java 14+)

## Quest-ce que cest ?

Un **record** est un nouveau type de classe en Java (preview en Java 14, final en Java 16) qui permet de creer des classes de donnees immuables de maniere concise. Un record genere automatiquement les methodes `equals`, `hashCode`, `toString` et les getters.

## Syntaxe et exemples

### Declaration simple

```java
// Avant Java 14 - beaucoup de code
public class Point {
    private final int x;
    private final int y;

    public Point(int x, int y) {
        this.x = x;
        this.y = y;
    }

    public int x() { return x; }
    public int y() { return y; }

    // equals, hashCode, toString a ecrire manuellement
}


// Avec record - une seule ligne
public record Point(int x, int y) {}
```


### Utilisation

```java
Point p = new Point(3, 4);
int x = p.x();  // Getter genere automatiquement
int y = p.y();

System.out.println(p);  // Point[x=3, y=4]

// Les records sont immuables
// p.x = 5;  // Erreur de compilation
```


### Records avec validation

```java
public record Range(int debut, int fin) {
    // Constructeur compact avec validation
    public Range {
        if (debut > fin) {
            throw new IllegalArgumentException("Debut > Fin");
        }
    }
}
```

### Records et methodes

```java
public record Cercle(Point centre, double rayon) {
    // Methode supplementaire
    public double surface() {
        return Math.PI * rayon * rayon;
    }

    // Implementation d interface
    @Override
    public String toString() {
        String result = "Cercle{";
        result += "centre=" + centre;
        result += ", rayon=" + rayon;
        result += "}";
        return result;
    }
}
```

### Records et generiques

```java
public record Entry<K, V>(K cle, V valeur) {}

Entry<String, Integer> entry = new Entry<>("age", 30);
String cle = entry.cle();
Integer valeur = entry.valeur();
```

### Records et patterns (Java 16+)

```java
// Pattern matching avec instanceof
public String decrire(Object obj) {
    if (obj instanceof Point(int x, int y)) {
        return "Point(" + x + ", " + y + ")";
    }
    return "Autre";
}

// record dans switch
switch (point) {
    case Point(int x, int y) -> "Point(" + x + ", " + y + ")";
    default -> "Autre";
}
```

## Bonnes pratiques

1. **Utilisez les records pour les DTOs** — classes de transfert de donnees immuables
2. **Utilisez les records pour les cles composites** — `record Cle(Int a, String b)`
3. **Najoutez pas de setters** — les records sont immuables par conception
4. **Validez dans le constructeur compact** — pour la coherence des donnees

## Pieges courants

1. **Modifier un champ de record** — les records sont immuables, utilisez `with` (Java 16+) pour creer une copie modifiee

```java
Point p = new Point(3, 4);
// p.x = 5;  // Erreur
Point p2 = new Point(p.x(), 5);  // Cree une copie
```

2. **Oublier que les records sont immuables** — ne faites pas de getter retournant un mutable
3. **Records vs Lombok** — les records remplacent `@Value` de Lombok pour les cas simples

Source : [Oracle Java Documentation - Records](https://docs.oracle.com/javase/tutorial/records/)' WHERE id = 'java-20';
