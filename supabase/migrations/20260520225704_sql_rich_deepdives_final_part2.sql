-- sql-6 (3843 chars)
UPDATE public.questions SET deep_dive = $content$# CTE (Common Table Expressions) en PostgreSQL

## Qu'est-ce que c'est ?

Une **CTE** (Common Table Expression) est un résultat temporaire nommé, défini avec `WITH ... AS (...)` et utilisable dans toute la requête qui suit. C'est une vue éphémère qui n'existe que le temps de la requête.

L'objectif principal : **décomposer une requête complexe en étapes lisibles** plutôt que d'emboîter des sous-requêtes les unes dans les autres.

## Quel problème résout-elle ?

Les sous-requêtes imbriquées (`WHERE x IN (SELECT ... WHERE y IN (SELECT ...))`) deviennent vite illisibles. Les CTE permettent de :

- **Nommer chaque étape** pour que le code soit auto-documenté
- **Référencer une même sous-requête plusieurs fois** sans la dupliquer
- **Remplacer les sous-requêtes corrélées** par des jointures plus performantes
- **Parcourir des hiérarchies** avec les CTE récursives

## Syntaxe et exemples

### CTE simple

```sql
WITH high_value_customers AS (
    SELECT customer_id, SUM(amount) AS total
    FROM orders
    WHERE order_date >= '2024-01-01'
    GROUP BY customer_id
    HAVING SUM(amount) > 10000
)
SELECT c.name, h.total
FROM customers c
JOIN high_value_customers h ON c.id = h.customer_id
ORDER BY h.total DESC;
```

### Décomposition d'une logique complexe

Au lieu d'une sous-requête imbriquée difficile à lire :

```sql
-- Sous-requêtes imbriquées (illisibles)
SELECT * FROM (
    SELECT * FROM (
        SELECT user_id, SUM(total) AS revenue
        FROM orders WHERE date > '2024-01-01'
        GROUP BY user_id
    ) AS r WHERE revenue > 1000
) AS big WHERE user_id IN (
    SELECT id FROM users WHERE actif = true
);
```

Utilisez des CTE pour un code explicite :

```sql
WITH filtered_orders AS (
    SELECT user_id, SUM(total) AS revenue
    FROM orders WHERE date > '2024-01-01'
    GROUP BY user_id
    HAVING SUM(total) > 1000
),
active_clients AS (
    SELECT id FROM users WHERE actif = true
)
SELECT u.name, fo.revenue
FROM active_clients ac
JOIN users u ON ac.id = u.id
JOIN filtered_orders fo ON u.id = fo.user_id
ORDER BY fo.revenue DESC;
```

### CTE récursives — WITH RECURSIVE

Pour parcourir un organigramme ou une arborescence :

```sql
WITH RECURSIVE org_chart AS (
    -- Point de départ : employés sans manager
    SELECT id, name, manager_id, 1 AS level, ARRAY[name] AS path
    FROM employees WHERE manager_id IS NULL
    UNION ALL
    -- Récursion : employés sous chaque manager
    SELECT e.id, e.name, e.manager_id, oc.level + 1, oc.path || e.name
    FROM employees e
    JOIN org_chart oc ON e.manager_id = oc.id
)
SELECT level, name, path FROM org_chart ORDER BY path;
```

## Options de matérialisation

PostgreSQL propose deux options pour contrôler comment la CTE est traitée :

| Option | Comportement |
|--------|--------------|
| `MATERIALIZED` | Calculée une seule fois (défaut) |
| `NOT MATERIALIZED` | Intégrée à la requête externe (peut être plus rapide) |

```sql
-- Force le calcul séparé
WITH big_cte AS MATERIALIZED (
    SELECT * FROM huge_table
) SELECT * FROM big_cte;

-- Intègre à la requête principale
WITH small_cte AS NOT MATERIALIZED (
    SELECT id, name FROM small_table
) SELECT * FROM small_cte s1 JOIN small_cte s2 ON s1.id = s2.parent_id;
```

## Bonnes pratiques

1. **Nommer clairement chaque CTE** pour que le code soit auto-documenté.
2. **Décomposer les requêtes complexes** en étapes successives logiques.
3. **Tester chaque CTE individuellement** avant de les combiner.
4. **Utiliser des CTE pour les sous-requêtes corrélées** — souvent plus performantes.

## Pièges courants

1. **Oublier que la CTE est matérialisée** — peut mener à un scan complet répété si elle est utilisée plusieurs fois.
2. **Les CTE ne sont pas des vues** — elles n'acceptent pas de paramètres et n'existent que pour une requête.
3. **Les CTE récursives sans condition d'arrêt** bouclent à l'infini — toujours vérifier la condition de récursion.

Source : [PostgreSQL docs — WITH Queries](https://www.postgresql.org/docs/current/queries-with.html)$content$ WHERE id = 'sql-6';

-- sql-7 (3271 chars)
UPDATE public.questions SET deep_dive = $content$# UNION vs UNION ALL en PostgreSQL

## Qu'est-ce que c'est ?

`UNION` et `UNION ALL` sont des **opérateurs ensemblistes** qui combinent les résultats de deux requêtes ou plus en une seule table logique.

La différence fondamentale :

- **`UNION`** : élimine les doublons → résultat dédupliqué
- **`UNION ALL`** : conserve tous les résultats → résultat complet, y compris les doublons

## Quel problème résout-elle ?

Quand vous avez des données similaires dans plusieurs tables (ex: clients et fournisseurs) ou des enregistrements séparés (ex: commandes actives et archivées), vous devez souvent les **consolider** pour analyse ou rapport.

`UNION ALL` répond au besoin le plus courant : réunifier des données sans perdre de lignes.
`UNION` répond au besoin de déduplication quand les doublons n'ont pas de sens (ex: liste de villes uniques).

## Pourquoi la performance diffère-t-elle ?

`UNION` doit :
1. Collecter tous les résultats
2. **Trier** l'ensemble complet pour détecter les doublons
3. Supprimer les doublons

`UNION ALL` n'a qu'à concaténer les résultats — aucun tri nécessaire.

Pour 100 000 lignes, `UNION ALL` peut être **10x plus rapide** que `UNION`.

## Cas d'usage concrets

### Consolider des sources différentes

```sql
-- Tous les noms de contacts (clients + fournisseurs)
SELECT name, email, 'Client' AS type FROM clients
UNION ALL
SELECT name, email, 'Fournisseur' AS type FROM suppliers;
```

### Éviter les doublons logiques

```sql
-- Liste des villes où nous avons soit des clients, soit des ventes
SELECT city FROM clients
UNION
SELECT city FROM orders WHERE city IS NOT NULL;
```

### Garder les doublons significatifs

```sql
-- Chaque transaction doit apparaître, même si deux transactions ont le même montant
SELECT transaction_id, amount FROM current_account
UNION ALL
SELECT transaction_id, amount FROM savings_account;
```

## Pièges courants

1. **`UNION` quand `UNION ALL` suffit** — la déduction de doublons est coûteuse pour rien.
2. **Les `NULL` sont considérés comme égaux** — deux `NULL` ne comptent que comme un seul résultat.
3. **Les types doivent être compatibles** — PostgreSQL tentera une conversion, mais le résultat peut être inattendu.
4. **L'ordre des colonnes vient de la première requête** — nommez explicitement pour la clarté.

```sql
-- Les noms de colonnes viennent de la première requête
SELECT name, email FROM clients
UNION
SELECT company_name, contact_email FROM suppliers;
-- ↑ name et email viennent de la première requête
```

## Opérateurs apparentés

### INTERSECT — intersection

```sql
-- Produits vendus ce mois ET le mois dernier
SELECT product_id FROM sales WHERE EXTRACT(MONTH FROM date) = 5
INTERSECT
SELECT product_id FROM sales WHERE EXTRACT(MONTH FROM date) = 4;
```

### EXCEPT — différence

```sql
-- Clients qui ont commandé mais pas ce mois
SELECT user_id FROM orders
EXCEPT
SELECT user_id FROM orders WHERE EXTRACT(MONTH FROM date) = 5;
```

## Règle pratique

> Utilisez `UNION ALL` par défaut. Ne choisissez `UNION` que si vous avez **absolument besoin** d'éliminer les doublons et que vous comprenez le coût du tri.

Source : [PostgreSQL docs — Set Operations](https://www.postgresql.org/docs/current/queries-union.html)$content$ WHERE id = 'sql-7';

-- sql-8 (502 chars)
UPDATE public.questions SET deep_dive = $content$# Procédures stockées et Triggers en PostgreSQL

## Qu'est-ce que c'est ?

Une **procédure stockée** est une fonction stockée directement dans la base de données, qui peut accepter des paramètres, exécuter plusieurs opérations et retourner des résultats. Elle permet d'écrire de la logique métier qui s'exécute **côté serveur** plutôt que dans l'application.

Un **trigger** est une fonction qui s'exécute **automatiquement** lors d'événements spécifiques (`INSERT`, `UPDATE`, `DELETE`) sur une table. Il permet de maintenir l'intégrité des données, créer des audits, ou déclencher d'autres actions en réponse à des modifications.

## Procédure stockée

```sql
CREATE PROCEDURE insert_data(a integer, b integer)
LANGUAGE SQL
AS $$
INSERT INTO tbl VALUES (a);
INSERT INTO tbl VALUES (b);
$$;

CALL insert_data(1, 2);
```

## Trigger simple

```sql
CREATE OR REPLACE FUNCTION log_changes()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO audit_log(table_name, action, old_data, new_data)
    VALUES (TG_TABLE_NAME, TG_OP, OLD, NEW);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_audit
AFTER INSERT OR UPDATE OR DELETE ON users
FOR EACH ROW EXECUTE FUNCTION log_changes();
```

## Tables de transition

| Opération | OLD | NEW |
|-----------|-----|-----|
| INSERT | NULL | ligne insérée |
| DELETE | ligne supprimée | NULL |
| UPDATE | avant modification | après modification |

## Bonnes pratiques

1. **Préférez la logique métier dans l'application** — plus facile à tester et versionner.
2. **Utilisez les triggers pour l'audit** uniquement — pas pour la logique métier complexe.
3. **Gardez les triggers simples** — des triggers complexes sont difficiles à débugger.

## Pièges courants

1. **Triggers récursifs** — un trigger qui modifie la même table peut se déclencher lui-même.
2. **AFTER triggers sur de grosses tables** — impact performance sur chaque modification.
3. **Ignorer les transactions implicites** — si un trigger échoue, toute la transaction échoue.

Source : [PostgreSQL docs — CREATE PROCEDURE](https://www.postgresql.org/docs/current/sql-createprocedure.html)$content$ WHERE id = 'sql-8';
