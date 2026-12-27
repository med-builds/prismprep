import type { InterviewCategory } from '@core/models/interview.models';

export const sqlCategory: InterviewCategory = {
  "id": "sql",
  "title": "SQL",
  "color": "background: var(--color-info); color: white",
  "description": "Requêtes, jointures, optimisation SQL",
  "sections": [
    {
      "id": "sql-base",
      "title": "Fondamentaux SQL",
      "questions": [
        {
          "id": "sql-1",
          "question": "Quand utiliser un INNER JOIN ou un LEFT JOIN ?",
          "answer": "INNER JOIN ne conserve que les paires de lignes qui satisfont la condition de jointure. LEFT JOIN conserve toutes les lignes de gauche et complète par NULL celles qui ne correspondent à aucune ligne droite. Si plusieurs lignes correspondent, la ligne gauche apparaît plusieurs fois. Je choisis selon la cardinalité et selon que les données sans correspondance doivent apparaître.",
          "example": "Sur un client A avec deux commandes et un client B sans commande : deux lignes pour A, une ligne pour B avec order_id = NULL.",
          "code": "SELECT c.name, o.id AS order_id\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nORDER BY c.id, o.id;",
          "language": "sql",
          "deepDive": "Pour lister tous les clients, même ceux sans commande, utilisez LEFT JOIN. Une condition sur la table droite placée dans WHERE peut éliminer les lignes complétées par NULL ; placez-la dans ON si les clients sans commande correspondante doivent rester. FULL JOIN conserve les deux côtés ; CROSS JOIN produit le produit cartésien.\n\nSource : [Documentation de référence](https://www.postgresql.org/docs/18/queries-table-expressions.html)"
        },
        {
          "id": "sql-2",
          "question": "Quand choisir une sous-requête plutôt qu’une jointure ?",
          "answer": "Je choisis d’abord la sémantique : une jointure combine des lignes et peut multiplier les résultats ; une sous-requête peut calculer une valeur ou tester l’existence. Les optimiseurs peuvent transformer certaines formulations en plans équivalents. Il n’existe pas de règle universelle affirmant que JOIN est plus rapide. Je compare les plans sur des données représentatives.",
          "example": "Chaque client ayant au moins une commande apparaît une seule fois, même s’il en possède plusieurs.",
          "code": "SELECT c.id, c.name\nFROM customers c\nWHERE EXISTS (\n  SELECT 1 FROM orders o WHERE o.customer_id = c.id\n)\nORDER BY c.id;",
          "language": "sql",
          "deepDive": "Pour lister les clients possédant au moins une commande, EXISTS évite d’introduire les doublons qu’une jointure un-à-plusieurs pourrait produire. Une sous-requête scalaire doit rendre au plus une ligne, tandis qu’une jointure peut en rendre plusieurs. Les optimisations des sous-requêtes corrélées dépendent du moteur et de la forme exactes.\n\nSource : [Documentation de référence](https://www.postgresql.org/docs/18/functions-subquery.html)"
        },
        {
          "id": "sql-3",
          "question": "Quelle différence entre WHERE, GROUP BY et HAVING ?",
          "answer": "WHERE filtre les lignes avant l’agrégation. GROUP BY forme des groupes, sur lesquels les fonctions d’agrégation comme COUNT ou SUM calculent une valeur. HAVING filtre les groupes après agrégation. Je place les conditions portant sur les lignes dans WHERE et celles portant sur le résultat agrégé dans HAVING.",
          "example": "Seuls les clients ayant au moins deux commandes payées sont retournés.",
          "code": "SELECT customer_id, COUNT(*) AS paid_orders\nFROM orders\nWHERE status = 'PAID'\nGROUP BY customer_id\nHAVING COUNT(*) >= 2\nORDER BY customer_id;",
          "language": "sql",
          "deepDive": "Pour obtenir les clients qui ont au moins deux commandes payées, filtrez le statut dans WHERE, regroupez par identifiant de client, puis appliquez HAVING COUNT(*) >= 2. Attention : COUNT(colonne) ignore les valeurs NULL, alors que COUNT(*) compte les lignes, y compris celles complétées par une jointure externe.\n\nSource : [Documentation de référence](https://www.postgresql.org/docs/18/queries-table-expressions.html#QUERIES-GROUP)"
        },
        {
          "id": "sql-4",
          "question": "Pourquoi NOT IN et NOT EXISTS peuvent-ils donner des résultats différents ?",
          "answer": "IN et EXISTS sont des expressions de comparaison et d’existence dont l’optimiseur peut produire des plans similaires. La différence importante est la logique SQL à trois valeurs. NOT IN devient inconnu si une valeur NULL pertinente apparaît dans la liste et qu’aucune égalité n’est trouvée ; une condition inconnue est écartée par WHERE. NOT EXISTS teste simplement l’absence de ligne correspondante.",
          "example": "Les commandes dont customer_id est NULL ne faussent pas le résultat.",
          "code": "SELECT c.id, c.name\nFROM customers c\nWHERE NOT EXISTS (\n  SELECT 1 FROM orders o WHERE o.customer_id = c.id\n)\nORDER BY c.id;",
          "language": "sql",
          "deepDive": "Pour trouver des clients sans commande, NOT EXISTS avec une condition de correspondance exprime directement le besoin. NOT IN peut être correct si les valeurs comparées sont non nulles selon les contraintes et le contrat. Ne déduisez pas le coût d’une seule syntaxe : vérifiez le plan et les données.\n\nSource : [Documentation de référence](https://www.postgresql.org/docs/18/functions-subquery.html)"
        }
      ]
    },
    {
      "id": "sql-avance",
      "title": "SQL Avancé",
      "questions": [
        {
          "id": "sql-5",
          "question": "Quelle différence entre une fonction fenêtre et une agrégation GROUP BY ?",
          "answer": "Une fonction fenêtre calcule un résultat sur des lignes reliées à la ligne courante sans supprimer les lignes individuelles. OVER définit notamment PARTITION BY, ORDER BY et la fenêtre de calcul. GROUP BY réduit généralement les lignes en groupes agrégés. Les fonctions fenêtre sont utiles pour les classements, cumuls et comparaisons avec une ligne précédente.",
          "example": "Deux commandes de 10 et 20 pour le même client donnent les cumuls 10 puis 30 ; chaque commande reste une ligne.",
          "code": "SELECT id, customer_id, total,\n       SUM(total) OVER (\n         PARTITION BY customer_id\n         ORDER BY created_at, id\n         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n       ) AS running_total\nFROM orders\nORDER BY customer_id, created_at, id;",
          "language": "sql",
          "deepDive": "ROW_NUMBER attribue une position ; RANK gère les ex æquo avec des rangs sautés. Un cumul dépend du cadre de fenêtre, qui peut inclure les lignes ayant la même clé d’ordre. Pour un cumul ligne par ligne, précisez un ordre déterministe et un cadre ROWS adapté. Filtrez ensuite les rangs dans une requête externe.\n\nSource : [Documentation de référence](https://www.postgresql.org/docs/18/tutorial-window.html)"
        },
        {
          "id": "sql-6",
          "question": "À quoi sert une CTE et est-elle forcément matérialisée ?",
          "answer": "Une CTE définit une requête nommée avec WITH, utilisable dans l’instruction principale. Elle aide à découper une requête ou exprimer une récursion. PostgreSQL peut intégrer certaines CTE non récursives sans effet de bord dans la requête principale, notamment lorsqu’elles sont référencées une fois ; MATERIALIZED et NOT MATERIALIZED permettent des choix sous conditions. Une CTE n’est donc pas forcément une table temporaire physique.",
          "example": "La CTE calcule le total payé par client ; le SELECT final filtre les groupes.",
          "code": "WITH totals AS (\n  SELECT customer_id, SUM(total) AS amount\n  FROM orders\n  WHERE status = 'PAID'\n  GROUP BY customer_id\n)\nSELECT customer_id, amount\nFROM totals\nWHERE amount >= 30\nORDER BY customer_id;",
          "language": "sql",
          "deepDive": "Pour comptabiliser les commandes par client puis filtrer leur total, une CTE peut clarifier les deux étapes. Une CTE récursive combine un terme initial et un terme récursif, avec une condition de terminaison. Une matérialisation peut éviter du travail répété mais bloquer certaines optimisations ; mesurez plutôt que de généraliser.\n\nSource : [Documentation de référence](https://www.postgresql.org/docs/18/queries-with.html)"
        },
        {
          "id": "sql-7",
          "question": "Quand choisir UNION ALL plutôt que UNION ?",
          "answer": "UNION combine les résultats compatibles de plusieurs SELECT et retire les doublons. UNION ALL les combine sans les retirer. Lorsque je souhaite conserver toutes les lignes ou que leur disjonction est garantie par le modèle, UNION ALL évite le coût d’une déduplication inutile. Si le contrat exige des lignes distinctes, UNION est approprié.",
          "example": "Résultat : 1, 2, 2, 3. Avec UNION, le résultat devient 1, 2, 3.",
          "code": "SELECT id FROM (VALUES (1), (2)) AS a(id)\nUNION ALL\nSELECT id FROM (VALUES (2), (3)) AS b(id)\nORDER BY id;",
          "language": "sql",
          "deepDive": "Les branches doivent avoir le même nombre de colonnes avec des types compatibles. Deux lignes identiques dans des résultats peuvent représenter deux événements distincts : enlever les doublons serait alors une erreur métier. Pour garantir l’ordre du résultat combiné, ajoutez un ORDER BY sur l’ensemble final.\n\nSource : [Documentation de référence](https://www.postgresql.org/docs/18/queries-union.html)"
        },
        {
          "id": "sql-8",
          "question": "Quelle différence entre procédure stockée et trigger PostgreSQL ?",
          "answer": "Une procédure est appelée explicitement par CALL et exécute une logique côté serveur. Un trigger déclenche automatiquement une fonction de trigger en réponse à certains événements de données. Je réserve les triggers aux invariants ou comportements qui doivent être appliqués indépendamment du client, et privilégie une contrainte déclarative lorsque celle-ci suffit.",
          "example": "Résultat : 5. La procédure est appelée explicitement ; un trigger serait déclenché automatiquement par un événement défini.",
          "code": "CREATE TABLE stock (qty integer CHECK (qty >= 0));\nINSERT INTO stock VALUES (2);\n\nCREATE PROCEDURE restock(amount integer)\nLANGUAGE SQL AS $$\n  UPDATE stock SET qty = qty + amount;\n$$;\n\nCALL restock(3);\nSELECT qty FROM stock;",
          "language": "sql",
          "deepDive": "Les fonctions et procédures PostgreSQL ont des contrats différents, notamment concernant le retour et le contrôle transactionnel. Un trigger peut rendre des écritures moins transparentes, ralentir les opérations ou déclencher des chaînes d’effets. Il faut documenter ses effets, tester le comportement lors des rollback et prévoir les opérations en masse.\n\nSource : [Documentation de référence](https://www.postgresql.org/docs/18/triggers.html)"
        },
        {
          "id": "sql-9",
          "question": "Comment utiliser CASE WHEN dans une requête SQL ?",
          "answer": "CASE est une expression qui produit une valeur selon des conditions. La forme CASE WHEN teste des prédicats ; la forme CASE expression WHEN compare une expression à différentes valeurs. Les branches doivent produire des types compatibles. Si aucune condition ne correspond et qu’ELSE est absent, le résultat est NULL.",
          "example": "Une commande de 20 est classée medium, une de 10 small.",
          "code": "SELECT id,\n       CASE\n         WHEN total >= 100 THEN 'large'\n         WHEN total >= 20 THEN 'medium'\n         ELSE 'small'\n       END AS order_size\nFROM orders\nORDER BY id;",
          "language": "sql",
          "deepDive": "Pour classer les commandes selon un total, utilisez plusieurs WHEN dans l’ordre voulu puis ELSE. CASE peut être utilisé dans SELECT et dans certaines agrégations conditionnelles. Une condition inconnue à cause d’un NULL ne sera pas vraie ; utilisez IS NULL lorsqu’il faut traiter explicitement cette absence.\n\nSource : [Documentation de référence](https://www.postgresql.org/docs/18/functions-conditional.html)"
        }
      ]
    },
    {
      "id": "sql-perf",
      "title": "Optimisation & Performance",
      "questions": [
        {
          "id": "sql-10",
          "question": "Quelle méthode utilisez-vous pour diagnostiquer une requête SQL lente ?",
          "answer": "Je reproduis la requête avec des paramètres réalistes et observe EXPLAIN puis, si l’exécution est sûre, EXPLAIN ANALYZE. Je compare lignes estimées et réelles, types de scans, boucles, tris et buffers. Une estimation erronée, une jointure qui multiplie les lignes ou un index non adapté peut expliquer le coût. Je mesure avant et après chaque hypothèse.",
          "example": "Exécution sur PostgreSQL : comparez les lignes prévues et réelles ainsi que les buffers ; ne supposez pas qu’un index sera utilisé sur une petite table.",
          "code": "EXPLAIN (ANALYZE, BUFFERS)\nSELECT id, total\nFROM orders\nWHERE customer_id = 1\nORDER BY created_at, id;",
          "language": "sql",
          "deepDive": "EXPLAIN ANALYZE exécute réellement la requête, y compris les écritures et effets associés ; utilisez un environnement sûr et une transaction adaptée. Un scan séquentiel n’est pas toujours mauvais. PostgreSQL peut choisir un index différent selon la sélectivité, les statistiques et les coûts ; évitez les conclusions tirées uniquement de la taille du plan.\n\nSource : [Documentation de référence](https://www.postgresql.org/docs/18/using-explain.html)"
        },
        {
          "id": "sql-11",
          "question": "Comment choisir l’ordre des colonnes d’un index composite PostgreSQL ?",
          "answer": "Je pars des prédicats et de l’ordre des requêtes importantes. Un B-tree multicolonne est généralement le plus efficace avec des égalités sur les colonnes de tête puis une condition d’intervalle. Les colonnes suivantes peuvent tout de même être utiles, notamment via skip scan selon les données et la version. La règle « colonne la plus sélective en premier » est insuffisante.",
          "example": "L’index correspond au filtre d’égalité et à l’ordre. PostgreSQL peut toutefois choisir un autre plan.",
          "code": "CREATE INDEX orders_customer_date_idx\nON orders (customer_id, created_at, id)\nINCLUDE (total);\n\nSELECT id, total, created_at\nFROM orders\nWHERE customer_id = 1\nORDER BY created_at, id;",
          "language": "sql",
          "deepDive": "Pour une liste de commandes d’un client triées par date, un index sur (customer_id, created_at) est un candidat naturel. Un index couvrant avec INCLUDE peut permettre un index-only scan si le moteur dispose des informations de visibilité MVCC ; il ne garantit pas l’absence de lecture du heap. Vérifiez avec EXPLAIN ANALYZE.\n\nVoir aussi : [Index-only scans et visibilité MVCC](https://www.postgresql.org/docs/18/indexes-index-only-scans.html).\n\nSource : [Documentation de référence](https://www.postgresql.org/docs/18/indexes-multicolumn.html)"
        },
        {
          "id": "sql-12",
          "question": "Que changent les niveaux d’isolation dans PostgreSQL ?",
          "answer": "Read Committed, défaut PostgreSQL, utilise un snapshot au début de chaque instruction. Repeatable Read fournit une vue stable pendant la transaction et PostgreSQL empêche certains phénomènes supplémentaires au minimum SQL. Serializable vise un résultat équivalent à une exécution sérielle ; une transaction peut échouer et doit alors être rejouée. Read Uncommitted est traité comme Read Committed par PostgreSQL.",
          "example": "Une transaction sérialisable peut nécessiter un retry complet si PostgreSQL détecte un conflit de sérialisation.",
          "code": "BEGIN ISOLATION LEVEL SERIALIZABLE;\nSELECT COUNT(*) FROM orders;\nCOMMIT;",
          "language": "sql",
          "deepDive": "Pour éviter des décisions incohérentes lors d’accès concurrents, on peut utiliser des verrous explicites, des contraintes ou Serializable selon l’invariant. Une isolation plus forte ne supprime pas tous les retries. Les garanties et comportements peuvent différer chez d’autres moteurs ; précisez toujours le SGBD étudié.\n\nSource : [Documentation de référence](https://www.postgresql.org/docs/18/transaction-iso.html)"
        },
        {
          "id": "sql-13",
          "question": "Comment paginer efficacement une grande table SQL ?",
          "answer": "LIMIT/OFFSET est simple mais le moteur doit généralement traiter les lignes précédant l’offset. La pagination par curseur utilise la dernière clé d’ordre lue et un index compatible. Je choisis un ordre stable et unique, par exemple created_at et id. Elle est efficace pour avancer dans une liste, mais ne facilite pas le saut arbitraire à une page numérotée.",
          "example": "Le curseur est le dernier couple (created_at, id) de la page précédente ; il permet de distinguer les commandes partageant la même date.",
          "code": "SELECT id, created_at\nFROM orders\nWHERE (created_at, id) >\n      (TIMESTAMP '2026-01-01 09:00:00', 1)\nORDER BY created_at, id\nLIMIT 2;",
          "language": "sql",
          "deepDive": "Si deux commandes ont la même date, id départage les résultats. Le curseur doit contenir les deux valeurs, et la comparaison doit suivre le sens de tri. En présence d’écritures concurrentes, la pagination par curseur ne constitue pas à elle seule un snapshot historique : une cohérence stricte nécessite une stratégie supplémentaire.\n\nSource : [Documentation de référence](https://www.postgresql.org/docs/18/queries-limit.html)"
        }
      ]
    }
  ]
};
