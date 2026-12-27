-- sql-1 (1478 chars)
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

-- sql-2 (1302 chars)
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

-- sql-3 (195 chars)
UPDATE public.questions SET deep_dive = $content$# GROUP BY et HAVING en PostgreSQL

## Qu'est-ce que c'est ?

`GROUP BY` regroupe les lignes partageant les mêmes valeurs dans une ou plusieurs colonnes, puis calcule des **agrégats** (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`) pour chaque groupe. `HAVING` filtre ensuite ces groupes — c'est le `WHERE` du groupement.

`GROUP BY` répond au besoin d'analyser des données regroupées : "combien de ventes par catégorie ?", "quel est le revenu moyen par département ?". `HAVING` permet de filtrer ces groupes après l'agrégation : "quelles catégories ont plus de 10 produits ?".

## Quel problème résout-il ?

Sans `GROUP BY`, les fonctions d'agrégation ne peuvent calculer qu'un seul résultat global. Impossible de répondre à "quelle est la moyenne par groupe" sans grouper d'abord.

La distinction critique : **`WHERE` filtre avant le groupement, `HAVING` filtre après**.

L'ordre logique d'exécution est :

```
FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT
```

Comprendre cet ordre est essentiel : au moment du `WHERE`, les agrégats n'existent pas encore. Donc filtrer sur un agrégat avec `WHERE` — par exemple `WHERE COUNT(*) > 5` — provoque une erreur. Il faut utiliser `HAVING`.

## Syntaxe et exemples

### Exemple fondamental

```sql
SELECT
    categorie,
    COUNT(*) AS nb_produits,
    SUM(stock) AS stock_total,
    AVG(prix) AS prix_moyen,
    MIN(prix) AS prix_min,
    MAX(prix) AS prix_max
FROM produits
WHERE actif = true
GROUP BY categorie
HAVING COUNT(*) > 3
ORDER BY prix_moyen DESC;
```

`WHERE actif = true` élimine les produits inactifs avant le groupement. `HAVING COUNT(*) > 3` conserve uniquement les catégories avec plus de 3 produits.

### GROUP BY avec plusieurs colonnes

```sql
SELECT
    region,
    canal,
    SUM(ca) AS chiffre_affaire,
    COUNT(*) AS nb_ventes
FROM ventes
WHERE date >= '2025-01-01'
GROUP BY region, canal
ORDER BY region, chiffre_affaire DESC;
```

Chaque combinaison unique (region, canal) forme un groupe.

### HAVING sur plusieurs agrégats

```sql
SELECT
    commercial_id,
    SUM(montant) AS total_ventes,
    COUNT(*) AS nb_contrats
FROM contrats
GROUP BY commercial_id
HAVING SUM(montant) > 50000
   AND COUNT(*) >= 10
ORDER BY total_ventes DESC;
```

## Bonnes pratiques

1. **Toujours vérifier les colonnes non agrégées** — toute colonne dans SELECT doit être soit dans GROUP BY, soit dans une fonction d'agrégation.
2. **Utiliser des alias descriptifs** pour les colonnes calculées.
3. **Filtrer tôt avec WHERE** pour réduire le volume avant le groupement.

## Pièges courants

1. **Oublier que `WHERE` filtre avant l'agrégation** — on ne peut pas utiliser `COUNT(*)` dans un `WHERE`.
2. **Mélanger WHERE et HAVING** — `WHERE` pour les conditions simples, `HAVING` pour les agrégats.
3. **GROUP BY sur une colonne qui change à chaque ligne** (comme un timestamp) — crée un groupe par ligne, useless.

Source : [PostgreSQL docs — GROUP BY](https://www.postgresql.org/docs/current/queries-group-by.html)$content$ WHERE id = 'sql-3';

-- sql-4 (1722 chars)
UPDATE public.questions SET deep_dive = $content$# EXISTS vs IN en PostgreSQL

## Qu'est-ce que c'est ?

`EXISTS` et `IN` sont deux opérateurs qui testent l'appartenance à un ensemble. Ils répondent à la même question mais avec des mécanismes différents et des performances qui varient selon le contexte.

## IN — Test d'appartenance simple

`IN` vérifie si une valeur figure dans une liste ou dans le résultat d'une sous-requête.

```sql
SELECT * FROM products WHERE category_id IN (1, 2, 3);
SELECT * FROM products WHERE category_id IN (SELECT id FROM categories WHERE active = true);
```

`IN` est performant quand :
- La liste est petite (quelques valeurs)
- La sous-requête retourne peu de lignes
- Il n'y a pas de `NULL` dans le résultat

## EXISTS — Test d'existence

`EXISTS` vérifie si la sous-requête retourne au moins une ligne. Il s'arrête dès le premier match.

```sql
SELECT * FROM orders o
WHERE EXISTS (
    SELECT 1 FROM customers c WHERE c.id = o.customer_id AND c.vip = true
);
```

`EXISTS` est performant quand :
- La sous-requête est corrélée (référence la requête externe)
- On cherche juste à savoir si un match existe
- Il y a des `NULL` possibles dans la sous-requête

## EXISTS vs IN — Comparaison

| Critère | `IN` | `EXISTS` |
|---------|------|----------|
| Optimisation | Évalue toute la sous-requête | S'arrête au premier match |
| NULLs | Problématique avec `NOT IN` | Gère bien les NULL |
| Sous-requête corrélée | Peut être très lent | Plus efficace |
| Sous-requête simple | Généralement plus rapide | Plus coûteux |

## Le piège des NULL avec NOT IN

```sql
-- DANGEREUX : retourne 0 lignes si un seul NULL existe !
SELECT * FROM products WHERE category_id NOT IN (SELECT id FROM categories);

-- Sûr : utiliser NOT EXISTS
SELECT * FROM products p
WHERE NOT EXISTS (
    SELECT 1 FROM categories c WHERE c.id = p.category_id
);
```

`NOT IN` avec une sous-requête qui retourne un `NULL` retourne toujours 0 lignes. C'est un piège classique.

## Bonnes pratiques

1. **Utiliser `EXISTS` pour les tests d'existence** — plus lisible et plus performant en général.
2. **Utiliser `IN` pour les listes courtes de valeurs** — `IN (1, 2, 3)` est clair et rapide.
3. **Toujours tester avec `NOT EXISTS`** au lieu de `NOT IN` avec des sous-requêtes.
4. **Préférer `JOIN` pour les requêtes complexes** — le optimizer peut mieux planner.

## Pièges courants

1. **`NOT IN` avec des NULL** — comportement contre-intuitif, utilise `NOT EXISTS`.
2. **Sous-requête corrélée avec `IN`** — peut être très lent, utiliser `EXISTS`.
3. **`IN` avec une sous-requête qui retourne des doublons** — `IN` déduplique automatiquement, mais une sous-requête complexe peut être lente.

Source : [PostgreSQL docs — Subqueries](https://www.postgresql.org/docs/current/queries-subqueries.html)$content$ WHERE id = 'sql-4';

-- sql-5 (1683 chars)
UPDATE public.questions SET deep_dive = $content$# Window Functions en PostgreSQL

## Qu'est-ce que c'est ?

Les **window functions** calculent des valeurs sur un ensemble de lignes lié à la ligne courante — sans grouper ni réduire le nombre de lignes. Contrairement à `GROUP BY` qui aggrège et réduit, `OVER()` conserve chaque ligne individuelle tout en lui attachant des informations calculées.

```sql
-- Sans window function : GROUP BY réduit à 1 ligne par groupe
SELECT department, AVG(salary) FROM employees GROUP BY department;

-- Avec window function : chaque employé garde sa ligne + la moyenne du département
SELECT name, department, salary,
    AVG(salary) OVER (PARTITION BY department) as dept_avg
FROM employees;
```

## Syntaxe

```sql
function_name() OVER (
    [PARTITION BY column(s)]
    [ORDER BY column(s)]
    [ROWS | RANGE BETWEEN frame_start AND frame_end]
)
```

- **PARTITION BY** : divise en groupes (comme GROUP BY mais conserve les lignes)
- **ORDER BY** : ordonne dans chaque partition
- **ROWS/RANGE** : définit le frame (fenêtre) pour les calculs

## Fonctions de classement

```sql
ROW_NUMBER() OVER (ORDER BY salary DESC)  -- 1, 2, 3, 4 (sans trous)
RANK() OVER (ORDER BY salary DESC)         -- 1, 2, 2, 4 (avec trous)
DENSE_RANK() OVER (ORDER BY salary DESC)  -- 1, 2, 2, 3 (sans trous denses)
PERCENT_RANK() OVER (ORDER BY salary)      -- 0 à 1
NTILE(n) OVER (ORDER BY salary)           -- divise en n buckets égaux
```

## Fonctions de navigation

```sql
LAG(salary)           -- valeur de la ligne précédente
LEAD(salary)          -- valeur de la ligne suivante
LAG(salary, 2)        -- 2 lignes avant
LEAD(salary, 1, 0)   -- 1 ligne après, défaut 0 si NULL
FIRST_VALUE(salary)   -- première valeur du frame
LAST_VALUE(salary)    -- dernière valeur du frame
NTH_VALUE(salary, 3) -- 3ème valeur
```

## Window frames

Par défaut, `RANGE UNBOUNDED PRECEDING` inclut du début jusqu'à la ligne courante.

```sql
-- Total cumulé (frame = tout le passé jusqu'à maintenant)
SUM(amount) OVER (ORDER BY date ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)

-- Moyenne glissante 3 lignes
AVG(amount) OVER (ORDER BY date ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING)

-- Centré
AVG(amount) OVER (ORDER BY date ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING)
```

## Bonnes pratiques

1. **Toujours spécifier ORDER BY** dans OVER si l'ordre compte.
2. **Vérifier le frame par défaut** — `RANGE UNBOUNDED PRECEDING` peut donner des résultats surpris.
3. **Utiliser ROWS pour la précision** — RANGE treat peers as same row, ROWS treat individually.

## Pièges courants

1. **Oublier ORDER BY** dans OVER —结果 non déterministe.
2. **Confondre ROWS et RANGE** — RANGE treat peers as same row, ROWS treat individually.
3. **Utiliser une window function dans WHERE** — impossible, utiliser une sous-requête.

Source : [PostgreSQL docs — Window Functions](https://www.postgresql.org/docs/current/functions-window.html)$content$ WHERE id = 'sql-5';
