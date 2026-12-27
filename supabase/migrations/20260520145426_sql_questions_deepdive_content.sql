UPDATE public.questions SET deep_dive = $content$# Les JOINs en PostgreSQL

PostgreSQL supporte :

```sql
T1 { [INNER] | { LEFT | RIGHT | FULL } [OUTER] } JOIN T2 ON boolean_expression
T1 { [INNER] | { LEFT | RIGHT | FULL } [OUTER] } JOIN T2 USING ( join_column_list )
T1 NATURAL { [INNER] | { LEFT | RIGHT | FULL } [OUTER] } JOIN T2
T1 CROSS JOIN T2
```

`INNER` et `OUTER` sont optionnels.

## CROSS JOIN — Produit cartésien

```sql
SELECT * FROM t1 CROSS JOIN t2;
-- Équivalent : FROM t1, t2 / FROM t1 INNER JOIN t2 ON TRUE
```

## INNER / LEFT / RIGHT / FULL OUTER JOIN

```sql
SELECT * FROM t1 INNER JOIN t2 ON t1.num = t2.num;
SELECT * FROM t1 LEFT OUTER JOIN t2 ON t1.num = t2.num;
SELECT * FROM t1 RIGHT OUTER JOIN t2 ON t1.num = t2.num;
SELECT * FROM t1 FULL OUTER JOIN t2 ON t1.num = t2.num;
```

## USING — Colonne partagée

```sql
SELECT * FROM t1 JOIN t2 USING (num);
-- Équivaut à : ON t1.num = t2.num (une seule colonne dans le résultat)
```

## NATURAL JOIN — À éviter

```sql
SELECT * FROM t1 NATURAL JOIN t2;
```
Risque : une nouvelle colonne avec le même nom change le comportement.

## ON vs WHERE — Ordre d'exécution

```sql
-- ON avant : garde toutes les lignes de t1
SELECT * FROM t1 LEFT JOIN t2 ON t1.id = t2.id AND t2.valeur > 5

-- WHERE après : convertit en inner join
SELECT * FROM t1 LEFT JOIN t2 ON t1.id = t2.id WHERE t2.valeur > 5
```

Source : [PostgreSQL docs — Table Expressions](https://www.postgresql.org/docs/current/queries-table-expressions.html)$content$ WHERE id = 'sql-1';

UPDATE public.questions SET deep_dive = $content$# Sous-requêtes vs JOINs en PostgreSQL

## Sous-requêtes non corrélées vs corrélées

**Non corrélée** : inner query s'exécute une fois.
**Corrélée** : inner query référence outer query et s'exécute pour chaque ligne.

```sql
-- Corrélée (coûteuse)
SELECT o1.* FROM orders o1
WHERE total = (SELECT MAX(total) FROM orders o2 WHERE o2.user_id = o1.user_id);
```

## EXISTS vs IN

| Scénario | Recommandation |
|----------|---------------|
| Petit ensemble | `IN` |
| Grand ensemble, NULLs | `EXISTS` |
| Test d'existence | `EXISTS` |

```sql
-- EXISTS : s'arrête au premier match
SELECT * FROM orders WHERE EXISTS (SELECT 1 FROM customers WHERE id = orders.customer_id);

-- IN : évalue toute la sous-requête
SELECT * FROM products WHERE category_id IN (1, 2, 3);
```

## Quand utiliser JOIN vs sous-requête

**JOIN** : colonnes de plusieurs tables, agrégations.
**Sous-requête** : filtrage basé sur des conditions agrégées.

## LATERAL

`LATERAL` permet à une sous-requête de référencer des tables précédentes :

```sql
SELECT c.name, p.name, p.price
FROM categories c,
LATERAL (
    SELECT name, price FROM products
    WHERE category_id = c.id
    ORDER BY price DESC LIMIT 3
) p;
```

Source : [PostgreSQL docs — Queries](https://www.postgresql.org/docs/current/queries.html)$content$ WHERE id = 'sql-2';

UPDATE public.questions SET deep_dive = $content$# GROUP BY et HAVING en PostgreSQL

## Ordre d'exécution

```
FROM → WHERE → GROUP BY → HAVING → SELECT
```

## GROUP BY

```sql
SELECT categorie, COUNT(*) AS nb, SUM(stock)
FROM produits GROUP BY categorie;
```

**Règle** : colonne non groupée et non agrégée → ERREUR.

## Extension PostgreSQL — Dépendance fonctionnelle

Si la clé primaire est dans `GROUP BY`, les colonnes fonctionnellement dépendantes sont permises sans agrégation.

Source : [PostgreSQL docs — GROUP BY](https://www.postgresql.org/docs/current/queries-group-by.html)$content$ WHERE id = 'sql-3';

UPDATE public.questions SET deep_dive = $content$# Window Functions en PostgreSQL

Calculent sur un ensemble de lignes liées à la ligne courante, sans grouper.

## Syntaxe

```sql
function_name() OVER (
    [PARTITION BY column(s)]
    [ORDER BY column(s)]
    [ROWS | RANGE BETWEEN frame_start AND frame_end]
)
```

## Fonctions de classement

```sql
ROW_NUMBER() OVER (ORDER BY col)   -- 1, 2, 3
RANK() OVER (ORDER BY col)        -- 1, 2, 2, 4
DENSE_RANK() OVER (ORDER BY col) -- 1, 2, 2, 3
PERCENT_RANK() OVER (ORDER BY col) -- 0 à 1
NTILE(n) OVER (ORDER BY col)      -- buckets égaux
```

## Fonctions de navigation

```sql
LAG(value, offset, default)   -- Ligne précédente
LEAD(value, offset, default) -- Ligne suivante
FIRST_VALUE(col)            -- Première valeur du frame
LAST_VALUE(col)             -- Dernière valeur du frame
NTH_VALUE(col, n)          -- N-ième valeur
```

## Window frames

```sql
ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW   -- Total cumulé
ROWS BETWEEN 2 PRECEDING AND CURRENT ROW          -- Moyenne glissante 3 lignes
ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING         -- Centré
```

Source : [PostgreSQL docs — Window Functions](https://www.postgresql.org/docs/current/functions-window.html)$content$ WHERE id = 'sql-4';

UPDATE public.questions SET deep_dive = $content$# Window Functions en PostgreSQL

Calculent sur un ensemble de lignes liées à la ligne courante, sans grouper.

## Syntaxe

```sql
function_name() OVER (
    [PARTITION BY column(s)]
    [ORDER BY column(s)]
    [ROWS | RANGE BETWEEN frame_start AND frame_end]
)
```

## Fonctions de classement

```sql
ROW_NUMBER() OVER (ORDER BY col)   -- 1, 2, 3
RANK() OVER (ORDER BY col)        -- 1, 2, 2, 4
DENSE_RANK() OVER (ORDER BY col) -- 1, 2, 2, 3
PERCENT_RANK() OVER (ORDER BY col) -- 0 à 1
NTILE(n) OVER (ORDER BY col)      -- buckets égaux
```

## Fonctions de navigation

```sql
LAG(value, offset, default)   -- Ligne précédente
LEAD(value, offset, default) -- Ligne suivante
FIRST_VALUE(col)            -- Première valeur du frame
LAST_VALUE(col)             -- Dernière valeur du frame
NTH_VALUE(col, n)          -- N-ième valeur
```

## Window frames

```sql
ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW   -- Total cumulé
ROWS BETWEEN 2 PRECEDING AND CURRENT ROW          -- Moyenne glissante 3 lignes
ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING         -- Centré
```

Source : [PostgreSQL docs — Window Functions](https://www.postgresql.org/docs/current/functions-window.html)$content$ WHERE id = 'sql-5';

UPDATE public.questions SET deep_dive = $content$# CTE (Common Table Expressions) en PostgreSQL

## Qu'est-ce que c'est ?

Une **CTE** (Common Table Expression) est un résultat temporaire nommé, défini avec `WITH ... AS (...)\` et utilisable dans toute la requête qui suit. C'est une vue éphémère qui n'existe que le temps de la requête.

L'objectif principal : **décomposer une requête complexe en étapes lisibles** plutôt que d'emboîter des sous-requêtes les unes dans les autres.

## Quel problème résout-elle ?

Les sous-requêtes imbriquées (`WHERE x IN (SELECT ... WHERE y IN (SELECT ...))\`) deviennent vite illisibles. Les CTE permettent de :

- **Nommer chaque étape** pour que le code soit auto-documenté
- **Référencer une même sous-requête plusieurs fois** sans la dupliquer
- **Remplacer les sous-requêtes corrélées** par des jointures plus performantes
- **Parcourir des hiérarchies** avec les CTE récursives

## Cas d'usage concrets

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

### Réutilisation multiple

Une CTE n'est calculée qu'une fois même si elle est référencée plusieurs fois :

```sql
WITH monthly_sales AS (
    SELECT
        DATE_TRUNC('month', order_date) AS month,
        SUM(total) AS revenue
    FROM orders GROUP BY 1
)
SELECT
    m.month,
    m.revenue,
    m.revenue - AVG(m.revenue) OVER () AS vs_avg,
    m.revenue / SUM(m.revenue) OVER () * 100 AS pct_total
FROM monthly_sales m
ORDER BY m.month;
```

### Parcours d'une hiérarchie (CTE récursive)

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

## Pièges courants

1. **Oublier que la CTE est matérialisée** peut mener à un scan complet répété si elle est utilisée plusieurs fois
2. **Les CTE ne sont pas des vues** — elles n'acceptent pas de paramètres et n'existent que pour une requête
3. **Les CTE récursives sans condition d'arrêt** bouclent à l'infini — toujours vérifier la condition de récursion

Source : [PostgreSQL docs — WITH Queries](https://www.postgresql.org/docs/current/queries-with.html)$content$ WHERE id = 'sql-6';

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

1. **`UNION` quand `UNION ALL` suffit** — la déduction de doublons est coûteuse pour rien
2. **Les `NULL` sont considérés comme égaux** — deux `NULL` ne comptent que comme un seul résultat
3. **Les types doivent être compatibles** — PostgreSQL tentera une conversion, mais le résultat peut être inattendu
4. **L'ordre des colonnes vient de la première requête** — nommez explicitement pour la clarté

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

UPDATE public.questions SET deep_dive = $content$# Procédures stockées et Triggers en PostgreSQL

## Qu'est-ce que c'est ?

### Procédure stockée

Une **procédure stockée** est une fonction stockée directement dans la base de données, qui peut accepter des paramètres, exécuter plusieurs opérations et retourner des résultats. Elle permet d'écrire de la logique métier qui s'exécute **côté serveur** plutôt que dans l'application.

### Trigger

Un **trigger** est une fonction qui s'exécute **automatiquement** lors d'événements spécifiques (`INSERT`, `UPDATE`, `DELETE`) sur une table. Il permet de maintenir l'intégrité des données, créer des audits, ou déclencher d'autres actions en réponse à des modifications.

## CREATE PROCEDURE

```sql
CREATE PROCEDURE insert_data(a integer, b integer)
LANGUAGE SQL
AS $$
INSERT INTO tbl VALUES (a);
INSERT INTO tbl VALUES (b);
$$;

CALL insert_data(1, 2);
```

## CREATE FUNCTION

```sql
CREATE FUNCTION add_numbers(a integer, b integer)
RETURNS integer
LANGUAGE plpgsql
AS $$
BEGIN RETURN a + b; END;
$$;
```

## CREATE TRIGGER

```sql
CREATE TRIGGER name
{ BEFORE | AFTER | INSTEAD OF }
{ event [ OR ... ] }
ON table_name
[ FOR [ EACH ] { ROW | STATEMENT } ]
[ WHEN ( condition ) ]
EXECUTE FUNCTION function_name ( arguments )
```

## Tables de transition

| | OLD | NEW |
|--|-----|-----|
| INSERT | — | ligne insérée |
| DELETE | ligne supprimée | — |
| UPDATE | avant | après |

## Ordre d'exécution des triggers

1. BEFORE (statement) → 2. BEFORE (row) → 3. Opérations → 4. AFTER (row) → 5. AFTER (statement)

## Audit — Exemple complet

```sql
CREATE TABLE employee_audit (
    audit_id SERIAL PRIMARY KEY,
    employee_id INTEGER, action VARCHAR(10),
    old_salary NUMERIC, new_salary NUMERIC,
    changed_by VARCHAR(50), changed_at TIMESTAMP DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION log_salary_changes()
RETURNS TRIGGER LANGUAGE plpgsql
AS $$
BEGIN
    IF TG_OP = 'UPDATE' AND OLD.salary IS DISTINCT FROM NEW.salary THEN
        INSERT INTO employee_audit VALUES (NEW.employee_id, TG_OP, OLD.salary, NEW.salary, current_user);
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER salary_audit_trigger
AFTER UPDATE ON employees FOR EACH ROW
EXECUTE FUNCTION log_salary_changes();
```

Source : [PostgreSQL docs — CREATE PROCEDURE](https://www.postgresql.org/docs/current/sql-createprocedure.html)$content$ WHERE id = 'sql-8';

UPDATE public.questions SET deep_dive = $content$# CASE WHEN et logique conditionnelle en PostgreSQL

## Qu'est-ce que c'est ?

`CASE WHEN` est le **if/else de SQL**. Il évalue des conditions et retourne une valeur selon le résultat. C'est l'outil fondamental pour toute logique conditionnelle dans une requête.

Deux formes :

- **`CASE colonne WHEN valeur1 THEN ...`** — comparaison simple (comme un `switch`)
- **`CASE WHEN condition1 THEN ... ELSE ... END`** — conditions recherchées (comme un `if/else if/else`)

## Quel problème résout-elle ?

Sans `CASE WHEN`, SQL ne peut faire que du filtrage statique. Avec, vous pouvez :

- Transformer des valeurs (catégoriser, reformater)
- Appliquer des règles métier conditionnelles
- Gérer les `NULL` explicitement
- Créer des colonnes calculées avec plusieurs cas

## Forme simple — WHEN

```sql
SELECT
    name,
    status,
    CASE status
        WHEN 'active' THEN 'Client actif'
        WHEN 'inactive' THEN 'Client inactif'
        WHEN 'pending' THEN 'En attente'
        ELSE 'Autre'
    END AS status_label
FROM users;
```

## Forme recherchée — WHEN avec conditions

```sql
SELECT
    name,
    revenue,
    CASE
        WHEN revenue > 10000 THEN 'Premium'
        WHEN revenue > 5000 THEN 'Standard'
        WHEN revenue > 0 THEN 'Basic'
        ELSE 'Free'
    END AS tier
FROM customers;
```

## NULLIF et COALESCE

### NULLIF — éviter la division par zéro

```sql
SELECT revenue / NULLIF(cnt, 0) FROM sales;
-- NULLIF(0, 0) → NULL, donc pas de division par zéro
```

### COALESCE — première valeur non-NULL

```sql
SELECT COALESCE(nickname, username, email, 'Anonymous') FROM users;
```

## CASE dans GROUP BY

```sql
SELECT
    CASE
        WHEN age < 18 THEN 'Minor'
        WHEN age < 65 THEN 'Adult'
        ELSE 'Senior'
    END AS age_group,
    COUNT(*)
FROM users
GROUP BY 1;
```

## CASE avec ORDER BY

```sql
SELECT * FROM products
ORDER BY CASE WHEN featured THEN 0 ELSE 1 END, name;
```

## CASE WHEN avec agrégats

```sql
SELECT
    SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END) AS completed,
    SUM(CASE WHEN status = 'pending' THEN amount ELSE 0 END) AS pending
FROM orders;
```

## Pièges courants

1. **Oublier le `ELSE`** — sans `ELSE`, la valeur par défaut est `NULL`
2. **Types incompatibles** — toutes les branches doivent retourner le même type
3. **Ordre d'évaluation** — les conditions sont évaluées séquentiellement, la première vraie gagne

Source : [PostgreSQL docs — Conditional Expressions](https://www.postgresql.org/docs/current/functions-conditional.html)$content$ WHERE id = 'sql-9';

UPDATE public.questions SET deep_dive = $content$# Optimisation de requêtes en PostgreSQL

## EXPLAIN et EXPLAIN ANALYZE

```sql
EXPLAIN ANALYZE
SELECT u.nom, COUNT(o.id)
FROM users u JOIN orders o ON u.id = o.user_id
WHERE o.date > '2024-01-01'
GROUP BY u.nom;
```

`EXPLAIN` montre le plan d'exécution sans exécuter.
`EXPLAIN ANALYZE` exécute et montre le temps réel.

## Types de scans

| Type | Description |
|------|-------------|
| Seq Scan | Scan complet de la table |
| Index Scan | Utilisation d'un index |
| Index Only Scan | Index seul, sans lire la table |
| Bitmap Heap Scan | Combine plusieurs index |
| Hash Join | Jointure par hash |
| Nested Loop | Boucle imbriquée |

## Stratégies d'optimisation

1. **Index ciblés** — sur colonnes filtrées (`WHERE`), jointes (`ON`), et triées (`ORDER BY`)
2. **Éviter `SELECT *`** — colonnes nécessaires seulement
3. **Paginer** — utiliser `LIMIT` pour éviter de charger trop de données
4. **Remplacer sous-requêtes corrélées** par `JOIN`
5. **Mesurer avec `EXPLAIN ANALYZE`** avant et après

## Index composites

```sql
CREATE INDEX idx ON orders (statut, date_creation);
```

## Couverture d'index (INCLUDE)

```sql
CREATE INDEX idx ON orders (user_id) INCLUDE (total, statut);
```
Les colonnes dans `INCLUDE` sont accessibles sans lire la table (Index Only Scan).

## Vues matérialisées

```sql
CREATE MATERIALIZED VIEW monthly_sales AS
SELECT DATE_TRUNC('month', date) AS month, SUM(total)
FROM orders GROUP BY 1;

REFRESH MATERIALIZED VIEW monthly_sales;
```
Utile pour les requêtes fréquentes et coûteuses sur des données qui changent peu.

## Analyze

Après un chargement massif de données (INSERT, UPDATE, DELETE), pensez à lancer :

```sql
ANALYZE nom_table;
```
Cela met à jour les statistiques que le planner utilise pour choisir le meilleur plan.

Source : [PostgreSQL docs — Using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html)$content$ WHERE id = 'sql-10';

UPDATE public.questions SET deep_dive = $content$# Index composites en PostgreSQL

## Syntaxe

```sql
CREATE INDEX idx ON table_name (col1, col2, col3);
```

## Règle du préfixe le plus à gauche

L'index `(A, B, C)` sert pour :
- `A` seulement
- `A` et `B`
- `A`, `B` et `C`

Mais **pas** pour `B` seul, ni `C` seul.

## Ordre des colonnes

Mettez les colonnes **les plus sélectives** (qui filtrent le plus) en premier.

```sql
-- Bon : status est très sélectif
CREATE INDEX idx ON orders (status, date);

-- Moins bon : date seul ne peut pas utiliser l'index
CREATE INDEX idx ON orders (date, status);
```

## Index partiels

```sql
CREATE INDEX idx ON orders (date) WHERE status = 'pending';
```

## Index sur expressions

```sql
CREATE INDEX idx ON users (LOWER(email));
CREATE INDEX idx ON orders (DATE_TRUNC('month', date));
```

## INCLUDE pour couverture

```sql
CREATE INDEX idx ON orders (user_id) INCLUDE (total, statut);
```
Permet des Index Only Scans sans lire la table.

Source : [PostgreSQL docs — Indexes](https://www.postgresql.org/docs/current/indexes.html)$content$ WHERE id = 'sql-11';

UPDATE public.questions SET deep_dive = $content$# Niveaux d'isolation en PostgreSQL

## Les quatre niveaux

| Niveau | Dirty Read | Non-repeatable Read | Phantom Read |
|--------|-----------|---------------------|--------------|
| Read Uncommitted | Impossible (PG) | Possible | Possible |
| Read Committed | Impossible | Possible | Possible |
| Repeatable Read | Impossible | Impossible | Possible (PG: impossible) |
| Serializable | Impossible | Impossible | Impossible |

PostgreSQL ne permet pas les dirty reads même en Read Uncommitted.

## Read Committed (défaut)

Chaque commande voit un snapshot au moment de son exécution.

## Repeatable Read

Le snapshot est pris au début de la transaction. Lectures répétables.

## Serializable

Transactions comme si séquentielles. Peut provoquer `serialization failure`.

## SET TRANSACTION

```sql
BEGIN TRANSACTION ISOLATION LEVEL SERIALIZABLE;
COMMIT;
```

## Phénomènes évités

- **Dirty read** : données non commitées lues
- **Non-repeatable read** : même ligne lue différemment
- **Phantom read** : nouvelles lignes entre deux lectures

Source : [PostgreSQL docs — Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html)$content$ WHERE id = 'sql-12';
