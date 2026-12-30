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
            "## Les invariants survivent à toutes les voies d'écriture\n\nUne clé primaire associe unicité et non-nullité. Une clé étrangère empêche une référence vers une ligne inexistante, mais accepte généralement une valeur NULL si la colonne n'est pas `NOT NULL`. `CHECK (amount > 0)` accepte aussi une expression UNKNOWN en PostgreSQL ; sans `NOT NULL`, NULL peut passer. `UNIQUE` autorise normalement plusieurs NULL ; `NULLS NOT DISTINCT` change cette convention dans les versions compatibles.\n\n```sql\nCREATE TABLE booking (\n  id bigint PRIMARY KEY,\n  event_id bigint NOT NULL REFERENCES event(id),\n  seat text NOT NULL,\n  UNIQUE (event_id, seat)\n);\n```\n\nDeux requêtes concurrentes peuvent toutes deux constater qu'un siège est libre ; seule la contrainte d'unicité décide définitivement entre deux insertions. Une vérification préalable peut améliorer le message utilisateur mais ne remplace jamais l'invariant DB. Une clé étrangère référence une clé éligible ; PostgreSQL ne crée pas automatiquement un index sur le côté référençant. Choisissez les actions de suppression et les index d'après le domaine.\n\n[Référence](https://www.postgresql.org/docs/current/ddl-constraints.html)",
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
            "## Cardinalité et durée de vie\n\n`customer(id)` et `orders(id, customer_id)` représentent une relation 1-N avec l'identité du client dans la commande. `order_item(order_id, product_id, quantity, unit_price)` représente une association N-N qui porte ses propres données métier. Une clé composite `(order_id, product_id)` n'est adaptée que si un produit ne peut apparaître qu'une fois par commande ; sinon choisissez une identité de ligne et les contraintes appropriées.\n\nLe prix payé appartient à la ligne historique, il ne doit pas être recalculé en lisant le prix actuel du produit. Une commande et un client ont des cycles de vie distincts : supprimer un compte ne doit pas forcément supprimer les factures. `ON DELETE CASCADE` se justifie plutôt pour un enfant strictement dépendant dont l'historique n'est pas requis.\n\nTestez les deux directions : client sans commande, commande orpheline, produit partagé, deux lignes identiques. Modéliser l'intégrité en base évite de répéter les mêmes contrôles dans chaque API et import.\n\n[Référence](https://www.postgresql.org/docs/current/ddl-constraints.html)",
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
            'La normalisation limite les anomalies de mise à jour liées aux dépendances fonctionnelles. 1NF impose des valeurs atomiques selon le modèle ; 2NF exclut les dépendances partielles à une clé candidate composée ; 3NF limite certaines dépendances transitives. Dénormalisez seulement avec une stratégie de cohérence et un gain mesuré.',
          deepDive:
            "## Partir des dépendances fonctionnelles\n\nImaginez une table `(order_id, product_id, customer_email, product_name, quantity)`. Le nom produit dépend de `product_id`, le client de `order_id`, la quantité de la paire. Stocker ces informations sur chaque ligne entraîne des anomalies de mise à jour : changer un libellé pourrait toucher des milliers de lignes sans cohérence garantie.\n\nEn séparant commandes, produits et lignes, on exprime les différentes identités et contraintes. La 2NF évite les dépendances d'un attribut non-clé à une partie d'une clé candidate ; la 3NF réduit les dépendances transitives problématiques (formellement, pour une dépendance non triviale X→A, X doit être une superclé ou A un attribut premier). Ce sont des règles de modèle, pas des objectifs de nombre de tables.\n\nUne dénormalisation peut être utile pour un agrégat de lecture très demandé ou pour conserver une donnée historique. Définissez alors source de vérité, délai de mise à jour, reconstruction et contrôle des écarts. Mesurez la requête intégrée avant d'ajouter un cache ou une copie.\n\n[Référence](https://www.postgresql.org/docs/current/ddl-constraints.html)",
          example:
            'Calculer le montant total depuis order_line évite de stocker la même donnée deux fois. Si les lectures massives le justifient, conserver aussi orders.total impose de maintenir cet agrégat lors de chaque changement de ligne.',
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
            "## Les garanties comptent plus que l'étiquette\n\nUne application de billetterie a besoin d'une contrainte unique par siège, de transactions et de lectures fiables. Un stockage relationnel constitue un point de départ naturel ; PostgreSQL sait également indexer des données semi-structurées JSONB. Un document peut être approprié si un agrégat évolue indépendamment et se lit presque toujours en entier. Un KV peut accélérer une lecture par clé, mais la fraîcheur et la perte d'une valeur doivent être acceptables.\n\nComparez les modèles sur les opérations réelles : requête par propriétaire, pagination, mises à jour concurrentes, index, taille des résultats, partitionnement, reprise et coût d'administration. Certaines bases documentaires offrent des transactions, certaines bases relationnelles proposent réplication et partitionnement : ne concluez pas « NoSQL = pas de transactions ».\n\nEn entretien, proposez une base principale avant d'introduire plusieurs stockages. Un cache Redis peut être reconstruit après une panne ; une réservation ne doit pas reposer uniquement sur ce cache si l'intégrité durable est attendue.\n\n[Référence](https://www.postgresql.org/docs/current/)",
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
            "## Budgéter les connexions globalement\n\nUne connexion représente des ressources et un état de session. Son ouverture peut coûter DNS, TCP/TLS et authentification ; un pool permet sa réutilisation et limite la concurrence. Avec 4 réplicas d'un service configurés à 30 connexions, la demande théorique vaut 120 connexions, sans compter les migrations, autres services ni les accès d'administration. Elle doit être compatible avec les limites serveur et la charge.\n\nSi le temps d'attente d'acquisition augmente, observez les connexions occupées, la durée des transactions, les requêtes lentes et la saturation CPU/I/O. Une connexion gardée pendant un long appel réseau peut réduire le débit global. Augmenter le pool peut aggraver la contention. Configurez délai d'acquisition, timeouts SQL et durée de vie selon l'infrastructure.\n\nLe pooling transactionnel peut modifier les garanties de session (état temporaire, paramètres de session et prepared statements selon le produit/configuration). Éprouvez les options réellement utilisées. Les virtual threads du client n'augmentent pas la capacité disponible de la base.\n\n[Référence](https://www.postgresql.org/docs/current/runtime-config-connection.html)",
          example:
            'Une base autorise 100 connexions et 20 sont réservées à d’autres usages ; cinq instances identiques ne peuvent pas chacune ouvrir 40 connexions. Avec un budget maximal de 80, une répartition égale permet au plus 16 par instance, sous réserve de mesurer saturation et attente.',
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
            "## Déployer sans hypothèse sur l'ordre des versions\n\nUne application ancienne ignore `external_ref`. Ajouter immédiatement une colonne obligatoire sans valeur compatible ferait échouer ses INSERT. Ajoutez d'abord la colonne nullable, déployez des lecteurs capables d'interpréter absence et présence, puis actualisez les producteurs pour écrire la nouvelle valeur. Faites le backfill des lignes existantes en lots bornés, avec reprise et mesures de charge.\n\nAprès validation des producteurs et contrôle des NULL, appliquez la contrainte. En PostgreSQL, une contrainte CHECK NOT VALID suivie de VALIDATE peut aider à séparer les étapes de validation ; étudiez les verrous et le comportement de la version cible avant `SET NOT NULL`, même pour une commande rapide. Un changement de DDL peut prendre un verrou exclusif et attendre une transaction longue.\n\nSauvegardez avant l'opération et testez la restauration sur une base isolée (données, contraintes, rôles selon la méthode). Le rollback applicatif n'implique pas l'annulation automatique du schéma : gardez les versions de lecture/écriture compatibles jusqu'à ce que le trafic ancien ne revienne plus.\n\n[Référence](https://www.postgresql.org/docs/current/ddl-constraints.html)",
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
            "## Trois valeurs logiques\n\n```sql\nSELECT 1 = NULL AS a, NULL IS NULL AS b,\n       NULL IS NOT DISTINCT FROM NULL AS c;\n-- a: NULL (UNKNOWN), b: true, c: true\n```\n\nUne clause WHERE ne retient que TRUE ; UNKNOWN et FALSE sont éliminés. NOT UNKNOWN reste UNKNOWN. Dans une jointure externe, la partie sans correspondance produit des NULL artificiels ; dans une contrainte CHECK, une expression UNKNOWN n'est pas nécessairement refusée. Une valeur NULL n'équivaut ni à zéro ni à une chaîne vide.\n\n`COUNT(*)` compte les lignes, `COUNT(colonne)` les valeurs non nulles ; `SUM` et `AVG` ignorent généralement NULL, mais un agrégat sans ligne peut renvoyer NULL. Pour une facture, `COALESCE(discount,0)` est pertinent seulement si absence signifie explicitement aucune remise. Sinon il masque un renseignement manquant.\n\n**Relance :** pourquoi `WHERE NOT (status = 'PAID')` n'affiche pas les statuts NULL ? Parce que le résultat reste UNKNOWN. Si le métier demande de les inclure, écrivez un prédicat explicite, puis testez les cas NULL.\n\n[Référence](https://www.postgresql.org/docs/current/sql-select.htm)",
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
            "## Filtrer avant ou après le regroupement\n\nDans un raisonnement logique, FROM et les jointures forment les lignes candidates, WHERE les filtre, GROUP BY les regroupe, HAVING filtre les groupes, SELECT calcule la projection et ORDER BY/LIMIT sélectionnent l'ordre et la page. Cet ordre explique pourquoi `HAVING COUNT(*) >= 3` est valide, mais un agrégat dans WHERE ne l'est pas à ce niveau de requête. Le planificateur peut réorganiser physiquement les opérations équivalentes.\n\n```sql\nSELECT customer_id, COUNT(*) AS n\nFROM orders\nWHERE status = 'PAID'\nGROUP BY customer_id\nHAVING COUNT(*) >= 3\nORDER BY n DESC, customer_id;\n```\n\nUne commande annulée est éliminée avant le comptage. Un client qui ne possède que deux commandes payées est éliminé après. Les alias SELECT ne sont pas généralement utilisables dans WHERE ou HAVING sous PostgreSQL, et les colonnes non agrégées projetées doivent respecter les règles de regroupement.\n\nVérifiez les cardinalités avec un petit jeu connu ; distinguez une mauvaise requête d'un mauvais plan. Un prédicat déplacé arbitrairement peut changer le résultat.\n\n[Référence](https://www.postgresql.org/docs/current/sql-select.htm)",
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
          code: "SELECT c.id, c.name, o.id AS paid_order_id\nFROM customers c\nLEFT JOIN orders o\n  ON o.customer_id = c.id AND o.status = 'PAID';",
          language: 'sql',
          deepDive:
            "## Cardinalité des jointures\n\nSupposez trois clients A, B, C ; A a deux commandes payées, B aucune, C une annulée. Avec `LEFT JOIN orders o ON o.customer_id=c.id AND o.status='PAID'`, A apparaît deux fois, B et C apparaissent une fois avec colonnes commande à NULL. Avec le même filtre en WHERE, B et C disparaissent, y compris si l'on pensait conserver tous les clients.\n\nUne INNER JOIN ne garde que les paires correspondantes ; une FULL OUTER JOIN conserve aussi les lignes non appariées des deux sources. CROSS JOIN forme le produit cartésien ; elle est légitime pour combiner un calendrier et une liste de salles, mais une condition de jointure oubliée peut générer n × m lignes involontaires.\n\nUne relation N-N peut multiplier les montants agrégés. Avant un `SUM`, déterminez la granularité (commande, ligne ou client) et agrégez au bon niveau. La syntaxe JOIN exprime le résultat logique ; le moteur peut choisir nested loop, hash join ou merge join ensuite.\n\n[Référence](https://www.postgresql.org/docs/current/sql-select.htm)",
          example:
            'Conservez tous les clients, même sans commande payée : filtrez o.status dans ON. Cette condition dans WHERE éliminerait les lignes sans correspondance.',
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
            "## Le cas qui piège les anti-jointures\n\n`x IN (1, NULL)` est TRUE pour x=1 et UNKNOWN pour x=2. `x NOT IN (1, NULL)` devient FALSE pour x=1 et UNKNOWN pour x=2. Un seul NULL dans les valeurs d'une sous-requête peut donc faire disparaître toutes les lignes non correspondantes. `NOT EXISTS (SELECT 1 FROM archived a WHERE a.id = o.id)` exprime directement l'absence de correspondance et n'est pas affecté de la même façon par des lignes NULL non correspondantes.\n\nSi l'identifiant de `o` peut lui aussi être NULL, définissez la règle métier souhaitée : la comparaison ordinaire avec NULL ne matche pas, tandis qu'une comparaison `IS NOT DISTINCT FROM` traiterait deux NULL comme équivalents. Pour rechercher la présence d'une ligne, la projection `SELECT 1` suffit.\n\nNe choisissez pas selon une règle magique « EXISTS toujours plus rapide » : le planificateur peut transformer les sous-requêtes en semi-join ou anti-join. Comparez les résultats puis les plans sur les mêmes données et index.\n\n[Référence](https://www.postgresql.org/docs/current/sql-select.htm)",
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
            'GROUP BY agrège pour obtenir une ligne par groupe. Une fonction de fenêtre calcule des résultats par ligne dans une partition, sans regrouper les lignes en une seule ; ORDER BY et le cadre de fenêtre précisent le calcul. Une CTE nomme une relation intermédiaire, qui peut être intégrée au plan par PostgreSQL selon sa forme.',
          code: 'WITH ranked AS (\n  SELECT customer_id, id, total,\n         ROW_NUMBER() OVER (\n           PARTITION BY customer_id ORDER BY created_at DESC, id DESC\n         ) AS rn\n  FROM orders\n)\nSELECT * FROM ranked WHERE rn <= 3;',
          language: 'sql',
          deepDive:
            "## Agréger et conserver le détail\n\nGROUP BY réduit chaque groupe à une ligne. Pour conserver chaque commande et calculer un cumul par client, utilisez une fenêtre : `SUM(total) OVER (PARTITION BY customer_id ORDER BY created_at, id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)`. La clause `ROWS` et le départage par id évitent une ambiguïté lorsque les dates sont identiques. `RANK` laisse des trous après égalité, `DENSE_RANK` non, et `ROW_NUMBER` attribue un rang unique selon le tri.\n\nUne fenêtre est calculée après le filtrage de base ; pour garder les trois premières commandes de chaque client, calculez le rang dans une sous-requête/CTE puis filtrez `rn <= 3` à l'extérieur. Une CTE nomme une relation et clarifie une requête ; les versions modernes de PostgreSQL peuvent intégrer certaines CTE non récursives au plan, contrairement à un comportement systématiquement matérialisé.\n\n**Cas :** si la requête doit inclure tous les ex æquo à la troisième place, `ROW_NUMBER` ne correspond pas au besoin. Choisissez `RANK` ou `DENSE_RANK` selon la définition du classement et testez les égalités.\n\n[Référence](https://www.postgresql.org/docs/current/sql-select.htm)",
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
            "## Démontrer les zéros avec un jeu de données\n\n```sql\nSELECT c.id, COUNT(o.id) AS paid_orders\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\n                  AND o.status = 'PAID'\nGROUP BY c.id\nORDER BY c.id;\n```\n\nPour A avec deux commandes payées, B sans commande et C avec seulement une commande annulée, le résultat est 2, 0, 0. `COUNT(*)` donnerait 1 pour B et C, parce que la LEFT JOIN produit une ligne de substitution. Placer `status='PAID'` dans WHERE ferait disparaître B et C. Les valeurs sont différentes si l'on veut uniquement les clients payeurs : clarifiez le besoin.\n\nSi d'autres tables sont jointes (articles d'une commande), plusieurs lignes d'article peuvent multiplier une commande dans le résultat. Préagrégez par client ou utilisez un DISTINCT adapté au contrat, plutôt que masquer les doublons arbitrairement. Testez également un statut NULL, une commande d'un autre client et les entrées sans commandes.\n\n[Référence](https://www.postgresql.org/docs/current/sql-select.htm)",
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
            'Un B-tree facilite égalités, recherches par plages et parfois tris. Avec (a,b,c), les égalités sur les colonnes initiales puis une plage sur la première colonne sans égalité bornent généralement le scan. PostgreSQL 18 a introduit skip scan pour certains cas sans égalité initiale. Un index a un coût d’écriture et de stockage.',
          code: "-- À mesurer pour ce filtre et ce tri :\n-- WHERE customer_id = $1 AND status = 'PAID'\n-- ORDER BY created_at DESC, id DESC\nCREATE INDEX idx_orders_customer_status_created\n  ON orders (customer_id, status, created_at DESC, id DESC);",
          language: 'sql',
          deepDive:
            "## Dessiner l'index depuis le motif d'accès\n\nPour `WHERE customer_id = $1 AND status = 'PAID' ORDER BY created_at DESC, id DESC LIMIT 20`, un B-tree `(customer_id, status, created_at DESC, id DESC)` suit les égalités puis le tri. Si la requête concerne tous les clients, l'ordre de clés pourrait ne plus être adapté. PostgreSQL récent peut parfois utiliser des colonnes non initiales via skip scan, mais cet accès dépend des données et du coût estimé.\n\nUn index partiel sur les commandes payées est envisageable lorsque le prédicat est stable et compatible avec la requête. `INCLUDE(total)` peut rendre une lecture couvrante ; un index-only scan peut encore visiter le tas si la visibilité de la ligne n'est pas connue via la visibility map. Un index ne fournit pas l'intégralité des données si la projection lit des colonnes absentes.\n\nComparez EXPLAIN et les buffers sur des paramètres réalistes. L'index accélère certaines lectures au prix de stockage, écritures et maintenance. Évitez d'indexer chaque colonne isolément sans charge réelle.\n\n[Référence](https://www.postgresql.org/docs/current/indexes-index-only-scans.html)",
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
            'EXPLAIN montre le plan estimé ; EXPLAIN (ANALYZE, BUFFERS) exécute la requête et fournit les mesures réelles. Comparez cardinalités estimées/réelles, nombre de boucles, temps, lectures et tris. Un Seq Scan peut être optimal si la requête lit une grande partie de la table.',
          code: "EXPLAIN (ANALYZE, BUFFERS)\nSELECT id, total\nFROM orders\nWHERE customer_id = 42 AND created_at >= now() - interval '30 days';",
          language: 'sql',
          deepDive:
            "## Lire le plan de bas en haut\n\n`EXPLAIN` n'exécute normalement pas la requête ; `EXPLAIN (ANALYZE, BUFFERS)` l'exécute et donne les mesures. Les coûts sont des unités internes, pas des millisecondes. Dans un nœud répété, les valeurs actual time et rows sont des moyennes par boucle : inspectez aussi `loops`. Une grande divergence entre lignes estimées et réelles peut conduire à un mauvais choix de jointure ; examinez statistiques, sélectivité et corrélations.\n\nUn Seq Scan n'est pas automatiquement mauvais si beaucoup de lignes sont requises. Une Index Scan filtrant de nombreuses lignes peut néanmoins coûter cher. Les buffers hits/reads, tri en mémoire ou sur disque, conditions d'index et filtres permettent de distinguer I/O, tri et cardinalité. Le critère principal reste la latence sous la charge réelle.\n\nEn environnement de test, mesurez avant/après un seul changement, par exemple un index adapté au tri. Pour une mutation, ANALYZE exécute vraiment l'ordre : évitez de le lancer sur prod. Même un rollback ne garantit pas l'absence d'effets externes ou de consommation de séquences.\n\n[Référence](https://www.postgresql.org/docs/current/using-explain.html)",
          example:
            'Si le plan estime 100 lignes mais en lit 100 000, une mauvaise estimation de sélectivité peut expliquer le choix de jointure. Examinez les statistiques avant de créer un index au hasard.',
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
            'ACID : atomicité (tout ou rien), cohérence (préservation des invariants), isolation et durabilité selon la configuration. En PostgreSQL, Read Committed utilise un instantané par commande ; Repeatable Read stabilise l’instantané mais peut permettre le write skew. Serializable peut rejeter une transaction (40001), à reprendre entièrement.',
          deepDive:
            "## Tester l'invariant, pas seulement la transaction\n\nACID : atomicité de la transaction, cohérence des invariants, isolation selon les garanties choisies, durabilité selon le mode de commit et la configuration. En PostgreSQL Read Committed, chaque commande voit un instantané des écritures confirmées avant son début (avec des règles spécifiques pour les mutations concurrentes). Repeatable Read stabilise la vue, mais une anomalie de type write skew reste possible ; Serializable peut refuser une transaction afin de préserver une exécution équivalente à un ordre sériel.\n\nDeux médecins de garde lisent qu'il y a deux médecins disponibles et chacun marque sa ligne comme indisponible : les écritures sont sur des lignes différentes, pourtant l'invariant « au moins un » est violé sous une isolation snapshot sans autre protection. Une transaction ne suffit pas si l'invariant traverse des lignes. Verrouillez ce qui représente l'invariant ou utilisez Serializable avec gestion de `40001` et retry de toute la transaction.\n\nLes effets externes ne sont pas annulés par un rollback SQL. N'envoyez pas un message irréversible au milieu d'une transaction sous retry sans clé d'idempotence ou mécanisme outbox.\n\n[Référence](https://www.postgresql.org/docs/current/transaction-iso.html)",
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
            "## Deux stratégies pour éviter les écrasements\n\nUn verrou pessimiste (`SELECT ... FOR UPDATE`) réserve les lignes pendant la transaction ; l'autre écrivain attend ou échoue selon les options. Il ne faut pas garder ce verrou pendant qu'un écran attend une décision utilisateur. Un contrôle optimiste expose une version lue puis compare cette version dans la mutation : `UPDATE ... WHERE id=$1 AND version=$2`. Zéro ligne modifiée signale un conflit ou une disparition à traiter selon le contrat.\n\nPour un stock numérique, une mise à jour conditionnelle `SET available = available - 1 WHERE available > 0` peut suffire à préserver l'invariant sans un SELECT préalable ; vérifiez `RETURNING` ou le nombre de lignes mises à jour. Pour une opération répartie sur plusieurs lignes, utilisez une transaction et un ordre d'acquisition déterministe.\n\nÉcrivez un test avec deux connexions et rendez les états explicites : le perdant ne doit pas écraser la valeur gagnante. Un retry aveugle sur une version périmée peut transformer un conflit intentionnel en écrasement. Les verrous sont bornés par la transaction ; ajoutez un budget de temps et gérez les deadlocks.\n\n[Référence](https://www.postgresql.org/docs/current/transaction-iso.html)",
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
            "## Versions visibles et nettoyage\n\nLors d'une mise à jour, PostgreSQL peut créer une nouvelle version de tuple ; un lecteur voit les versions compatibles avec son snapshot. Ce mécanisme réduit certaines attentes entre lectures et écritures, mais les écrivains continuent à se coordonner par verrous. Une vieille transaction encore ouverte peut obliger le moteur à conserver des tuples obsolètes pour son instantané.\n\nVACUUM rend réutilisable l'espace des versions inutiles, maintient des métadonnées de visibilité et participe à la protection contre le wraparound des identifiants de transaction. Il ne réduit pas systématiquement la taille du fichier sur disque ; `VACUUM FULL` réécrit la table et prend un verrou plus lourd. Surveillez autovacuum, âge des transactions, tuples morts et temps I/O.\n\nUn deadlock survient lorsque A attend un verrou détenu par B, qui attend à son tour A. Le moteur détecte le cycle et annule une partie avec `40P01`. Réduisez la durée de transaction et imposez un ordre cohérent des verrous. En cas d'échec de sérialisation (`40001`) ou deadlock, réessayez l'ensemble des opérations DB seulement si leurs effets externes le permettent.\n\n[Référence](https://www.postgresql.org/docs/current/transaction-iso.html)",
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
            "## Le curseur doit représenter le tri complet\n\nUne pagination `OFFSET 100000 LIMIT 20` peut devoir parcourir et écarter un très grand préfixe. Avec un tri stable `(created_at DESC, id DESC)`, un curseur contenant les deux dernières valeurs permet `WHERE (created_at,id) < ($1,$2)` pour la page suivante, avec le même ORDER BY et un index compatible. Utiliser uniquement la date ferait perdre les ex æquo.\n\nLe compteur total peut coûter cher et n'est pas toujours nécessaire pour un fil infini. Renvoyez par exemple 21 lignes, conservez 20 et utilisez la ligne supplémentaire pour établir `hasMore` ; le prochain curseur doit pointer vers la dernière ligne réellement délivrée. Une navigation par numéro de page arbitraire reste plus simple avec OFFSET pour de petites listes.\n\nKeyset ne garantit pas à lui seul un instantané stable : une clé de tri mutable, une suppression ou une insertion entre les appels peut déplacer des lignes. Définissez la temporalité attendue, les valeurs NULL et la direction du tri. Testez dates identiques, changements de filtre et très grandes listes.\n\n[Référence](https://www.postgresql.org/docs/current/sql-select.htm)",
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
            "## Une mesure qui permet de conclure\n\nPour `WHERE customer_id = 1 ORDER BY created_at DESC, id DESC LIMIT 20`, examinez le nombre de lignes pour ce client et la condition d'index. Un index compatible `(customer_id, created_at DESC, id DESC)` peut permettre d'arrêter le parcours après la page sans tri complet. Si un client représente presque toutes les lignes, le plan choisi peut différer pour d'autres paramètres. Ne forcez pas un index comme solution de production.\n\nComparez `EXPLAIN (ANALYZE, BUFFERS)` avec et sans l'index sur une base de test, en conservant mêmes données, paramètres et projection. Lisez actual rows, loops, buffers et le tri (mémoire/disque). Si l'estimation est très éloignée du réel, vérifiez `ANALYZE` et la distribution/corrélation des colonnes. Mesurez plusieurs exécutions, cache chaud et froid si pertinent.\n\nAjoutez un test sur dates identiques : le `id` assure le tri déterministe. Documentez le gain et le coût d'écriture de l'index ; retirez une structure redondante seulement après avoir vérifié les autres requêtes qui l'utilisent.\n\n[Référence](https://www.postgresql.org/docs/current/sql-explain.html)",
          language: 'sql',
          code: '-- Sur une base de test représentative :\nEXPLAIN (ANALYZE, BUFFERS)\nSELECT id, created_at\nFROM orders\nWHERE customer_id = 1\nORDER BY created_at DESC, id DESC\nLIMIT 20;',
        },
      ],
    },
  ],
};
