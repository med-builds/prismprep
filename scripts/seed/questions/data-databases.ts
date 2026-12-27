import type { InterviewCategory } from '@core/models/interview.models';

export const databasesCategory: InterviewCategory = {
  id: 'databases',
  title: 'Bases de données & SQL',
  color: 'background: var(--mat-sys-tertiary); color: var(--mat-sys-on-tertiary)',
  description: 'Modélisation, requêtes SQL, indexation, transactions et NoSQL',
  i18n: {
    en: {
      title: 'Databases & SQL',
      description: 'Data modeling, SQL queries, indexing, transactions, and NoSQL trade-offs',
    },
  },
  sections: [
    {
      id: 'db-sql-queries',
      title: 'Requêtes SQL',
      i18n: { en: { title: 'SQL Querying' } },
      questions: [
        {
          id: 'sql-1',
          question: 'Quelles différences entre INNER JOIN, LEFT JOIN, FULL JOIN et CROSS JOIN ?',
          i18n: { en: { question: 'What are the differences between INNER JOIN, LEFT JOIN, FULL JOIN, and CROSS JOIN?' } },
          answer:
            '- **`INNER JOIN`** : conserve uniquement les lignes ayant une correspondance dans les deux tables.\n- **`LEFT JOIN`** : conserve toutes les lignes de la table de gauche et complète par `NULL` à droite s\'il n\'y a pas de match.\n- **`FULL OUTER JOIN`** : conserve toutes les lignes des deux côtés (`NULL` là où il manque une correspondance).\n- **`CROSS JOIN`** : produit cartésien (`N × M` lignes).\n\nPoint de vigilance fréquent : placer un filtre sur la table de droite dans la clause `WHERE` transforme silencieusement un `LEFT JOIN` en `INNER JOIN` ; placez-le dans la condition `ON`.',
          code: `SELECT u.id, u.email, o.total
FROM users u
LEFT JOIN orders o
  ON o.user_id = u.id AND o.status = 'PAID';`,
          language: 'sql',
          deepDive: `# Piège du \`WHERE\` sur un \`LEFT JOIN\`

Si vous écrivez \`LEFT JOIN orders o ON o.user_id = u.id WHERE o.status = 'PAID'\`, les utilisateurs sans commande ont \`o.status IS NULL\`, ce qui échoue au \`WHERE\` et les exclut du résultat. Mettre \`o.status = 'PAID'\` dans le \`ON\` préserve bien tous les utilisateurs.

## Anti-join (trouver les absents)

Pour lister les utilisateurs sans aucune commande, \`WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.id)\` exprime clairement l'intention et évite les duplications si une relation est 1-N.`,
        },
        {
          id: 'sql-5',
          question: 'À quoi servent les Window Functions et les CTE par rapport à GROUP BY ?',
          i18n: { en: { question: 'What are Window Functions and CTEs used for compared to GROUP BY?' } },
          answer:
            '`GROUP BY` agrège plusieurs lignes en une seule et fait disparaître le détail. Une **Window Function** (`ROW_NUMBER()`, `RANK()`, `SUM() OVER (...)`, `LAG()`) calcule une agrégation ou un classement sur une fenêtre (`PARTITION BY ... ORDER BY ...`) **tout en conservant chaque ligne individuelle**.\n\nUne **CTE** (`WITH ... AS (...)`) nomme une sous-requête temporaire pour rendre lisible un traitement en plusieurs étapes ou écrire une requête **récursive** (arborescence de catégories ou d\'organigramme).',
          code: `WITH ranked AS (
  SELECT
    customer_id,
    id AS order_id,
    total,
    ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY created_at DESC) AS rn
  FROM orders
)
SELECT customer_id, order_id, total
FROM ranked
WHERE rn <= 3;`,
          language: 'sql',
          deepDive: `# \`ROW_NUMBER()\` vs \`RANK()\` vs \`DENSE_RANK()\`

Pour les scores \`100, 100, 90\` :
- \`ROW_NUMBER()\` : \`1, 2, 3\` (strictement unique)
- \`RANK()\` : \`1, 1, 3\` (saute le rang 2)
- \`DENSE_RANK()\` : \`1, 1, 2\` (sans trou)

## CTE et matérialisation (PostgreSQL 12+)

Depuis PostgreSQL 12, une CTE non récursive référencée une seule fois est automatiquement inlinée par le planificateur, ce qui permet de profiter des index des tables sous-jacentes.`,
        },
        {
          id: 'sql-4',
          question: 'Quelle différence entre EXISTS et IN (notamment face aux valeurs NULL) ?',
          i18n: { en: { question: 'What is the difference between EXISTS and IN, especially with NULL values?' } },
          answer:
            '`EXISTS` s\'arrête dès qu\'une première ligne correspondante est trouvée (court-circuit *semi-join*), ce qui le rend performant quand la sous-requête est volumineuse et indexée sur la colonne de jointure.\n\nSurtout, **`NOT IN` a un piège célèbre avec `NULL`** : en logique trivaluée SQL, si la sous-requête retourne ne serait-ce qu\'une valeur `NULL`, `x NOT IN (1, 2, NULL)` s\'évalue à `UNKNOWN` et la requête ne renvoie **aucune ligne**. Préférez systématiquement **`NOT EXISTS`**.',
          code: `-- Sûr même si archived_orders.order_id peut contenir NULL
SELECT o.id
FROM orders o
WHERE NOT EXISTS (
  SELECT 1 FROM archived_orders a WHERE a.order_id = o.id
);`,
          language: 'sql',
          deepDive: `# Logique trivaluée SQL (\`TRUE / FALSE / UNKNOWN\`)

\`x NOT IN (1, NULL)\` équivaut à \`x <> 1 AND x <> NULL\`. Comme toute comparaison directe avec \`NULL\` vaut \`UNKNOWN\`, le \`AND\` ne peut jamais être \`TRUE\`. \`NOT EXISTS\` teste l'existence de lignes et ne souffre pas de ce comportement.`,
        },
        {
          id: 'sql-3',
          question: 'Quelle est la différence entre WHERE et HAVING, et dans quel ordre SQL exécute-t-il une requête ?',
          i18n: { en: { question: 'What is the difference between WHERE and HAVING, and in what logical order does SQL evaluate a query?' } },
          answer:
            '`WHERE` filtre les lignes **avant** le regroupement (et peut donc exploiter les index directement) ; `HAVING` filtre les groupes **après** `GROUP BY` sur des fonctions d\'agrégation (`COUNT`, `SUM`, `AVG`).\n\nOrdre logique d\'évaluation : `FROM / JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `DISTINCT` → `ORDER BY` → `LIMIT`. C\'est pour cette raison qu\'un alias défini dans `SELECT` n\'est pas utilisable dans `WHERE`.',
          code: `SELECT customer_id, COUNT(*) AS nb_orders
FROM orders
WHERE status = 'PAID'
GROUP BY customer_id
HAVING COUNT(*) >= 5
ORDER BY nb_orders DESC;`,
          language: 'sql',
          deepDive: `# Réduction précoce du volume

Filtrer dans \`WHERE\` plutôt que \`HAVING\` dès que la condition ne dépend pas d'une agrégation réduit drastiquement le nombre de lignes triées et agrégées en mémoire.`,
        },
      ],
    },
    {
      id: 'db-perf-transactions',
      title: 'Indexation, Optimisation & Transactions',
      i18n: { en: { title: 'Indexing, Optimization & Transactions' } },
      questions: [
        {
          id: 'sql-11',
          question: 'Comment fonctionnent les index B-Tree et l\'ordre des colonnes dans un index composite ?',
          i18n: { en: { question: 'How do B-Tree indexes work and why does column order matter in a composite index?' } },
          answer:
            'Un index **B-Tree** stocke les valeurs triées dans un arbre équilibré (`O(log n)`), permettant les recherches exactes (`=`), par intervalle (`<`, `>`, `BETWEEN`) et les tris (`ORDER BY`). Chaque index accélère les lectures mais ralentit les `INSERT`/`UPDATE`/`DELETE` et consomme de la RAM/disque.\n\nPour un **index composite `(a, b, c)`**, la règle du **préfixe gauche** s\'applique : il sert aux requêtes filtrant sur `(a)`, `(a, b)` ou `(a, b, c)`, mais pas sur `(b)` seul. Placez les colonnes d\'**égalité** (`=`) en premier, puis la colonne de **plage** (`>`, `BETWEEN`) ou de tri en dernier.',
          code: `-- Optimal pour : WHERE tenant_id = ? AND status = ? ORDER BY created_at DESC
CREATE INDEX idx_orders_tenant_status_created
  ON orders (tenant_id, status, created_at DESC);`,
          language: 'sql',
          deepDive: `# Index couvrants et partiels

## Covering Index (\`INCLUDE\`)

En PostgreSQL, \`CREATE INDEX ... ON orders (tenant_id, created_at) INCLUDE (total)\` permet un **Index-Only Scan** sans même lire les pages de la table principale.

## Index partiel

Si 95 % des commandes sont \`COMPLETED\` et que vos workers ne cherchent que les \`PENDING\`, un index partiel \`WHERE status = 'PENDING'\` est minuscule, tient entièrement en cache et ne coûte rien sur les commandes terminées.`,
        },
        {
          id: 'sql-10',
          question: 'Comment analysez-vous une requête SQL lente avec EXPLAIN ANALYZE ?',
          i18n: { en: { question: 'How do you diagnose a slow SQL query using EXPLAIN ANALYZE?' } },
          answer:
            '`EXPLAIN (ANALYZE, BUFFERS)` exécute réellement la requête et affiche le plan choisi par l\'optimiseur ainsi que les temps et pages lues réels.\n\nLes quatre signaux à inspecter en priorité : un **`Seq Scan`** sur une grande table alors qu\'un filtre est sélectif, un écart massif entre `estimated rows` et `actual rows` (statistiques obsolètes → `ANALYZE`), un **`Sort` qui déborde sur disque** (`external merge`), et des **fonctions appliquées sur une colonne indexée** (`WHERE LOWER(email) = ...` empêche l\'usage de l\'index standard).',
          code: `EXPLAIN (ANALYZE, BUFFERS)
SELECT id, total
FROM orders
WHERE customer_id = 42 AND created_at >= now() - interval '30 days';`,
          language: 'sql',
          deepDive: `# Pièges qui neutralisent un index

- **Prédicat non SARGable** : \`WHERE EXTRACT(YEAR FROM created_at) = 2026\` force un scan complet. Réécrivez en \`created_at >= '2026-01-01' AND created_at < '2027-01-01'\`.
- **\`LIKE '%terme'\`** : un wildcard en tête empêche un B-Tree ; utilisez un index trigramme (\`pg_trgm\` + GIN) ou Full-Text Search (\`tsvector\`).
- **Attention en production** : \`EXPLAIN ANALYZE\` exécute vraiment les \`UPDATE\`/\`DELETE\` — enveloppez-les toujours dans \`BEGIN; ... ROLLBACK;\`.`,
        },
        {
          id: 'sql-13',
          question: 'Pourquoi la pagination par OFFSET se dégrade-t-elle et comment fonctionne la pagination par curseur (keyset) ?',
          i18n: { en: { question: 'Why does OFFSET pagination degrade at scale and how does keyset (cursor) pagination work?' } },
          answer:
            'Avec `LIMIT 20 OFFSET 100000`, la base doit tout de même lire et ignorer les 100 000 premières lignes avant d\'en renvoyer 20 : le temps croît linéairement avec la profondeur. De plus, si une ligne est insérée entre deux pages, l\'utilisateur voit des doublons ou manque des éléments.\n\nLa **pagination par curseur (keyset)** filtre directement à partir de la dernière valeur vue (`WHERE (created_at, id) < (:lastDate, :lastId) ORDER BY created_at DESC, id DESC LIMIT 20`), ce qui reste en **`O(log n)`** grâce à l\'index quelle que soit la page.',
          code: `SELECT id, title, created_at
FROM articles
WHERE (created_at, id) < ($1, $2)
ORDER BY created_at DESC, id DESC
LIMIT 20;`,
          language: 'sql',
          deepDive: `# Compromis Keyset vs OFFSET

- **Keyset** : temps constant et stable sous écritures concurrentes, idéal pour les flux infinis, APIs publiques et historiques. Limite : impossible de sauter directement à la "page 47".
- **Tie-breaker obligatoire** : incluez toujours une colonne unique (\`id\`) dans le tuple de comparaison pour éviter de sauter des lignes partageant le même \`created_at\`.`,
        },
        {
          id: 'sql-12',
          question: 'Que garantissent les propriétés ACID et les niveaux d\'isolation des transactions ?',
          i18n: { en: { question: 'What do ACID properties and transaction isolation levels guarantee?' } },
          answer:
            '**ACID** garantit l\'**Atomicité** (tout ou rien), la **Cohérence** (respect des contraintes), l\'**Isolation** (les transactions concurrentes ne se corrompent pas) et la **Durabilité** (les commits survivent à un crash via le WAL).\n\nLes niveaux d\'isolation arbitrent entre sûreté et concurrence :\n- **`READ COMMITTED`** (défaut PostgreSQL) : pas de *dirty reads*, mais une seconde lecture dans la même transaction peut voir de nouvelles données commitées.\n- **`REPEATABLE READ`** : lecture sur un instantané fixe (*MVCC snapshot*), empêche les lectures non répétables.\n- **`SERIALIZABLE`** : équivalent à une exécution séquentielle, peut lever une erreur de sérialisation que l\'application doit réessayer.',
          deepDive: `# MVCC et verrous explicites

## Comment PostgreSQL évite que lecteurs et écrivains se bloquent

Grâce au **MVCC** (*Multi-Version Concurrency Control*), une mise à jour écrit une nouvelle version de ligne plutôt que d'écraser sur place : les lecteurs lisent leur instantané sans bloquer les écrivains.

## Éviter les *Lost Updates*

Pour débiter un solde ou décrémenter un stock en \`READ COMMITTED\`, utilisez soit une mise à jour atomique conditionnelle (\`UPDATE stock SET qty = qty - 1 WHERE id = ? AND qty > 0\`), soit \`SELECT ... FOR UPDATE\`, soit un verrou optimiste (\`version = version + 1\`).`,
        },
      ],
    },
    {
      id: 'db-modeling-ops',
      title: 'Modélisation, NoSQL & Exploitation',
      i18n: { en: { title: 'Modeling, NoSQL & Operations' } },
      questions: [
        {
          id: 'db-1',
          question: 'Comment choisir entre une base relationnelle (SQL) et une base NoSQL (document, clé-valeur, colonnes) ?',
          i18n: { en: { question: 'How do you choose between a relational (SQL) database and a NoSQL store?' } },
          answer:
            'Par défaut, une base **relationnelle** (PostgreSQL) couvre la grande majorité des besoins : relations complexes, intégrité référentielle, transactions ACID, requêtes ad hoc et même stockage semi-structuré via `JSONB` indexé.\n\nOn introduit du **NoSQL** pour un motif d\'accès précis :\n- **Clé-valeur (Redis)** : cache faible latence, sessions, compteurs, rate limiting.\n- **Document (MongoDB)** : agrégats autonomes à schéma évolutif lus/écrits d\'un bloc sans jointures.\n- **Colonnes larges (Cassandra/ScyllaDB)** : très fort débit d\'écriture distribué (télémétrie, séries temporelles) avec requêtes connues à l\'avance.',
          deepDive: `# Penser en motifs d'accès (Access Patterns)

En relationnel, on modélise d'abord les entités et leurs relations (3NF) puis on écrit les requêtes. En NoSQL (DynamoDB, Cassandra), on part **des requêtes exactes** et on dénormalise les données en conséquence : une nouvelle requête imprévue peut imposer de dupliquer ou réécrire une table.`,
        },
        {
          id: 'db-2',
          question: 'Quand faut-il normaliser un schéma relationnel et quand la dénormalisation est-elle justifiée ?',
          i18n: { en: { question: 'When should you normalize a relational schema and when is denormalization justified?' } },
          answer:
            'La **normalisation** (jusqu\'à la 3e forme normale : chaque attribut dépend uniquement de la clé primaire) élimine la redondance et les anomalies de mise à jour : le prix d\'un produit ou le nom d\'une catégorie n\'est stocké qu\'à un seul endroit.\n\nLa **dénormalisation** est justifiée uniquement après mesure (ou pour un besoin d\'historisation métier : copier le prix unitaire sur la ligne de facture pour qu\'un changement de tarif futur ne modifie pas les anciennes factures, ou maintenir un compteur précalculé / vue matérialisée sur un tableau de bord très consulté).',
          deepDive: `# Risques de la dénormalisation prématurée

Dénormaliser trop tôt déplace la charge de cohérence dans le code applicatif : chaque écriture doit mettre à jour plusieurs emplacements de façon transactionnelle sous peine de dérive silencieuse des données.`,
        },
        {
          id: 'db-6',
          question: 'Pourquoi le connection pooling est-il indispensable et comment le dimensionner ?',
          i18n: { en: { question: 'Why is connection pooling required and how do you size a pool properly?' } },
          answer:
            'Ouvrir une connexion TCP + TLS + authentification PostgreSQL coûte plusieurs dizaines de millisecondes et consomme plusieurs Mo de RAM côté serveur. Un **pool de connexions** (HikariCP côté JVM, PgBouncer devant PostgreSQL) maintient des connexions chaudes réutilisées entre les requêtes.\n\nContre-intuitivement, un pool **trop grand dégrade les performances** à cause de la contention CPU et des changements de contexte sur la base. En pratique, dimensionnez petit (souvent 10 à 20 connexions par instance, en veillant à ce que `nb_instances × taille_pool < max_connections` de la base) et placez **PgBouncer** en mode transaction si vous avez de nombreux microservices.',
          deepDive: `# Détecter la saturation du pool

Surveillez \`hikaricp.connections.pending\` et \`hikaricp.connections.acquire\` : des threads qui attendent une connexion indiquent soit des requêtes SQL trop longues, soit des appels réseau exécutés à l'intérieur d'une transaction ouverte.`,
        },
      ],
    },
  ],
};
