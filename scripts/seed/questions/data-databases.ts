import type { InterviewCategory } from '@core/models/interview.models';

export const databasesCategory: InterviewCategory = {
  id: 'databases',
  title: 'Bases de données & SQL',
  color: 'background: var(--mat-sys-tertiary); color: var(--mat-sys-on-tertiary)',
  description: 'Modélisation, contraintes, SQL, index, transactions et stockage',
  i18n: {
    en: {
      title: 'Databases & SQL',
      description: 'Modeling, constraints, SQL, indexes, transactions and storage',
    },
  },
  sections: [
    {
      id: 'db-modeling-ops',
      title: 'Modélisation, Contraintes & Choix de stockage',
      i18n: {
        en: {
          title: 'Modeling, Constraints & Storage Choices',
        },
      },
      questions: [
        {
          id: 'sql-v3-constraints',
          question: 'À quoi servent PRIMARY KEY, FOREIGN KEY, UNIQUE, CHECK et NOT NULL ?',
          i18n: {
            en: {
              question: 'What are primary, foreign, unique, check and not-null constraints for?',
            },
          },
          answer:
            'PRIMARY KEY identifie une ligne, FOREIGN KEY impose une référence existante ou autorise NULL si la colonne est nullable, UNIQUE contrôle les doublons, CHECK refuse FALSE mais accepte UNKNOWN avec NULL, NOT NULL impose la présence. La sémantique de UNIQUE avec NULL dépend du SGBD.',
          example:
            'Une ligne de commande référence une commande existante et sa quantité est strictement positive.',
          code: 'CREATE TABLE order_line (\n  id bigint PRIMARY KEY,\n  order_id bigint NOT NULL REFERENCES orders(id),\n  quantity integer NOT NULL CHECK (quantity > 0),\n  product_id bigint NOT NULL,\n  UNIQUE (order_id, product_id)\n);',
          language: 'sql',
          deepDive:
            'En PostgreSQL, UNIQUE accepte par défaut plusieurs NULL (sauf NULLS NOT DISTINCT). CHECK (quantity > 0) seul accepte NULL ; combinez-le avec NOT NULL. Un CHECK n’est pas un substitut général aux contraintes inter-lignes.',
        },
        {
          id: 'sql-v3-model',
          question: 'Comment modéliser les relations un-à-plusieurs et plusieurs-à-plusieurs ?',
          i18n: {
            en: {
              question: 'How do you model one-to-many and many-to-many relationships?',
            },
          },
          answer:
            'Dans une relation 1-N, la clé étrangère se trouve généralement du côté N. Une relation N-N utilise une table de jonction, avec deux clés étrangères et une contrainte unique ou clé composée. Les contraintes traduisent les règles métier.',
          example:
            'Un client a des commandes ; une commande peut contenir plusieurs produits via order_line, qui porte quantité et prix.',
          deepDive:
            'Choisissez le comportement de suppression selon la conservation historique, pas automatiquement CASCADE. Testez les relations absentes et doublons.',
        },
        {
          id: 'db-2',
          question:
            'Quand faut-il normaliser un schéma relationnel et quand la dénormalisation est-elle justifiée ?',
          i18n: {
            en: {
              question:
                'When should you normalize a relational schema and when is denormalization justified?',
            },
          },
          answer:
            'La normalisation limite les anomalies liées aux dépendances fonctionnelles. 1NF impose des valeurs atomiques selon le modèle ; 2NF exclut les dépendances partielles à une clé candidate composée ; 3NF limite certaines dépendances transitives. La dénormalisation répond à un besoin mesuré ou historique.',
          deepDive:
            "Identifiez d'abord les clés candidates et dépendances fonctionnelles, puis comparez cohérence et coût des lectures. Une contrainte de cohérence ne doit pas être laissée à chaque écran.",
          example:
            'Une ligne de commande référence un produit mais conserve le prix réellement payé : ce dernier est une donnée historique différente du prix catalogue.',
        },
        {
          id: 'db-1',
          question:
            'Comment choisir entre une base relationnelle (SQL) et une base NoSQL (document, clé-valeur, colonnes) ?',
          i18n: {
            en: {
              question: 'How do you choose between a relational (SQL) database and a NoSQL store?',
            },
          },
          answer:
            "Relationnel est adapté aux relations, contraintes et transactions. Document, clé-valeur et wide-column conviennent à des motifs d'accès particuliers. Comparez garanties de cohérence, requêtes, cardinalité, sauvegardes et exploitation. PostgreSQL peut aussi stocker du JSON ; Redis peut servir de cache sans être la source d'autorité.",
          deepDive:
            "NoSQL n'est pas forcément sans schéma ou sans transactions. Décrivez le modèle d'accès et les modes de panne avant de choisir un produit.",
          example:
            'Commande et facture avec contraintes fortes : relationnel ; cache de lecture dérivé : Redis si les mesures le justifient.',
        },
        {
          id: 'db-6',
          question: 'Quand un pool de connexions est-il utile et comment le dimensionner ?',
          i18n: {
            en: { question: 'When is a database connection pool useful and how do you size it?' },
          },
          answer:
            "Un pool réutilise les connexions et impose une borne sur la concurrence vers la base. Trop de connexions peuvent aggraver la contention. Dimensionnez à partir du débit, de la durée des requêtes, de la capacité DB et du nombre d'instances, en réservant une marge d'administration.",
          deepDive:
            'Une tâche ponctuelle peut ouvrir une seule connexion ; une application concurrente gagne souvent à réutiliser un pool. Un proxy transactionnel comme PgBouncer impose des contraintes de session. Mesurez attente d’acquisition, durée des transactions et capacité DB.',
          example:
            "Si les requêtes attendent longtemps une connexion, inspectez d'abord la durée des transactions plutôt que doubler le pool.",
        },
        {
          id: 'sql-v4-migration-restore',
          question:
            'Comment ajouter une colonne obligatoire à une grande table sans casser une ancienne version de l’application ?',
          i18n: {
            en: {
              question:
                'How do you add a required column to a large table without breaking older application versions?',
            },
          },
          answer:
            'Déployez une extension compatible : colonne nullable, code capable de lire l’ancien schéma puis écriture de la nouvelle valeur, backfill par lots, validation, et contrainte seulement après vérification de tous les producteurs. Retirez les anciennes voies après la transition.',
          example:
            'Ajouter external_ref à orders, renseigner les valeurs historiques à partir de la source autorisée, vérifier les NULL puis imposer la contrainte.',
          deepDive:
            'Testez durée des verrous et restauration d’une sauvegarde sur une base isolée (pg_dump/pg_restore pour une sauvegarde logique). Le rollback applicatif doit rester compatible avec le schéma évolué.',
          language: 'sql',
          code: '-- Étapes dans des migrations distinctes, après validation du plan de verrous.\nALTER TABLE orders ADD COLUMN external_ref text;\n-- Backfill vérifié et déploiement des producteurs compatibles, puis :\nALTER TABLE orders ADD CONSTRAINT orders_ref_present\n  CHECK (external_ref IS NOT NULL) NOT VALID;\nALTER TABLE orders VALIDATE CONSTRAINT orders_ref_present;\nALTER TABLE orders ALTER COLUMN external_ref SET NOT NULL;',
        },
      ],
    },
    {
      id: 'db-sql-queries',
      title: 'Requêtes SQL',
      i18n: {
        en: {
          title: 'SQL Queries',
        },
      },
      questions: [
        {
          id: 'sql-v3-null',
          question: 'Comment SQL traite-t-il NULL dans les comparaisons et agrégations ?',
          i18n: {
            en: {
              question: 'How does SQL handle NULL in comparisons and aggregates?',
            },
          },
          answer:
            'NULL représente une valeur absente/inconnue. Une comparaison ordinaire avec NULL produit UNKNOWN ; utilisez IS NULL. WHERE ne conserve que TRUE. La plupart des agrégats ignorent NULL, tandis que COUNT(*) compte toutes les lignes.',
          example: 'Pour les valeurs 10, NULL, 20, COUNT(value)=2, COUNT(*)=3 et AVG(value)=15.',
          code: 'SELECT COUNT(*) AS all_rows, COUNT(v) AS present,\n       AVG(v) AS average\nFROM (VALUES (10), (NULL), (20)) AS t(v);',
          language: 'sql',
          deepDive:
            'COALESCE peut combler les valeurs absentes, mais substituer zéro à une absence change le sens du résultat. Précisez la règle métier.',
        },
        {
          id: 'sql-3',
          question:
            'Quelle est la différence entre WHERE et HAVING, et dans quel ordre SQL exécute-t-il une requête ?',
          i18n: {
            en: {
              question:
                'What is the difference between WHERE and HAVING, and in what logical order does SQL evaluate a query?',
            },
          },
          answer:
            "WHERE filtre les lignes avant le regroupement logique. HAVING filtre les groupes après agrégation. Le SELECT définit les valeurs de sortie ; DISTINCT, ORDER BY et LIMIT suivent logiquement. L'optimiseur peut choisir un ordre physique différent.",
          code: "SELECT customer_id, COUNT(*) AS nb_orders\nFROM orders\nWHERE status = 'PAID'\nGROUP BY customer_id\nHAVING COUNT(*) >= 5\nORDER BY nb_orders DESC;",
          language: 'sql',
          deepDive:
            "COUNT(*) compte les lignes ; COUNT(colonne) ignore les NULL. Vérifiez les résultats sur quelques lignes avant d'examiner le plan.",
          example:
            'Sélectionner les commandes PAID, compter par client, puis retenir les clients avec au moins cinq commandes.',
        },
        {
          id: 'sql-1',
          question: 'Quelles différences entre INNER JOIN, LEFT JOIN, FULL JOIN et CROSS JOIN ?',
          i18n: {
            en: {
              question:
                'What are the differences between INNER JOIN, LEFT JOIN, FULL JOIN, and CROSS JOIN?',
            },
          },
          answer:
            "INNER JOIN conserve les lignes appariées. LEFT JOIN conserve aussi les lignes de gauche non appariées avec NULL à droite ; FULL OUTER JOIN fait de même des deux côtés. CROSS JOIN forme toutes les combinaisons. Un filtre WHERE rejetant les NULL peut annuler l'effet externe d'une jointure.",
          code: "SELECT u.id, u.email, o.total\nFROM users u\nLEFT JOIN orders o\n  ON o.user_id = u.id AND o.status = 'PAID';",
          language: 'sql',
          deepDive:
            'Testez un utilisateur sans commande et un autre avec deux commandes. Un LEFT JOIN peut produire plusieurs lignes par utilisateur.',
          example:
            'Pour tous les utilisateurs et leurs commandes payées, placez le filtre de statut dans ON plutôt que dans WHERE.',
        },
        {
          id: 'sql-4',
          question: 'Quelle différence entre EXISTS et IN (notamment face aux valeurs NULL) ?',
          i18n: {
            en: {
              question:
                'What is the difference between EXISTS and IN, especially with NULL values?',
            },
          },
          answer:
            "IN compare à un ensemble de valeurs ; EXISTS teste la présence d'au moins une ligne correspondante. Avec NOT IN et une valeur NULL, un élément non correspondant donne UNKNOWN, qui ne passe pas WHERE. NOT EXISTS permet généralement d'exprimer un anti-join, avec des sémantiques NULL à vérifier.",
          code: '-- Sûr même si archived_orders.order_id peut contenir NULL\nSELECT o.id\nFROM orders o\nWHERE NOT EXISTS (\n  SELECT 1 FROM archived_orders a WHERE a.order_id = o.id\n);',
          language: 'sql',
          deepDive:
            "Le plan peut transformer IN/EXISTS en semi-join ou anti-join. Ne supposez pas l'ordre physique ni un gain de performance sans EXPLAIN.",
          example: '2 NOT IN (1, NULL) vaut UNKNOWN ; 1 NOT IN (1, NULL) vaut FALSE.',
        },
        {
          id: 'sql-5',
          question: 'À quoi servent les Window Functions et les CTE par rapport à GROUP BY ?',
          i18n: {
            en: {
              question: 'What are Window Functions and CTEs used for compared to GROUP BY?',
            },
          },
          answer:
            'GROUP BY produit une ligne par groupe. Les fonctions de fenêtre calculent un résultat par ligne sur une partition et un ordre. Une CTE nomme une relation intermédiaire, récursive si nécessaire. Sous PostgreSQL, une CTE non récursive sans effets de bord peut être intégrée au plan.',
          code: 'WITH ranked AS (\n  SELECT customer_id, id, total,\n         ROW_NUMBER() OVER (\n           PARTITION BY customer_id ORDER BY created_at DESC, id DESC\n         ) AS rn\n  FROM orders\n)\nSELECT * FROM ranked WHERE rn <= 3;',
          language: 'sql',
          deepDive:
            'Ajoutez un identifiant unique au tri si les dates peuvent être égales. Comparez ROW_NUMBER, RANK, DENSE_RANK et EXPLAIN avec MATERIALIZED/NOT MATERIALIZED.',
          example: 'Classer les commandes par client et date avec ROW_NUMBER, puis garder rn <= 3.',
        },
        {
          id: 'sql-v4-zero-count',
          question:
            'Comment compter les commandes payées par client, y compris les clients sans commande ?',
          i18n: {
            en: {
              question:
                'Write a query that counts paid orders per customer, including customers with none.',
            },
          },
          answer:
            "Utilisez une LEFT JOIN depuis customers. Appliquez status = 'PAID' dans ON, puis comptez l’identifiant non nullable de la commande avec COUNT(o.id). Le filtre demeure spécifique aux commandes et les clients sans correspondance restent présents.",
          example:
            'Si A a deux commandes payées, B aucune et C une, les compteurs attendus sont A=2, B=0, C=1. Une commande sans client ne doit être attribuée à personne.',
          deepDive:
            'COUNT(*) retournerait 1 pour un client sans commande à cause de la ligne complétée par NULL. Un filtre status dans WHERE ferait disparaître ces clients.',
          language: 'sql',
          code: "SELECT c.id, COUNT(o.id) AS paid_orders\nFROM customers c\nLEFT JOIN orders o\n  ON o.customer_id = c.id AND o.status = 'PAID'\nGROUP BY c.id\nORDER BY c.id;",
        },
      ],
    },
    {
      id: 'db-perf-transactions',
      title: 'Indexation, Transactions & Exploitation',
      i18n: {
        en: {
          title: 'Indexes, Transactions & Operations',
        },
      },
      questions: [
        {
          id: 'sql-11',
          question:
            "Comment fonctionnent les index B-Tree et l'ordre des colonnes dans un index composite ?",
          i18n: {
            en: {
              question:
                'How do B-Tree indexes work and why does column order matter in a composite index?',
            },
          },
          answer:
            "Un index B-tree facilite les comparaisons d'égalité, plages et certains tris. Avec (a,b,c), les contraintes sur les premières colonnes bornent habituellement la partie parcourue. PostgreSQL récent peut utiliser les colonnes non initiales, notamment via skip scan. Un index accélère certains accès mais coûte stockage et maintenance.",
          code: '-- Optimal pour : WHERE tenant_id = ? AND status = ? ORDER BY created_at DESC\nCREATE INDEX idx_orders_tenant_status_created\n  ON orders (tenant_id, status, created_at DESC);',
          language: 'sql',
          deepDive:
            'INCLUDE rend un index couvrant possible mais un index-only scan peut encore consulter le tas pour la visibilité MVCC. Un index partiel exige un prédicat compatible. Vérifiez avec EXPLAIN.',
          example:
            "Pour commandes d'un client, statut fixé et dates récentes, (customer_id,status,created_at) peut éviter un tri coûteux.",
        },
        {
          id: 'sql-10',
          question: 'Comment analysez-vous une requête SQL lente avec EXPLAIN ANALYZE ?',
          i18n: {
            en: {
              question: 'How do you diagnose a slow SQL query using EXPLAIN ANALYZE?',
            },
          },
          answer:
            'EXPLAIN montre le plan estimé ; ANALYZE exécute la requête et fournit les mesures réelles. Comparez estimations et cardinalités, boucles, temps, buffers, tris et lectures. Un Seq Scan peut être optimal si la requête lit une grande partie de la table.',
          code: "EXPLAIN (ANALYZE, BUFFERS)\nSELECT id, total\nFROM orders\nWHERE customer_id = 42 AND created_at >= now() - interval '30 days';",
          language: 'sql',
          deepDive:
            'Lisez le sous-plan le plus coûteux et mesurez à nouveau après correction. EXPLAIN ANALYZE exécute réellement les mutations ; utilisez une base de test, pas une commande destructrice en production.',
          example:
            "Une requête LOWER(email) peut utiliser un index d'expression approprié ; un index simple sur email ne suffit pas nécessairement.",
        },
        {
          id: 'sql-12',
          question:
            "Que garantissent les propriétés ACID et les niveaux d'isolation des transactions ?",
          i18n: {
            en: {
              question: 'What do ACID properties and transaction isolation levels guarantee?',
            },
          },
          answer:
            "ACID décrit atomicité, préservation des invariants, isolation et durabilité selon la configuration. En PostgreSQL Read Committed utilise un snapshot par commande ; Repeatable Read stabilise l'instantané mais permet certaines anomalies de sérialisation ; Serializable peut refuser une transaction et exige un retry complet.",
          deepDive:
            'Pour un stock, utilisez UPDATE conditionnel ou verrou de ligne. Pour version optimiste, le WHERE doit comparer la version attendue ; une simple incrémentation ne détecte pas le conflit.',
          example:
            'Deux transactions vérifient indépendamment un invariant puis modifient des lignes distinctes : write skew possible en isolation snapshot.',
        },
        {
          id: 'sql-v3-lock',
          question: 'Quand utiliser un verrou pessimiste ou un contrôle optimiste ?',
          i18n: {
            en: {
              question: 'When should you use pessimistic locking or optimistic concurrency?',
            },
          },
          answer:
            "SELECT FOR UPDATE verrouille les lignes sélectionnées dans la transaction ; le contrôle optimiste compare une version lors de l'écriture, sans tenir un verrou utilisateur pendant la réflexion. Choisissez selon durée, contention et invariant.",
          example:
            'Modifier un profil par version attendue évite la perte de mise à jour ; réserver un stock peut utiliser UPDATE conditionnel.',
          code: 'UPDATE profiles SET display_name = $1, version = version + 1\nWHERE id = $2 AND version = $3\nRETURNING version;',
          language: 'sql',
          deepDive:
            'Si UPDATE ne modifie aucune ligne, traitez le conflit. Les verrous sont locaux à la base/transaction et peuvent créer des deadlocks ; ordonnez les acquisitions.',
        },
        {
          id: 'sql-v3-mvcc',
          question:
            'Comment MVCC, VACUUM et la gestion des deadlocks fonctionnent-ils dans PostgreSQL ?',
          i18n: {
            en: {
              question: 'How do MVCC, VACUUM, and deadlocks work in PostgreSQL?',
            },
          },
          answer:
            "MVCC conserve plusieurs versions de lignes afin que les transactions voient un instantané cohérent. VACUUM retire les versions mortes quand elles ne sont plus nécessaires et maintient des métadonnées de visibilité. Un deadlock est un cycle d'attente de verrous ; PostgreSQL annule une transaction.",
          example:
            'Une transaction ouverte longtemps peut empêcher le nettoyage de versions devenues obsolètes.',
          deepDive:
            "Surveillez les transactions longues, bloat et autovacuum. Après deadlock (40P01) ou échec de sérialisation (40001), réessayez toute transaction uniquement si l'opération est sûre.",
        },
        {
          id: 'sql-13',
          question:
            'Pourquoi la pagination par OFFSET se dégrade-t-elle et comment fonctionne la pagination par curseur (keyset) ?',
          i18n: {
            en: {
              question:
                'Why does OFFSET pagination degrade at scale and how does keyset (cursor) pagination work?',
            },
          },
          answer:
            'OFFSET impose de parcourir les éléments précédents. Keyset reprend après une clé de tri unique et stable, avec index compatible. Le coût comprend la recherche plus les lignes de la page, souvent O(log n + k). Une clé ou un filtre modifié pendant la navigation peut encore créer des omissions.',
          code: 'SELECT id, title, created_at\nFROM articles\nWHERE (created_at, id) < ($1, $2)\nORDER BY created_at DESC, id DESC\nLIMIT 20;',
          language: 'sql',
          deepDive:
            'Testez les dates identiques, les suppressions et insertions. Si la navigation doit refléter un instantané strict, ajoutez une stratégie de snapshot plutôt que promettre la stabilité absolue.',
          example:
            'Trier par created_at DESC,id DESC et reprendre avec le tuple de la dernière ligne.',
        },
        {
          id: 'sql-v4-plan-lab',
          question:
            'Une requête filtrée puis triée reste lente malgré un index : que vérifiez-vous dans son plan ?',
          i18n: {
            en: {
              question:
                'A filtered and sorted query remains slow despite an index: what do you inspect in its plan?',
            },
          },
          answer:
            'Comparez les lignes estimées et réelles, les boucles, les conditions d’index, le tri, les lectures et la sélectivité avec EXPLAIN (ANALYZE, BUFFERS) sur un environnement représentatif. Un index peut être ignoré si le scan séquentiel est estimé moins coûteux.',
          example:
            'Pour WHERE customer_id = 1 ORDER BY created_at DESC, essayez un index (customer_id, created_at DESC, id DESC) si le tri final utilise aussi id. Vérifiez le plan et la durée.',
          deepDive:
            'Un index n’est pas automatiquement préférable avec peu de lignes. Examinez statistiques, volume réellement retourné et coût des écritures avant d’ajouter ou de supprimer un index.',
          language: 'sql',
          code: '-- Sur une base de test représentative :\nEXPLAIN (ANALYZE, BUFFERS)\nSELECT id, created_at\nFROM orders\nWHERE customer_id = 1\nORDER BY created_at DESC, id DESC\nLIMIT 20;',
        },
      ],
    },
  ],
};
