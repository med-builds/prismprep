import type { InterviewCategory } from '@core/models/interview.models';

export const databaseCategory: InterviewCategory = {
  "id": "database",
  "title": "Bases de données",
  "color": "background: var(--color-warning); color: white",
  "description": "Modélisation, ACID, NoSQL, ORM",
  "sections": [
    {
      "id": "db-base",
      "title": "Fondamentaux",
      "questions": [
        {
          "id": "db-1",
          "question": "Dans quel cas choisiriez-vous une base relationnelle plutôt qu’une base NoSQL ?",
          "answer": "Je pars des modèles de données, des contraintes et des requêtes nécessaires. Une base relationnelle convient lorsque je veux des relations, des contraintes et des transactions adaptées à des invariants métier. Un modèle document, clé-valeur ou autre peut être intéressant pour des accès spécifiques. Le choix ne se réduit pas au volume : les bases relationnelles peuvent aussi évoluer horizontalement et gérer du JSON.",
          "deepDive": "Une commande et ses lignes bénéficient de contraintes d’intégrité et d’une transaction dans une seule base. Pour un cache d’accès direct par clé, un stockage clé-valeur peut être plus simple. Comparez les garanties de cohérence, les accès multi-entités, les compétences d’exploitation et les coûts avant d’introduire un second moteur.\n\nSource : [Documentation de référence](https://www.postgresql.org/docs/18/tutorial-concepts.html)"
        },
        {
          "id": "db-2",
          "question": "Pourquoi normaliser un schéma et quand accepter une dénormalisation ?",
          "answer": "La normalisation organise les relations pour limiter la duplication et les anomalies de mise à jour. Je cherche des dépendances fonctionnelles cohérentes : une information sur un client ne devrait pas être copiée sans raison dans chaque commande. La dénormalisation peut aider une lecture mesurée comme coûteuse, à condition de définir comment les copies restent cohérentes.",
          "deepDive": "Une adresse de livraison historique appartient à la commande même si l’adresse actuelle du client change : ce n’est pas nécessairement une redondance à éliminer. Une vue matérialisée ou une projection peut servir certaines lectures sans modifier le modèle transactionnel. Les formes normales s’appliquent aux dépendances réelles du domaine.\n\nSource : [Documentation de référence](https://learn.microsoft.com/en-us/office/troubleshoot/access/database-normalization-description)"
        },
        {
          "id": "db-3",
          "question": "Comment un index accélère-t-il une requête et quel est son coût ?",
          "answer": "Un index stocke une structure permettant au moteur de retrouver certaines lignes sans parcourir toute la table, ou de produire un ordre utile. Un B-tree PostgreSQL sert notamment aux recherches d’égalité et d’intervalle. Les index occupent de l’espace et doivent être maintenus lors des écritures. Je les choisis à partir des requêtes et des plans d’exécution, pas simplement de toutes les colonnes filtrées.",
          "deepDive": "Un index sur customer_id peut aider une table de commandes si le filtre sélectionne peu de lignes. Si presque toute la table est lue, un parcours séquentiel peut être moins cher. Le moteur peut utiliser d’autres types d’index selon les opérateurs. Les indexes composites et les index-only scans sont des décisions distinctes.\n\nSource : [Documentation de référence](https://www.postgresql.org/docs/18/indexes-intro.html)"
        },
        {
          "id": "db-4",
          "question": "Que garantissent les propriétés ACID d’une transaction ?",
          "answer": "L’atomicité regroupe les changements en tout ou rien. La cohérence signifie qu’une transaction correctement conçue respecte les invariants et contraintes applicables. L’isolation encadre ce que les opérations concurrentes peuvent observer ; sa force dépend du niveau choisi. La durabilité signifie qu’un commit accepté survit aux pannes dans les conditions garanties par le moteur et sa configuration.",
          "deepDive": "Lors d’un transfert d’unité entre deux stocks, le débit et le crédit peuvent être atomiques dans une transaction. Il faut néanmoins définir la contrainte empêchant un stock négatif et choisir une coordination correcte des écritures concurrentes. ACID ne transforme pas une règle métier erronée en règle valide et ne couvre pas automatiquement un service HTTP externe.\n\nSource : [Documentation de référence](https://www.postgresql.org/docs/18/tutorial-transactions.html)"
        },
        {
          "id": "db-5",
          "question": "Quels sont les bénéfices et limites d’un ORM ?",
          "answer": "Un ORM relie les objets d’une application au modèle relationnel et facilite les opérations de lecture et écriture. Il peut gérer le contexte de persistance, les associations et le suivi de modifications. Il ne supprime pas les coûts SQL ni la nécessité de comprendre les transactions. Je conserve la maîtrise des requêtes, du chargement et des contraintes de la base.",
          "deepDive": "Un ORM réduit la quantité de code pour un CRUD classique. Pour une consultation agrégée ou une mise à jour massive, une projection ou une requête SQL ciblée peut être plus adaptée. Le N+1 est un exemple de coût caché ; surveillez le SQL produit et le volume de données transféré.\n\nSource : [Documentation de référence](https://jakarta.ee/specifications/persistence/)"
        },
        {
          "id": "db-6",
          "question": "Pourquoi utiliser un pool de connexions et comment le dimensionner ?",
          "answer": "Créer une connexion physique à chaque opération a un coût. Un pool maintient un nombre contrôlé de connexions et les prête temporairement aux requêtes. La fermeture logique les rend au pool. Je dimensionne le pool selon la concurrence utile, les temps d’accès et la limite globale de connexions de la base, en tenant compte de tous les réplicas.",
          "example": "Valeurs illustratives, à ajuster avec les mesures de saturation et le budget de connexions de la base.",
          "code": "spring.datasource.hikari.maximum-pool-size=10\nspring.datasource.hikari.connection-timeout=3000",
          "language": "properties",
          "deepDive": "Un pool trop petit fait attendre les requêtes, mais un pool trop grand peut surcharger la base ou augmenter la contention. Mesurez le temps d’acquisition, la saturation et la durée des transactions. Ne gardez pas une connexion occupée pendant des appels réseau non nécessaires ; utilisez les transactions et timeouts appropriés.\n\nSource : [Documentation de référence](https://github.com/brettwooldridge/HikariCP#configuration-knobs-baby)"
        },
        {
          "id": "db-7",
          "question": "À quoi servent les clés primaires, étrangères et contraintes d’unicité ?",
          "answer": "Une clé primaire identifie chaque ligne de manière unique et ne permet pas de valeur NULL dans ses colonnes. Une contrainte unique exprime une autre règle d’unicité. Une clé étrangère protège l’intégrité référentielle entre valeurs liées, selon ses règles de NULL et de suppression. Je définis les contraintes en base pour éviter que des écritures concurrentes contournent une vérification applicative.",
          "deepDive": "Une commande peut référencer un client via une clé étrangère. ON DELETE CASCADE est adapté à certains enfants strictement dépendants, mais pas à toutes les relations, notamment les données d’audit. PostgreSQL ne crée pas automatiquement un index sur les colonnes référençantes d’une FK ; vérifiez les requêtes et les suppressions du parent.\n\nSource : [Documentation de référence](https://www.postgresql.org/docs/18/ddl-constraints.html)"
        },
        {
          "id": "db-8",
          "question": "Comment choisir un modèle NoSQL selon le type d’accès ?",
          "answer": "Le modèle clé-valeur est adapté à une recherche directe par identifiant, par exemple une session ou un cache. Un modèle document convient à des objets dont on lit généralement une grande partie ensemble. Les modèles orientés colonnes larges privilégient certains accès par clé de partition, et les graphes les parcours de relations. Je choisis selon les requêtes et les garanties recherchées.",
          "deepDive": "Une recommandation de connexions sur plusieurs niveaux peut justifier des parcours de graphe ; un cache de réponse n’a pas besoin de ce modèle. Redis ne sert pas uniquement de cache, mais ses garanties et sa politique d’éviction doivent être adaptées à l’usage. Cette question compare les modèles NoSQL ; le choix relationnel contre NoSQL relève d’une autre décision.\n\nVoir aussi : [Modèles de bases de données](https://aws.amazon.com/products/databases/).\n\nSource : [Documentation de référence](https://www.mongodb.com/docs/manual/data-modeling/)"
        }
      ]
    }
  ]
};
