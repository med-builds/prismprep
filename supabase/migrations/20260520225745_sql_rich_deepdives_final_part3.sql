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

**Règle cardinale** : mesurer avant d'optimiser. L'intuition est souvent trompeuse — une requête qui semble simple peut cache un scan complet, et une requête complexe peut être déjà optimisée.

## Quel problème résout-il ?

Les requêtes lentes détruisent les performances en production. Un `SELECT *` mal indexé peut prendre plusieurs secondes sur une table de plusieurs millions de lignes. L'optimisation permet de :

- **Identifier les goulots d'étranglement** — scan complet, jointures coûteuses, tris inutiles
- **Créer les index adaptés** — ciblés, pas genériques
- **Réécrire les requêtes** — sous-requêtes corrélées → JOIN, `SELECT *` → colonnes spécifiques

## Syntaxe et exemples

### EXPLAIN vs EXPLAIN ANALYZE

```sql
-- EXPLAIN : montre le plan d'exécution sans exécuter
EXPLAIN SELECT * FROM orders WHERE status = 'PENDING';

-- EXPLAIN ANALYZE : exécute et montre le temps réel
EXPLAIN ANALYZE SELECT * FROM orders WHERE status = 'PENDING';
```

`EXPLAIN ANALYZE` est indispensable — il montre le temps d'exécution réel et le nombre de lignes manipulées.

### Lecture du plan — les types de scans

| Type de scan | Description | Quand l'utiliser |
|-------------|-------------|-----------------|
| **Seq Scan** | Scan complet de la table | Table petite ou peu de lignes retournées |
| **Index Scan** | Parcours de l'index puis lecture table | Colonne indexée avec filtre sélectif |
| **Index Only Scan** | Lecture uniquement de l'index | Toutes les colonnes dans l'index (covering) |
| **Bitmap Heap Scan** | Combinaison de plusieurs index | Conditions multiples sur différentes colonnes |
| **Hash Join** | Jointure via table de hash | Grande table jointe à autre grande table |
| **Nested Loop** | Boucle imbriquée | Petite table jointe à grande table avec index |

### Identifier les problèmes courants

```sql
-- Problème : Seq Scan sur une grande table (manque d'index)
EXPLAIN ANALYZE SELECT * FROM orders WHERE user_id = 123;

-- Solution : créer un index
CREATE INDEX idx_orders_user_id ON orders(user_id);

-- Problème : Trie en mémoire trop coûteux
EXPLAIN ANALYZE SELECT * FROM orders ORDER BY created_at DESC LIMIT 10;

-- Solution : index sur la colonne de tri
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
```

### Sous-requête corrélée → JOIN

```sql
-- Lent : sous-requête corrélée (s'exécute pour chaque ligne)
SELECT o.id, o.total,
    (SELECT SUM(i.amount) FROM payments i WHERE i.order_id = o.id) AS payments_total
FROM orders o;

-- Rapide : JOIN
SELECT o.id, o.total, COALESCE(SUM(i.amount), 0) AS payments_total
FROM orders o
LEFT JOIN payments i ON i.order_id = o.id
GROUP BY o.id;
```

### Couverture d'index — Index Only Scan

```sql
-- Requête qui affiche juste email et status
SELECT email, status FROM users WHERE status = 'active';

-- Index covering : toutes les colonnes dans l'index
CREATE INDEX idx_users_status_covering ON users(status) INCLUDE (email);

-- PostgreSQL fait un Index Only Scan — ne lit jamais la table
```

### Vues matérialisées — agrégations coûteuses

Pour les requêtes qui agrègent des millions de lignes mais n'ont pas besoin de données en temps réel :

```sql
-- Création d'une vue matérialisée
CREATE MATERIALIZED VIEW monthly_sales AS
SELECT
    DATE_TRUNC('month', order_date) AS month,
    customer_id,
    SUM(total) AS total_revenue,
    COUNT(*) AS order_count
FROM orders
GROUP BY 1, 2;

-- Index sur la vue matérialisée
CREATE INDEX idx_monthly_sales_month ON monthly_sales(month);

-- Rafraîchissement (peut être automation avec pg_cron)
REFRESH MATERIALIZED VIEW CONCURRENTLY monthly_sales;
```

### ANALYZE — mettre à jour les statistiques

Après un bulk load ou beaucoup de modifications, les statistiques peuvent être obsolètes :

```sql
ANALYZE orders;
-- Ou pour une vue matérialisée :
REFRESH MATERIALIZED VIEW monthly_sales;
```

## Bonnes pratiques

1. **Mesurer avant d'optimiser** — `EXPLAIN ANALYZE` avant et après
2. **Identifier le goulot d'étranglement** — souvent un Seq Scan sur une grande table
3. **Index ciblés** — sur les colonnes filtrées et jointes, pas sur toutes les colonnes
4. **Éviter `SELECT *`** — colonnes nécessaires seulement, permet les Index Only Scan
5. **Paginer** — `LIMIT` avec curseur plutôt que `OFFSET` volumineux
6. **Vues matérialisées** — pour les agrégations fréquentes sur des données qui n'ont pas besoin d'être temps réel
7. **Sous-requêtes corrélées** — les remplacer par des JOIN

## Pièges courants

1. **Optimisation prématurée** — sans mesure, on optimise souvent le mauvais endroit
2. **Trop d'index** — chaque index ralentit les écritures (`INSERT`, `UPDATE`, `DELETE`)
3. **Ignorer le plan** — assumptions about query performance are often wrong
4. **Index sur de petites tables** — le seq scan peut être plus rapide

Source : [PostgreSQL docs — Using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html)$content$ WHERE id = 'sql-10';

-- sql-11 (5297 chars)
UPDATE public.questions SET deep_dive = $content$# Index composites en SQL

## Qu'est-ce que c'est ?

Un **index composite** est un index qui couvre plusieurs colonnes. Il permet à PostgreSQL de répondre à des requêtes filtrant sur plusieurs colonnes en utilisant un seul index au lieu de plusieurs.

```sql
CREATE INDEX idx ON orders (status, created_at);
```

## Quel problème résout-il ?

Une requête filtrant sur plusieurs colonnes peut nécessiter plusieurs index distincts, ou pire, un scan complet si aucun index ne couvre les colonnes. Un index composite permet de :

- **Répondre à des requêtes multi-colonnes** avec un seul index
- **Accélérer les jointures** sur des colonnes composites
- **Couvrir une requête complète** (index-only scan) si toutes les colonnes sont incluses

## Syntaxe et exemples

### Index composite basique

```sql
CREATE INDEX idx_orders_status_date ON orders(status, created_at);
```

### Règle du préfixe le plus à gauche — L'EXEMPLE CENTRAL

L'index `(A, B, C)` peut être utilisé pour :

- `WHERE A = value` — oui
- `WHERE A = value AND B = value` — oui
- `WHERE A = value AND B = value AND C = value` — oui

Mais **pas** pour :

- `WHERE B = value` — non
- `WHERE C = value` — non
- `WHERE B = value AND C = value` — non (sans A)

```sql
CREATE INDEX idx ON orders (status, created_at);

-- UTILISE l'index ✓
SELECT * FROM orders WHERE status = 'PENDING';
SELECT * FROM orders WHERE status = 'PENDING' AND created_at > '2024-01-01';

-- N'UTILISE PAS l'index ✗
SELECT * FROM orders WHERE created_at > '2024-01-01';
```

### Visualisation de la règle du préfixe

```
Index: (status, created_at)

Colonne la plus à gauche = status

Si votre requête filtre sur status seulement → index utilisé
Si votre requête filtre sur status ET created_at → index utilisé
Si votre requête filtre sur created_at seulement → index NON utilisé
```

C'est comme un annuaire téléphonique trié par (nom, prénom) — vous ne pouvez trouver quelqu'un si vous avez le nom, mais pas si vous avez seulement le prénom.

### Ordre des colonnes — quelle colonne en premier ?

**Règle** : colonne la plus sélective (filtrée) en premier.

```sql
-- Si status a 3 valeurs possibles et created_at a 365 valeurs :
-- status plus sélectif → en premier
CREATE INDEX idx1 ON orders(status, created_at);

-- vs
CREATE INDEX idx2 ON orders(created_at, status);  -- moins efficace
```

**Exception** : les colonnes avec equality (=) avant les colonnes avec range (> <).

```sql
-- Bon : equality avant range
CREATE INDEX idx ON logs(user_id, created_at);
WHERE user_id = 123 AND created_at > '2024-01-01'

-- Moins bon :
CREATE INDEX idx ON logs(created_at, user_id);
WHERE user_id = 123 AND created_at > '2024-01-01'  -- l'index sur created_at est inutile ici
```

### Index partiels — index avec WHERE

```sql
-- Index uniquement sur les commandes en cours (plus petit, plus rapide)
CREATE INDEX idx_orders_pending ON orders(created_at) WHERE status = 'PENDING';

-- Utilisé pour :
SELECT * FROM orders WHERE status = 'PENDING' AND created_at > '2024-01-01';

-- Non utilisé pour :
SELECT * FROM orders WHERE status = 'COMPLETED' AND created_at > '2024-01-01';
```

Les index partiels sont thérapeutique, plus petits et plus rapides que les index complets sur la même table.

### Index covering avec INCLUDE — index-only scan

```sql
-- Toutes les colonnes de la requête sont dans l'index → pas de lecture de table
CREATE INDEX idx_orders_covering ON orders(user_id) INCLUDE (total, status, created_at);

-- Cette requête ne lit jamais la table :
SELECT total, status, created_at FROM orders WHERE user_id = 123;
```

INCLUDE permet d'ajouter des colonnes non-indexées à la fin de l'index. Utile pour les queries qui font des index-only scans.

### Index sur expressions

```sql
-- Index sur LOWER(email) pour recherche insensible à la casse
CREATE INDEX idx_users_email_lower ON users(LOWER(email));

-- Utilisé pour :
SELECT * FROM users WHERE LOWER(email) = 'john@example.com';
```

```sql
-- Index sur DATE_TRUNC pour agrégations par mois
CREATE INDEX idx_sales_month ON sales(DATE_TRUNC('month', sale_date));

-- Utilisé pour :
SELECT DATE_TRUNC('month', sale_date), SUM(total)
FROM sales GROUP BY 1;
```

## Bonnes pratiques

1. **Règle du préfixe** — toujours garder la colonne la plus filtrée en premier
2. **Equality avant range** — les colonnes avec = avant celles avec > <
3. **Index partiels** — pour les requêtes qui filtrent toujours sur une condition (ex: status = 'PENDING')
4. **INCLUDE pour covering** — ajouter les colonnes fréquemment sélectionnées à l'index
5. **Expressions indexées** — pour les recherches sur LOWER(col) ou DATE_TRUNC
6. **Limiter le nombre de colonnes** — un index sur 5+ colonnes est rarement utile, probablement un index sur 2-3 colonnes suffit

## Pièges courants

1. **Croire que l'ordre des colonnes n'a pas d'importance** — ça a un impact énorme sur l'utilisation de l'index
2. **Trop d'index** — chaque index ralentit les écritures, un index composite mal conçu est pire que pas d'index
3. **Indexer des colonnes à faible sélectivité** — indexer un booléen ou une colonne avec 3 valeurs distinctes n'aide presque jamais
4. **Penser que les index sont gratuits** — chaque index consomme de l'espace disque et ralentit les `INSERT`, `UPDATE`, `DELETE`

Source : [PostgreSQL docs — Multicolumn Indexes](https://www.postgresql.org/docs/current/indexes-multicolumn.html)$content$ WHERE id = 'sql-11';

-- sql-12 (7384 chars)
UPDATE public.questions SET deep_dive = $content$# Niveaux d'isolation des transactions

## Qu'est-ce que c'est ?

Les niveaux d'isolation définissent comment une transaction voit les données modifiées par d'autres transactions concurrentes. SQL定义了四个级别 standardisés, mais PostgreSQL n'implémente pas tous exactement de la même façon que les autres bases.

Le problème fundamental : quand plusieurs transactions s'exécutent simultanément, elles peuvent se marcher sur les pieds. Les niveaux d'isolation contrôlent quels phénomènes sont évités.

## Quel problème résout-il ?

Sans isolation appropriée, vous pouvez obtenir :

- **Données incohérentes** — une transaction voit des données qui n'ont jamais été commitées
- **Lectures fantômes** — une même requête retourne des résultats différents entre deux exécutions
- **Transactions perdues** — deux transactions modifient la même ligne, l'une écrase l'autre

Les niveaux d'isolation sont le mécanisme pour prévenir ces problèmes tout en permettant le maximum de concurrence.

## Les quatre niveaux — comparaison

| Niveau | Dirty Read | Non-repeatable Read | Phantom Read |
|--------|-----------|---------------------|--------------|
| **Read Uncommitted** | Impossible (PG) | Possible | Possible |
| **Read Committed** | Impossible | Possible | Possible |
| **Repeatable Read** | Impossible | Impossible | Possible (PG: impossible) |
| **Serializable** | Impossible | Impossible | Impossible |

**Note** : PostgreSQL ne permet pas les dirty reads même en Read Uncommitted. C'est plus strict que le standard SQL sur ce point.

## Les trois phénomènes évités

### Dirty Read — lecture de données non commitées

Une transaction lit des données qu'une autre transaction a modifiées mais pas encore commitées. Si celle-ci fait un rollback, les données n'existaient pas vraiment.

```sql
-- Transaction A
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
-- pas encore COMMIT

-- Transaction B (en isolation Read Uncommitted)
SELECT balance FROM accounts WHERE id = 1;
-- voit -100, données qui n'existent pas encore

-- Transaction A
ROLLBACK;  -- les -100 n'existaient pas
```

### Non-repeatable Read — même ligne, valeur différente

Une même transaction lit la même ligne deux fois et obtient des valeurs différentes car une autre transaction l'a modifié et commité entre les deux lectures.

```sql
-- Transaction A
BEGIN;
SELECT balance FROM accounts WHERE id = 1;  -- 1000

-- Transaction B
UPDATE accounts SET balance = 2000 WHERE id = 1;
COMMIT;

-- Transaction A
SELECT balance FROM accounts WHERE id = 1;  -- 2000 ! différentes de la première lecture
COMMIT;
```

### Phantom Read — nouvelles lignes entre deux lectures

Une même requête retourne des lignes différentes à deux moments car une autre transaction a inséré ou supprimé des lignes qui match la condition.

```sql
-- Transaction A
BEGIN;
SELECT COUNT(*) FROM orders WHERE date > '2024-01-01';  -- 150

-- Transaction B
INSERT INTO orders (date) VALUES ('2024-06-01');
COMMIT;

-- Transaction A
SELECT COUNT(*) FROM orders WHERE date > '2024-01-01';  -- 151 ! nouvelles lignes
COMMIT;
```

## PostgreSQL — MVCC et Read Committed

PostgreSQL utilise **MVCC** (Multi-Version Concurrency Control). Chaque transaction voit un **snapshot** de la base à un moment donné :

- **Read Committed** (défaut) : chaque commande voit un snapshot pris au moment où cette commande commence
- **Repeatable Read** : le snapshot est pris au début de la transaction, pas au début de chaque commande

```sql
-- Read Committed (défaut PostgreSQL)
BEGIN;
-- Cette requête voit les données commitées au moment où elle s'exécute
SELECT * FROM orders WHERE status = 'PENDING';
COMMIT;
```

## Syntaxe et exemples

### Changer le niveau d'isolation

```sql
-- Pour une transaction
BEGIN TRANSACTION ISOLATION LEVEL SERIALIZABLE;
-- ou
BEGIN ISOLATION LEVEL SERIALIZABLE;

-- Set pour toute la session
SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
```

### Read Committed — comportement par défaut

```sql
-- Transaction A : modification non encore commitée
BEGIN;
UPDATE orders SET status = 'SHIPPED' WHERE id = 1;

-- Transaction B : requête voit les données commitées uniquement
SELECT status FROM orders WHERE id = 1;
-- Retourne 'PENDING' (la valeur avant la modification non commitées de A)

-- Transaction A
COMMIT;

-- Transaction B : maintenant voit 'SHIPPED'
SELECT status FROM orders WHERE id = 1;
-- Retourne 'SHIPPED'
```

### Repeatable Read — snapshot stable

```sql
-- Transaction A
BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT balance FROM accounts WHERE id = 1;  -- 1000

-- Transaction B (différente session)
UPDATE accounts SET balance = 2000 WHERE id = 1;
COMMIT;

-- Transaction A : SAME snapshot, voit toujours 1000
SELECT balance FROM accounts WHERE id = 1;  -- 1000
COMMIT;
```

### Serializable — isolation complète

```sql
BEGIN ISOLATION LEVEL SERIALIZABLE;

-- Si deux transactions concurrentes modifient la même ligne :
-- PostgreSQL lance une erreur : serialization failure
-- L'application doit réessayer la transaction

-- Pour gérer les failures, il faut une logique de retry :
```

```python
# Exemple de gestion de retry (pseudocode)
def transfer_funds(from_id, to_id, amount):
    for attempt in range(3):
        try:
            with transaction():
                # Logique de transfert
                pass
            break  # Succès
        except SerializationFailure:
            continue  # Réessayer
```

## Bonnes pratiques

1. **Utiliser Read Committed (défaut)** pour la plupart des opérations — équilibre performance/sécurité
2. **Serializable** uniquement pour les transactions critiques où la cohérence est plus importante que la performance
3. **Gérer les serialization failures** — si vous utilisez Serializable, votre code doit réessayer en cas d'échec
4. **Comprendre MVCC** — PostgreSQL ne bloque pas les lecteurs, les writers ne bloquent pas les lecteurs
5. **Surveiller les verrouillages** — des transactions très isolées peuvent créer des blocages

## Pièges courants

1. **Croire que Read Committed est toujours sûr** — pour des opérations qui lisent plusieurs fois la même donnée, il peut y avoir des incohérences
2. **Ne pas gérer les serialization failures** — si vous utilisez Serializable, votre application doit être prête à réessayer
3. **Niveaux trop hauts** — Serializable peut réduire drastiquement la performance en cas de concurrence élevée
4. **Confondre isolation et verrouillage** — l'isolation définit ce que vous voyez, le verrouillage définit ce que vous pouvez modifier
5. **Oublier que les locks existent** — même avec Serializable, vous pouvez avoir des deadlocks si deux transactions se bloquent mutuellement

```sql
-- Monitorer les locks
SELECT blocked_locks.pid AS blocked_pid,
       blocking_locks.pid AS blocking_pid,
       blocked_activity.query AS blocked_query,
       blocking_activity.query AS blocking_query
FROM pg_catalog.pg_stat_activity blocked_activity
JOIN pg_catalog.pg_locks blocked_locks ON blocked_activity.pid = blocked_locks.pid
JOIN pg_catalog.pg_locks blocking_locks ON blocking_locks.lock = blocked_locks.lock
JOIN pg_catalog.pg_stat_activity blocking_activity ON blocking_activity.pid = blocking_locks.pid
WHERE NOT blocked_locks.granted;
```

Source : [PostgreSQL docs — Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html)$content$ WHERE id = 'sql-12';
