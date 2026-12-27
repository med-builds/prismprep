-- sql-9 (528 chars)
UPDATE public.questions SET deep_dive = $content$# CASE WHEN et logique conditionnelle en PostgreSQL

## Qu'est-ce que c'est ?

`CASE WHEN` est le **if/else de SQL**. Il évalue des conditions et retourne une valeur selon le résultat. C'est l'outil fondamental pour toute logique conditionnelle dans une requête.

Deux formes :

- **`CASE colonne WHEN valeur1 THEN ...`** — comparaison simple (comme un `switch`)
- **`CASE WHEN condition1 THEN ... ELSE ... END`** — conditions recherchées (comme un `if/else if/else`)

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

## Bonnes pratiques

1. **Toujours inclure un `ELSE`** — sinon la valeur par défaut est `NULL`.
2. **Les branches doivent retourner le même type** — sinon PostgreSQL tente une conversion.
3. **Utiliser CASE pour formatter** — plus propre que plusieurs requêtes UNION.

## Pièges courants

1. **Oublier le `ELSE`** — sans `ELSE`, la valeur par défaut est `NULL`.
2. **Types incompatibles** — toutes les branches doivent retourner le même type.
3. **Ordre d'évaluation** — les conditions sont évaluées séquentiellement, la première vraie gagne.

Source : [PostgreSQL docs — Conditional Expressions](https://www.postgresql.org/docs/current/functions-conditional.html)$content$ WHERE id = 'sql-9';

-- sql-10 (4998 chars)
UPDATE public.questions SET deep_dive = $content$# Optimisation de requêtes SQL

## Qu'est-ce que c'est ?

L'optimisation de requêtes SQL est l'art d'analyser et d'améliorer les performances des requêtes. L'outil principal : `EXPLAIN` et `EXPLAIN ANALYZE` qui révèlent comment PostgreSQL exécute une requête — les scans utilisés, les jointures employées, le temps passé dans chaque étape.

L'optimisation est critique : une requête mal optimisée peut bloquer toute une application en production.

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

| Type | Description | Quand l'utiliser |
|------|-------------|------------------|
| Seq Scan | Scan complet de la table | Tablessmall ou peu sélective |
| Index Scan | Utilisation d'un index | Colonne filtrée avec haute sélectivité |
| Index Only Scan | Index seul, sans lire la table | Colonne dans l'index + couverture |
| Bitmap Heap Scan | Combine plusieurs index | Condition avec OR sur plusieurs index |
| Hash Join | Jointure par hash | Grande table JOIN grande table |
| Nested Loop | Boucle imbriquée | Petite table ou index très sélectif |

## Stratégies d'optimisation

### 1. Index ciblés

Créez des index sur les colonnes fréquemment filtrées ou jointes :

```sql
-- Colonne filtrée
CREATE INDEX idx_orders_status ON orders(status);

-- Colonne jointe
CREATE INDEX idx_orders_user_id ON orders(user_id);

-- Index composite pour requêtes fréquentes
CREATE INDEX idx_orders_user_status ON orders(user_id, status);
```

### 2. Éviter SELECT *

Chargez uniquement les colonnes nécessaires :

```sql
-- Mauvais : charge toutes les colonnes
SELECT * FROM orders WHERE id = 1;

-- Bon : charge seulement ce qui est nécessaire
SELECT id, total, status FROM orders WHERE id = 1;
```

### 3. Paginer avec LIMIT

Limitez le nombre de lignes retournées :

```sql
-- Sans LIMIT : charge potentiellement des millions de lignes
SELECT * FROM logs WHERE user_id = 1;

-- Avec LIMIT : charge seulement 20 lignes
SELECT * FROM logs WHERE user_id = 1 LIMIT 20;
```

### 4. Requêtes corrélées

Remplacez les sous-requêtes corrélées par des JOIN :

```sql
-- Sous-requête corrélée (lente)
SELECT * FROM orders o
WHERE total > (SELECT AVG(total) FROM orders WHERE customer_id = o.customer_id);

-- JOIN avec窗口 function (plus rapide)
SELECT * FROM (
    SELECT *, AVG(total) OVER (PARTITION BY customer_id) as avg_total
    FROM orders
) t WHERE total > avg_total;
```

## Index composites

L'ordre des colonnes dans un index composite est crucial :

```sql
-- Index sur (status, date)
CREATE INDEX idx ON orders(status, date);

-- Ce query utilise l'index :
WHERE status = 'pending'
WHERE status = 'pending' AND date > '2024-01-01'

-- Ce query NE utilise PAS l'index :
WHERE date > '2024-01-01'
```

## Couverture d'index (INCLUDE)

```sql
-- Ajoute des colonnes supplémentaires dans l'index
CREATE INDEX idx ON orders(user_id) INCLUDE (total, status);
```
Permet des **Index Only Scans** sans lire la table.

## Vues matérialisées

Pour les requêtes fréquentes sur des données qui changent peu :

```sql
CREATE MATERIALIZED VIEW monthly_sales AS
SELECT DATE_TRUNC('month', date) AS month, SUM(total) AS revenue
FROM orders GROUP BY 1;

-- Rafraîchir quand les données changent
REFRESH MATERIALIZED VIEW monthly_sales;
```

## ANALYZE

Après un chargement massif de données, mettez à jour les statistiques :

```sql
ANALYZE orders;
```
Ceci met à jour les statistiques que le planner utilise pour choisir le meilleur plan.

## Bonnes pratiques

1. **Mesurez toujours avant d'optimiser** — `EXPLAIN ANALYZE` est votre ami.
2. **Indexez les colonnes de filtrage** — les colonnes dans `WHERE` et `ON`.
3. **Évitez les fonctions sur les colonnes indexées** — `WHERE LOWER(email)` ne peut pas utiliser l'index.
4. **Utilisez les vues matérialisées** pour les requêtes coûteuses sur des données статичные.

## Pièges courants

1. **Optimisation prématurée** — mesurer d'abord, optimiser si nécessaire.
2. **Trop d'index** — chaque index ralentit les écritures (INSERT/UPDATE/DELETE).
3. **Ignorer le plan** — assumptions about query performance are often wrong.
4. **Index sur de petites tables** — le seq scan peut être plus rapide.

Source : [PostgreSQL docs — Using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html)$content$ WHERE id = 'sql-10';
