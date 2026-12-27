-- sql-11 (5297 chars)
UPDATE public.questions SET deep_dive = $content$# Index composites en SQL

## Qu'est-ce que c'est ?

Un **index composite** (ou multi-colonnes) est un index qui porte sur plusieurs colonnes d'une même table. Il permet d'accélérer des requêtes qui filtrent sur plusieurs colonnes simultanément.

```sql
CREATE INDEX idx_orders_user_status ON orders(user_id, status);
```

L'index est organisé de manière séquentielle : d'abord par `user_id`, puis par `status` au sein de chaque `user_id`.

## La règle du préfixe le plus à gauche

C'est la règle la plus importante pour les index composites : **un index sur (A, B, C) ne peut être utilisé que pour des requêtes filtrant sur A, ou A+B, ou A+B+C**. Il ne peut PAS être utilisé pour B seul, C seul, ou B+C.

Visuellement :

```
Index (A, B, C)
├── Recherche par A ✓
├── Recherche par A et B ✓
├── Recherche par A, B et C ✓
├── Recherche par B seul ✗
├── Recherche par C seul ✗
└── Recherche par B et C ✗
```

## Ordre des colonnes

L'ordre des colonnes dans l'index doit suivre la **sélectivité décroissante** :Mettez les colonnes les plus sélectives (qui filtrent le plus) en premier.

```sql
-- Mauvais : date est moins sélective, orders est très sélective
CREATE INDEX idx_bad ON orders(date, status);

-- Bon : status filtre mieux, puis date
CREATE INDEX idx_good ON orders(status, date);

-- Optimal : status = 2 valeurs, date range, puis id
CREATE INDEX idx_optimal ON orders(status, date, user_id);
```

## Index partiels

Un index partiel n'indexe que les lignes qui satisfont une condition :

```sql
-- Index uniquement pour les commandes en attente
CREATE INDEX idx_pending ON orders(date) WHERE status = 'pending';

-- Index pour les gros montants
CREATE INDEX idx_large ON orders(user_id) WHERE total > 10000;
```

Les index partiels sont :
- **Plus petits** — moins d'espace disque
- **Plus rapides** — moins de lignes à parcourir
- **Plus maintenables** — moins d'écriture lors des modifications

## Index sur expressions

Vous pouvez indexer le résultat d'une expression :

```sql
-- Index sur email en lowercase
CREATE INDEX idx_email_lower ON users(LOWER(email));

-- Requête utilise l'index :
WHERE LOWER(email) = LOWER('User@Example.com');

-- Requête NE utilise PAS l'index :
WHERE email = 'user@example.com';
```

```sql
-- Index sur date tronquée
CREATE INDEX idx_month ON sales(DATE_TRUNC('month', sale_date));

-- Requête utilise l'index :
WHERE DATE_TRUNC('month', sale_date) = '2024-01-01';
```

## Couverture d'index (INCLUDE)

La clause `INCLUDE` ajoute des colonnes à l'index pour éviter de lire la table :

```sql
-- Ajoute total et status dans l'index
CREATE INDEX idx ON orders(user_id) INCLUDE (total, status);
```

Maintenant, cette requête peut être servie **entièrement depuis l'index** (Index Only Scan) :

```sql
SELECT total, status FROM orders WHERE user_id = 123;
```

Sans `INCLUDE`, PostgreSQL devrait lire la table après avoir trouvé l'index car `total` et `status` ne sont pas dans l'index.

## Bonnes pratiques

1. **Respectez la règle du préfixe le plus à gauche** — sinon l'index est inutile.
2. **Mettez les colonnes les plus sélectives en premier** — celles qui filtrent le plus.
3. **Utilisez des index partiels** pour les conditions fréquentes sur un sous-ensemble de données.
4. **Limitez le nombre de colonnes** — un index sur trop de colonnes est large et lent.
5. **Utilisez `INCLUDE`** pour couvrir les requêtes fréquentes sans alourdir la clé d'index.

## Pièges courants

1. **Penser que l'ordre ne compte pas** — c'est la erreur la plus fréquente avec les index composites.
2. **Trop d'index** — chaque index ralentit les écritures (INSERT/UPDATE/DELETE).
3. **Indexer des colonnes peu sélectives** — un index sur un boolean (10% true) est rarement utile.
4. **Ignorer la taille** — un index composite sur 5 colonnes de type TEXT peut être énorme.

Source : [PostgreSQL docs — Multicolumn Indexes](https://www.postgresql.org/docs/current/indexes-multicolumn.html)$content$ WHERE id = 'sql-11';

-- sql-12 (7384 chars)
UPDATE public.questions SET deep_dive = $content$# Niveaux d'isolation des transactions

## Qu'est-ce que c'est ?

Les **niveaux d'isolation** contrôlent comment une transaction voit les modifications faites par d'autres transactions concurrentes. PostgreSQL utilise **MVCC** (Multi-Version Concurrency Control) : chaque transaction voit un **snapshot** de la base à un instant donné, sans bloquer les autres transactions.

Plus le niveau d'isolation est élevé, moins il y a de phénomènes problématiques, mais plus les performances peuvent baisser à cause du verrouillage.

## Les quatre niveaux

| Niveau | Dirty Read | Non-repeatable Read | Phantom Read |
|--------|-----------|---------------------|--------------|
| Read Uncommitted | Impossible (PG) | Possible | Possible |
| **Read Committed** (défaut) | Impossible | Possible | Possible |
| **Repeatable Read** | Impossible | Impossible | Possible (PG: impossible) |
| **Serializable** | Impossible | Impossible | Impossible |

PostgreSQL ne permet jamais les **dirty reads** — même en Read Uncommitted.

## Read Committed (défaut)

Chaque commande (statement) voit un snapshot au moment où elle commence à s'exécuter.

```sql
-- Transaction A
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
-- Transaction B commence ici
BEGIN;
SELECT balance FROM accounts WHERE id = 1;  -- Voit l'ancienne valeur
UPDATE accounts SET balance = balance + 100 WHERE id = 1;  -- Se bloque
COMMIT;  -- Transaction A commit, le UPDATE de B est libéré
-- B voit maintenant la nouvelle valeur
```

Problème possible : **non-repeatable read** — si on relit la même ligne dans la même transaction, on peut voir une valeur différente.

## Repeatable Read

Le snapshot est pris au début de la **transaction** (pas de chaque statement). Toutes les lectures dans la transaction voient la même version des données.

```sql
-- Transaction A
BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT balance FROM accounts WHERE id = 1;  -- Snapshot pris
-- Transaction B modifie et commit
COMMIT;
SELECT balance FROM accounts WHERE id = 1;  -- SAME valeur, même si modifié
```

PostgreSQL implémente Repeatable Read avec des snapshots immuables. Si une autre transaction a modifié les données, la transaction actuelle verra une erreur : **serialization failure**.

## Serializable

Les transactions s'exécutent comme si elles étaient séquentielles (l'une après l'autre). C'est le niveau le plus sûr mais aussi le plus lent.

```sql
BEGIN ISOLATION LEVEL SERIALIZABLE;
-- Toute modification concurrente cause une erreur de sérialisation
COMMIT;
```

Si une transaction concurrent modifie les mêmes lignes, vous recevrez une erreur :
```
ERROR: could not serialize access due to concurrent update
```
Il faut retenter la transaction.

## SET TRANSACTION

```sql
-- Pour une transaction
BEGIN TRANSACTION ISOLATION LEVEL SERIALIZABLE;
-- ... requêtes ...
COMMIT;

-- Ou en milieu de transaction
BEGIN;
SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
```

## Phénomènes évités

- **Dirty read** : lire des données modifiées par une autre transaction mais pas encore commitées.
- **Non-repeatable read** : relire la même ligne et voir des valeurs différentes (autre transaction a commité).
- **Phantom read** : relire avec la même condition et voir de nouvelles lignes (autre transaction a inséré).

## PostgreSQL MVCC Explained

PostgreSQL ne verrouille pas les lignes pour la lecture. À la place, chaque transaction travaille avec un **snapshot** :

```
Transaction A (Read Committed)
├── BEGIN
├── SELECT balance FROM accounts WHERE id = 1  → 100 (snapshot au début du SELECT)
│
Transaction B (Read Committed)
├── BEGIN
├── UPDATE accounts SET balance = 50 WHERE id = 1
├── COMMIT
│
Transaction A (suite)
├── SELECT balance FROM accounts WHERE id = 1  → 50 (snapshot au début du nouveau SELECT)
```

En **Serializable**, le snapshot reste figé depuis le BEGIN de la transaction.

## Monitoring locks

```sql
-- Voir les locks actifs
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

## Bonnes pratiques

1. **Utilisez le niveau par défaut (Read Committed)** salvo besoin de cohérence forte.
2. **Passez à Serializable** pour les transactions financières critiques.
3. **Gérez les erreurs de sérialisation** avec un retry loop.
4. **Évitez les longues transactions** en Serializable — elles bloquent le garbage collection.

## Pièges courants

1. **Supposer que le niveau par défaut est suffisant** — pour des transactions complexes,Read Committed peut produire des résultats inattendus.
2. **Ignorer les erreurs de sérialisation** — il faut retenter la transaction.
3. **Transactions trop longues** — en Serializable, elles empêchent le cleanup des versions anciennes.
4. **Mixer Read Committed et Serializable** — peut causer des deadlocks.

Source : [PostgreSQL docs — Transaction Isolation](https://www.postgresql.org/docs/current/transaction-iso.html)$content$ WHERE id = 'sql-12';
