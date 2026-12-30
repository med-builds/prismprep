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
      title: 'Modélisation et intégrité',
      i18n: { en: { title: 'Modeling and integrity' } },
      questions: [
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
          id: 'db-v8-types',
          question:
            'Comment choisir les types SQL pour identifiants, montants, dates et données structurées ?',
          i18n: {
            en: {
              question:
                'How do you choose SQL types for identifiers, money, time, and structured data?',
            },
          },
          answer:
            'Choisissez des types selon les invariants : bigint ou UUID pour une identité, numeric(p,s) pour les montants décimaux exacts, date pour une date civile, timestamptz pour un instant. JSONB convient aux attributs souples ; ne remplacez pas les colonnes relationnelles nécessaires aux contraintes.',
          example:
            'Une facture stocke 123.45 en numeric(12,2), un code devise séparé et paid_at en timestamptz.',
          code: "CREATE TABLE invoice (\n  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  amount numeric(12,2) NOT NULL CHECK (amount >= 0),\n  currency text NOT NULL CHECK (length(currency) = 3),\n  invoice_date date NOT NULL,\n  paid_at timestamptz,\n  metadata jsonb NOT NULL DEFAULT '{}'::jsonb\n);",
          language: 'sql',
          deepDive:
            "## Le type est une partie du contrat\n\nUn identifiant généré peut être un bigint avec identité SQL ou un UUID si la génération est répartie ; leurs tailles et localités d'index diffèrent. Le choix de `numeric(12,2)` refuse les montants hors précision autorisée et arrondit à l'échelle de la colonne. Pour de la facturation, distinguez cette règle de la règle d'arrondi métier ; un flottant binaire ne représente pas tous les décimaux exactement. Stockez la devise : deux montants de même valeur numérique ne sont pas nécessairement additionnables.\n\n`timestamptz` représente un instant et s'affiche dans le fuseau de session. Il ne conserve pas le nom de fuseau d'origine ; pour un rendez-vous futur en heure locale, le fuseau IANA peut être une donnée distincte. Une date de naissance, elle, ne nécessite aucune heure. JSONB est utile pour des métadonnées variables, mais gardez les identifiants, montants et relations dans des colonnes contraintes.\n\n**Test :** insérez un montant à deux décimales, un instant avec offset et une date civile, puis changez le fuseau de session. Vérifiez que l'instant est identique, que la date civile ne change pas et que l'application ne convertit pas arbitrairement les montants en flottants.\n\n[Référence](https://www.postgresql.org/docs/current/datatype.html)",
        },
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
      ],
    },
    {
      id: 'db-sql-queries',
      title: 'Requêtes et écritures SQL',
      i18n: { en: { title: 'SQL queries and writes' } },
      questions: [
        {
          id: 'db-v8-dml',
          question: 'Quelles différences entre SELECT, INSERT, UPDATE, DELETE et TRUNCATE ?',
          i18n: {
            en: {
              question:
                'What are the differences between SELECT, INSERT, UPDATE, DELETE, and TRUNCATE?',
            },
          },
          answer:
            'SELECT lit, INSERT crée, UPDATE modifie et DELETE retire les lignes sélectionnées. TRUNCATE vide une table sans filtre, avec un verrou fort en PostgreSQL ; son comportement transactionnel dépend du SGBD. RETURNING récupère les lignes effectivement modifiées.',
          example:
            "UPDATE ... WHERE status = 'PENDING' RETURNING id permet de connaître les commandes réellement modifiées.",
          code: "UPDATE orders\nSET status = 'CANCELLED'\nWHERE status = 'PENDING' AND created_at < TIMESTAMPTZ '2026-01-01T00:00:00Z'\nRETURNING id, status;",
          language: 'sql',
          deepDive:
            "## Les commandes SQL n'ont pas le même périmètre\n\nPour lire les commandes en attente, sélectionnez les colonnes requises et un filtre explicite. Pour les clôturer, UPDATE doit conserver le prédicat d'état, même si l'application a déjà chargé la liste. Dans PostgreSQL, RETURNING renvoie les nouvelles valeurs après UPDATE, ce qui évite de relire par une requête séparée. Une absence de ligne signifie que le prédicat n'a pas trouvé de cible ; ce n'est pas automatiquement un succès métier.\n\nDELETE peut filtrer et déclencher les contrôles de clés étrangères et les triggers de suppression. TRUNCATE vide les tables nommées sans condition ligne par ligne, acquiert un verrou ACCESS EXCLUSIVE et possède ses propres triggers. En PostgreSQL il peut être annulé dans une transaction ; ne supposez pas cette propriété portable à tous les moteurs. Un DROP retire l'objet table lui-même, pas seulement ses données.\n\n**Cas :** une tâche de nettoyage doit retirer uniquement des invitations expirées. Exécutez d'abord la requête de sélection en environnement de test et couvrez les états actifs, expirés et NULL. Ne choisissez ni TRUNCATE ni un DELETE sans WHERE pour ce besoin. Un contrôle d'intégrité doit résister aux appels concurrents.\n\n[Référence](https://www.postgresql.org/docs/current/dml.html)",
        },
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
            'Si A a deux commandes payées, B aucune et C une annulée, les compteurs attendus sont A=2, B=0, C=0. Une commande sans client ne doit être attribuée à personne.',
          deepDive:
            "## Démontrer les zéros avec un jeu de données\n\n```sql\nSELECT c.id, COUNT(o.id) AS paid_orders\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\n                  AND o.status = 'PAID'\nGROUP BY c.id\nORDER BY c.id;\n```\n\nPour A avec deux commandes payées, B sans commande et C avec seulement une commande annulée, le résultat est 2, 0, 0. `COUNT(*)` donnerait 1 pour B et C, parce que la LEFT JOIN produit une ligne de substitution. Placer `status='PAID'` dans WHERE ferait disparaître B et C. Les valeurs sont différentes si l'on veut uniquement les clients payeurs : clarifiez le besoin.\n\nSi d'autres tables sont jointes (articles d'une commande), plusieurs lignes d'article peuvent multiplier une commande dans le résultat. Préagrégez par client ou utilisez un DISTINCT adapté au contrat, plutôt que masquer les doublons arbitrairement. Testez également un statut NULL, une commande d'un autre client et les entrées sans commandes.\n\n[Référence](https://www.postgresql.org/docs/current/sql-select.htm)",
          language: 'sql',
          code: "SELECT c.id, COUNT(o.id) AS paid_orders\nFROM customers c\nLEFT JOIN orders o\n  ON o.customer_id = c.id AND o.status = 'PAID'\nGROUP BY c.id\nORDER BY c.id;",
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
          id: 'db-v8-sets',
          question: 'Quand utiliser UNION, UNION ALL, INTERSECT et EXCEPT ?',
          i18n: {
            en: { question: 'When should you use UNION, UNION ALL, INTERSECT, and EXCEPT?' },
          },
          answer:
            'UNION combine des résultats en éliminant les lignes identiques ; UNION ALL conserve les doublons. INTERSECT retient les lignes communes et EXCEPT celles de gauche absentes de droite. Les projections doivent avoir le même nombre de colonnes et des types compatibles.',
          example:
            'Pour savoir quels produits figurent dans les deux listes, utilisez INTERSECT ; pour agréger deux flux indépendants, UNION ALL évite une déduplication non demandée.',
          code: 'WITH a(id) AS (VALUES (1), (1), (2)),\n     b(id) AS (VALUES (2), (3))\nSELECT id FROM a\nUNION\nSELECT id FROM b\nORDER BY id;\n-- 1, 2, 3',
          language: 'sql',
          deepDive:
            "## Combiner des résultats plutôt que des colonnes\n\nUne jointure rapproche des lignes selon une relation et peut ajouter des colonnes ; une opération ensembliste combine deux projections compatibles. Si une source renvoie les identifiants 1, 1, 2 et l'autre 2, 3, UNION ALL comporte cinq lignes et UNION comporte trois identifiants distincts. INTERSECT sans ALL produit 2 et EXCEPT sans ALL produit 1. Les variantes ALL d'INTERSECT et EXCEPT tiennent compte des multiplicités : choisissez suivant le sens de vos données.\n\nSi vous combinez deux flux de transactions dont les identifiants ne sont uniques que par source, ajoutez l'origine. Sinon, deux transactions indépendantes de même valeur pourraient disparaître avec UNION. À l'inverse, si vous calculez un ensemble de comptes ayant accès à un projet, des doublons n'apportent aucune permission supplémentaire. N'utilisez pas DISTINCT pour cacher une erreur de cardinalité.\n\nTestez aussi les valeurs NULL, les sources vides et les doublons dans les deux sources. L'ordre du résultat combiné n'est pas garanti ; ajoutez ORDER BY au résultat global. Avec LIMIT ou ORDER BY propres à une branche, utilisez les parenthèses pertinentes. L'optimiseur choisit les moyens de dédupliquer ; mesurez le coût plutôt que présumer.\n\n[Référence](https://www.postgresql.org/docs/current/queries-union.html)",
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
      ],
    },
    {
      id: 'db-transactions',
      title: 'Transactions et concurrence',
      i18n: { en: { title: 'Transactions and concurrency' } },
      questions: [
        {
          id: 'db-v8-boundary',
          question: 'À quoi servent BEGIN, COMMIT, ROLLBACK et SAVEPOINT ?',
          i18n: { en: { question: 'What are BEGIN, COMMIT, ROLLBACK, and SAVEPOINT used for?' } },
          answer:
            'BEGIN ouvre une transaction explicite ; COMMIT valide l’ensemble, ROLLBACK l’annule. SAVEPOINT permet d’annuler une partie du travail dans la transaction avant de reprendre. Sans transaction explicite, chaque commande autonome s’exécute habituellement dans sa propre transaction.',
          example:
            'Un transfert interne débite et crédite deux comptes dans la même transaction, pas dans deux commits.',
          code: "BEGIN;\nINSERT INTO audit_log(action) VALUES ('import started');\nSAVEPOINT optional_entry;\nINSERT INTO audit_log(action) VALUES ('tentative');\nROLLBACK TO SAVEPOINT optional_entry;\nCOMMIT;\n-- Seule l'entrée \"import started\" est validée.",
          language: 'sql',
          deepDive:
            "## Délimiter la décision métier\n\nSupposons deux comptes et un transfert de 20. Les deux écritures doivent appartenir à une transaction, et les conditions de solde doivent être vérifiées avant validation. Une commande qui échoue dans une transaction PostgreSQL la place normalement en état aborté : un COMMIT ne valide pas les modifications d'avant l'erreur. L'application doit annuler la transaction, ou revenir à un SAVEPOINT créé avant la commande si ce traitement partiel est intentionnel.\n\nSAVEPOINT ne crée pas une transaction indépendante : ROLLBACK du parent annule aussi les étapes postérieures et antérieures au point de sauvegarde. C'est utile dans un import où des lignes invalides peuvent être ignorées selon une politique explicite, mais inadapté si toutes les lignes constituent un seul invariant.\n\nUne transaction ne garantit pas automatiquement l'intégrité sur des lectures et écritures concurrentes ; l'isolation et les prédicats restent nécessaires. Ne maintenez pas les verrous pendant un appel réseau à durée imprévisible. En test, provoquez une erreur sur la deuxième écriture et vérifiez depuis une autre connexion que la première n'a pas été validée. Pour un import partiel, vérifiez que le retour au point de sauvegarde n'efface pas la ligne précédente.\n\n[Référence](https://www.postgresql.org/docs/current/tutorial-transactions.html)",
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
          id: 'db-v8-upsert',
          question:
            'Comment réaliser un upsert atomique en PostgreSQL et éviter une double création ?',
          i18n: {
            en: {
              question:
                'How do you implement an atomic PostgreSQL upsert and prevent duplicate creation?',
            },
          },
          answer:
            'Une contrainte unique définit le conflit. INSERT ... ON CONFLICT DO NOTHING ignore un conflit ciblé ; DO UPDATE permet une mise à jour atomique de la ligne en conflit. RETURNING renvoie les lignes insérées ou mises à jour.',
          example:
            'Une préférence est unique par (user_id, preference_key) ; deux clients peuvent la créer sans produire deux lignes.',
          code: "-- UNIQUE (user_id, preference_key) existe\nINSERT INTO preferences(user_id, preference_key, value)\nVALUES (42, 'theme', 'dark')\nON CONFLICT (user_id, preference_key)\nDO UPDATE SET value = EXCLUDED.value\nRETURNING user_id, preference_key, value;",
          language: 'sql',
          deepDive:
            "## La contrainte décide, pas un SELECT préalable\n\nLe schéma doit exprimer l'identité de l'enregistrement : ici (user_id, preference_key). Un SELECT qui ne trouve aucune ligne suivi d'un INSERT laisse une fenêtre concurrente. Avec une contrainte UNIQUE utilisée comme arbitre, INSERT ON CONFLICT DO UPDATE permet au moteur de résoudre le conflit et d'effectuer l'insertion ou la mise à jour de façon atomique, sauf erreur indépendante. La colonne EXCLUDED donne la valeur proposée par l'insertion.\n\nDO NOTHING convient à la réception d'un événement dont l'identifiant ne doit jamais être appliqué deux fois. En revanche, RETURNING n'inclut pas une ligne ignorée avec cette clause ; sous concurrence, un SELECT séparé peut être nécessaire selon le niveau d'isolation. PostgreSQL 19 ajoute DO SELECT, mais la syntaxe illustrée reste utilisable dans les versions précédentes.\n\nAttention au sens de la mise à jour : remplacer une préférence et incrémenter un compteur ne sont pas la même opération lors d'un retry. Ne réinitialisez pas les champs non fournis. Le test de concurrence doit lancer deux écritures utilisant la même clé, puis vérifier qu'une seule ligne existe et que son contenu respecte le contrat de la dernière écriture confirmée.\n\n[Référence](https://www.postgresql.org/docs/current/sql-insert.html)",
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
            "## Versions visibles et nettoyage\n\nLors d'une mise à jour, PostgreSQL peut créer une nouvelle version de tuple ; un lecteur voit les versions compatibles avec son snapshot. Ce mécanisme réduit certaines attentes entre lectures et écritures, mais les écrivains continuent à se coordonner par verrous. Une vieille transaction encore ouverte peut obliger le moteur à conserver des tuples obsolètes pour son instantané.\n\nVACUUM rend réutilisable l'espace des versions inutiles, maintient des métadonnées de visibilité et participe à la protection contre le wraparound des identifiants de transaction. Il ne réduit pas systématiquement la taille du fichier sur disque ; `VACUUM FULL` réécrit la table et prend un verrou plus lourd. Surveillez autovacuum, âge des transactions, tuples morts et temps I/O.\n\nUn deadlock survient lorsque A attend un verrou détenu par B, qui attend à son tour A. Le moteur détecte le cycle et annule une partie avec `40P01`. Réduisez la durée de transaction et imposez un ordre cohérent des verrous. En cas d'échec de sérialisation (`40001`) ou deadlock, réessayez l'ensemble des opérations DB seulement si leurs effets externes le permettent.\n\n[Référence](https://www.postgresql.org/docs/current/mvcc.html)",
        },
      ],
    },
    {
      id: 'db-perf-transactions',
      title: 'Indexation et performance',
      i18n: { en: { title: 'Indexes and performance' } },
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
            "## Dessiner l'index depuis le motif d'accès\n\nPour `WHERE customer_id = $1 AND status = 'PAID' ORDER BY created_at DESC, id DESC LIMIT 20`, un B-tree `(customer_id, status, created_at DESC, id DESC)` suit les égalités puis le tri. Si la requête concerne tous les clients, l'ordre de clés pourrait ne plus être adapté. PostgreSQL récent peut parfois utiliser des colonnes non initiales via skip scan, mais cet accès dépend des données et du coût estimé.\n\nUn index partiel sur les commandes payées est envisageable lorsque le prédicat est stable et compatible avec la requête. `INCLUDE(total)` peut rendre une lecture couvrante ; un index-only scan peut encore visiter le tas si la visibilité de la ligne n'est pas connue via la visibility map. Un index ne fournit pas l'intégralité des données si la projection lit des colonnes absentes.\n\nComparez EXPLAIN et les buffers sur des paramètres réalistes. L'index accélère certaines lectures au prix de stockage, écritures et maintenance. Évitez d'indexer chaque colonne isolément sans charge réelle.\n\n[Référence](https://www.postgresql.org/docs/current/indexes-multicolumn.html)",
          example:
            "Pour commandes d'un client, statut fixé et dates récentes, (customer_id,status,created_at) peut éviter un tri coûteux.",
        },
        {
          id: 'db-v8-index-types',
          question: 'Comment choisir entre B-tree, GIN et BRIN, et quand créer un index partiel ?',
          i18n: {
            en: {
              question:
                'How do you choose between B-tree, GIN and BRIN, and when should you create a partial index?',
            },
          },
          answer:
            'B-tree convient aux égalités, plages et tris ; GIN à certains opérateurs sur valeurs composites (JSONB, tableaux, recherche textuelle). BRIN résume des plages de blocs pour de grandes tables corrélées à l’ordre physique. Un index partiel ne couvre que les lignes de son prédicat.',
          example:
            'Index GIN sur metadata JSONB pour @> ; index BRIN sur un horodatage corrélé à l’ordre d’insertion pour une grande table d’événements.',
          code: 'CREATE INDEX idx_orders_pending\n  ON orders (created_at, id) WHERE status = \'PENDING\';\nCREATE INDEX idx_invoice_metadata\n  ON invoice USING gin (metadata);\n-- Pour les recherches metadata @> \'{"source":"web"}\'.',
          language: 'sql',
          deepDive:
            "## L'opérateur et la distribution commandent l'index\n\nUn GIN sur JSONB avec classe d'opérateurs appropriée peut accélérer une recherche de présence ou de contenance ; il ne remplace pas un B-tree sur un champ scalaire trié. Les index GIN stockent des associations vers plusieurs lignes et leur maintenance peut peser sur des écritures fréquentes. BRIN stocke des résumés de plages physiques plutôt qu'une entrée par valeur, ce qui est compact pour de très longues séries temporelles. Le moteur vérifie les blocs candidats : un horodatage fortement mélangé dans le tas limite le gain.\n\nUn index partiel sur les commandes en attente évite d'indexer les commandes terminées si elles sont majoritaires. PostgreSQL doit pouvoir déduire que le prédicat de requête implique le prédicat d'index ; toutes les formulations ou requêtes paramétrées ne permettront pas cette déduction.\n\nAvant de créer plusieurs variantes, notez les filtres et le tri de la requête réelle. Sur un échantillon représentatif, utilisez EXPLAIN, puis mesurez écritures et stockage. Testez un filtre absent et un filtre peu sélectif pour éviter de conclure sur la seule requête optimale ; un index inutilisé n'est pas gratuit.\n\n[Référence](https://www.postgresql.org/docs/current/indexes-types.html)",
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
          id: 'db-v8-views',
          question: 'Quelle différence entre une vue SQL, une vue matérialisée et une table ?',
          i18n: {
            en: {
              question:
                'What is the difference between a SQL view, a materialized view, and a table?',
            },
          },
          answer:
            'Une vue ordinaire définit une requête dont le résultat est calculé à la lecture. Une vue matérialisée conserve un résultat physique consultable et indexable mais susceptible d’être périmé. Une table stocke ses propres lignes et reçoit les modifications selon son contrat.',
          example:
            'Un tableau de bord des ventes quotidiennes peut utiliser une vue matérialisée rafraîchie chaque heure si cette fraîcheur suffit.',
          code: "CREATE MATERIALIZED VIEW sales_daily AS\nSELECT order_date, SUM(total) AS amount\nFROM orders WHERE status = 'PAID'\nGROUP BY order_date;\nCREATE UNIQUE INDEX sales_daily_date ON sales_daily (order_date);\nREFRESH MATERIALIZED VIEW CONCURRENTLY sales_daily;",
          language: 'sql',
          deepDive:
            "## Un résultat pré-calculé renonce à la fraîcheur immédiate\n\nUne vue classique rend réutilisable la définition d'une projection ou d'une agrégation ; elle ne promet pas à elle seule une lecture plus rapide. Une vue matérialisée PostgreSQL enregistre le résultat de la requête et ne se met pas à jour automatiquement lorsque les tables sources changent. REFRESH MATERIALIZED VIEW recalcule ce résultat. Un index unique portant sur des colonnes et couvrant toutes les lignes, avec une vue déjà peuplée, permet sous conditions un rafraîchissement concurrent sans bloquer les lectures de la même façon.\n\nPour le chiffre d'affaires quotidien, une vue matérialisée peut réduire le coût des calculs répétés, mais une vente récente ne sera visible qu'après rafraîchissement. Documentez cet écart dans le contrat, assurez-vous qu'un rafraîchissement échoué est observable et conservez la possibilité de reconstruire le résultat à partir de la source.\n\nNe remplacez pas une requête simple par une vue matérialisée par réflexe. Mesurez le coût de lecture, le volume, la fréquence de rafraîchissement et les écritures. Testez la différence de résultat avant/après l'ajout d'une commande puis après le rafraîchissement. Séparez enfin une projection publique des données internes : une vue ne constitue pas à elle seule une politique complète d'autorisation.\n\n[Référence](https://www.postgresql.org/docs/current/rules-materializedviews.html)",
        },
      ],
    },
    {
      id: 'db-reliability',
      title: 'Exploitation et fiabilité',
      i18n: { en: { title: 'Operations and reliability' } },
      questions: [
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
          id: 'db-v8-partition',
          question:
            'À quoi sert le partitionnement de tables et en quoi diffère-t-il du sharding ?',
          i18n: {
            en: { question: 'What is table partitioning and how does it differ from sharding?' },
          },
          answer:
            'Le partitionnement répartit logiquement une table en partitions, souvent par date ou clé, dans PostgreSQL. Le pruning écarte les partitions inutiles. Le sharding répartit habituellement les données entre plusieurs serveurs ; le partitionnement local ne crée pas de capacité réseau ou CPU supplémentaire.',
          example:
            'Des événements mensuels peuvent être répartis par date de création pour les lectures temporelles et l’archivage.',
          code: "CREATE TABLE events (\n  id bigint NOT NULL, occurred_at date NOT NULL,\n  PRIMARY KEY (id, occurred_at)\n) PARTITION BY RANGE (occurred_at);\nCREATE TABLE events_2026_12 PARTITION OF events\nFOR VALUES FROM ('2026-12-01') TO ('2027-01-01');",
          language: 'sql',
          deepDive:
            "## Découper selon la charge réelle\n\nUne table d'événements peut être partitionnée par intervalle de date. En PostgreSQL, le parent route les INSERT vers la partition compatible ; le planificateur ou l'exécuteur peut écarter les partitions dont les bornes contredisent le filtre. Les intervalles FROM et TO sont respectivement inclusif et exclusif. Si la requête ne filtre pas la clé de partition, elle peut devoir visiter toutes les partitions.\n\nLe partitionnement est aussi un outil d'exploitation : une partition ancienne peut être détachée pour archivage, avec les précautions de verrouillage et d'intégrité nécessaires. Les index restent nécessaires dans chaque partition si les recherches le justifient. Une contrainte UNIQUE ou PRIMARY KEY sur la table partitionnée doit inclure toutes les colonnes de la clé de partition dans PostgreSQL, ce qui peut modifier le modèle d'identité.\n\nLe sharding pose d'autres problèmes : routage, transactions réparties, rééquilibrage et hétérogénéité entre nœuds. Commencez par une mesure de volume et de latence, pas par une règle de taille arbitraire. Testez les bornes de partition, une date hors intervalle, le pruning avec EXPLAIN et le poids des migrations. Trop de petites partitions peuvent augmenter le coût de planification.\n\n[Référence](https://www.postgresql.org/docs/current/ddl-partitioning.html)",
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
        {
          id: 'db-v8-replication',
          question:
            'Que garantissent le WAL et la réplication PostgreSQL, et que se passe-t-il lors d’un failover ?',
          i18n: {
            en: {
              question:
                'What do WAL and PostgreSQL replication guarantee, and what happens during failover?',
            },
          },
          answer:
            'Le WAL journalise les changements avant leur persistance dans les fichiers de données. La réplication physique rejoue le WAL ; en asynchrone une réplique peut être en retard. La réplication synchrone attend les confirmations configurées, au prix de latence ou disponibilité. Un failover exige le choix d’un nouveau primaire et l’exclusion de l’ancien écrivain.',
          example:
            'Après une création, lire immédiatement sur un réplica asynchrone peut renvoyer 404 alors que le primaire a validé la commande.',
          deepDive:
            "## Le journal, la visibilité et le rôle de chaque nœud\n\nLe WAL permet de rejouer les changements nécessaires à la récupération après crash sans forcer chaque page modifiée sur disque à chaque commit. La durabilité réelle dépend notamment des paramètres de synchronisation et du stockage. Le streaming physique transporte les enregistrements nécessaires aux répliques ; le retard peut porter sur l'envoi, l'écriture ou l'application. Un acquittement WAL distant ne signifie pas toujours que la lecture de la réplique voit déjà la transaction : cela dépend du niveau choisi, par exemple remote_apply.\n\nUne lecture immédiatement après écriture exige une stratégie de cohérence : routez vers le primaire ou attendez une position de rejeu compatible. Une réplique devenue primaire peut ne pas avoir reçu toutes les transactions si la réplication était asynchrone. Une réplication synchrone réduit certains risques de perte mais apporte un risque d'attente si le quorum attendu est indisponible.\n\nTestez la perte du primaire dans un environnement dédié, mesurez le délai de promotion, vérifiez que l'ancien primaire ne peut plus accepter des écritures et que les pools/clients rejoignent le bon nœud. Suivez le lag de réplication et la rétention WAL, notamment lorsqu'un slot de réplication n'avance plus. Faites l'exercice avant l'incident.\n\n[Référence](https://www.postgresql.org/docs/current/warm-standby.html)",
        },
        {
          id: 'db-v8-backup',
          question:
            'Comment concevoir et vérifier une stratégie de sauvegarde et restauration PostgreSQL ?',
          i18n: {
            en: {
              question: 'How do you design and verify a PostgreSQL backup and recovery strategy?',
            },
          },
          answer:
            'Un dump logique facilite la restauration sélective ; une sauvegarde physique cohérente associée à un archivage WAL permet une restauration à un instant (PITR). Définissez RPO (perte maximale acceptable) et RTO (délai de rétablissement), puis testez réellement la restauration.',
          example:
            'Pour restaurer avant une suppression accidentelle, choisissez un point antérieur à la transaction fautive et restaurez sur une instance isolée.',
          deepDive:
            "## Une sauvegarde seule ne prouve pas que le service revient\n\nUn dump logique (par exemple pg_dump au format custom) représente les objets et données de la base et peut être restauré par pg_restore. Les rôles globaux et certains paramètres de serveur nécessitent une sauvegarde adaptée. Une sauvegarde physique combinée à une chaîne de fichiers WAL continue et disponible peut restaurer l'état du cluster à une cible choisie. L'archivage WAL sans sauvegarde de départ exploitable ne suffit pas.\n\nDistinguez RPO (combien de données peut-on perdre ?) et RTO (combien de temps pour rétablir ?). Une réplication n'est pas une sauvegarde : une suppression logique peut se propager vers les répliques. Établissez des copies avec rétention, protection des accès et suivi de leur disponibilité ; une sauvegarde au même emplacement n'offre pas une protection contre tous les incidents.\n\nFaites régulièrement un exercice sur une instance isolée : restauration jusqu'à une cible, validation des contraintes, cardinalités, identités, migrations et scénarios applicatifs, mesure de la durée. Ne redirigez pas le trafic avant d'avoir vérifié la cohérence et planifié les écritures intervenues depuis le point de restauration. Notez précisément les dépendances externes dont les données ne se trouvent pas dans PostgreSQL.\n\n[Référence](https://www.postgresql.org/docs/current/backup.html)",
        },
      ],
    },
  ],
};
