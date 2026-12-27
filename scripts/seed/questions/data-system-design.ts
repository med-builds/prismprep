import type { InterviewCategory } from '@core/models/interview.models';

export const systemDesignCategory: InterviewCategory = {
  "id": "system-design",
  "title": "System Design",
  "color": "background: #DB2777; color: white",
  "description": "Conception de systèmes, scalabilité, cas pratiques",
  "sections": [
    {
      "id": "sd-principes",
      "title": "Principes de Conception",
      "questions": [
        {
          "id": "sd-1",
          "question": "Comment choisir entre scaling vertical et horizontal ?",
          "answer": "Le scaling vertical augmente la capacité d’une instance ; c’est souvent simple pour un service ou une base dont l’état est local, mais limité par la machine et son coût. Le scaling horizontal répartit la charge sur plusieurs instances ; il nécessite une stratégie de routage et de gestion de l’état. Je mesure la ressource limitante et la charge avant de choisir, plutôt que d’ajouter des réplicas à l’aveugle.",
          "deepDive": "Si la base est saturée par une requête inefficace, répliquer le frontend n’améliorera pas le problème. Un service CPU stateless peut bénéficier de plusieurs instances, alors qu’une base avec un plafond d’écritures exige un autre raisonnement. Mesurez débit, latence, saturation, capacité de récupération et coût.\n\nSource : [Documentation de référence](https://learn.microsoft.com/en-us/azure/architecture/framework/scalability/overview)"
        },
        {
          "id": "sd-2",
          "question": "Comment choisir un load balancer et sa stratégie de répartition ?",
          "answer": "Un load balancer distribue le trafic entre endpoints disponibles. Choisir L4 ou L7 dépend de ce que l’on doit inspecter et router. Round robin convient souvent aux requêtes homogènes ; least connections ou des stratégies pondérées peuvent aider lorsque la charge varie. Des contrôles de santé et un retrait progressif des instances sont nécessaires pour éviter d’envoyer du trafic vers un service indisponible.",
          "deepDive": "Les connexions longues comme WebSocket ne sont pas équivalentes à des requêtes courtes ; mesurer uniquement leur nombre peut mal refléter la charge. Les sessions épinglées peuvent déséquilibrer le trafic et compliquer une bascule. Concevez la haute disponibilité du load balancer et testez les échecs plutôt que vous concentrer uniquement sur l’algorithme.\n\nSource : [Documentation de référence](https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/)"
        },
        {
          "id": "sd-3",
          "question": "Comment choisir une stratégie de cache et gérer une donnée devenue obsolète ?",
          "answer": "Je commence par les accès coûteux et les règles de fraîcheur. Un cache-aside lit la source lors d’un miss et conserve ensuite un résultat ; TTL, invalidation ou version de clé limitent l’obsolescence selon le contrat. Le cache améliore certaines lectures mais ajoute de la mémoire, des erreurs et des courses entre lecteurs et écrivains. La source métier reste clairement identifiable.",
          "deepDive": "Un catalogue peut tolérer un prix légèrement ancien selon le contexte, mais la validation d’un paiement doit utiliser le prix autorisé au moment de l’opération. Pour des clés très populaires, prévenez les pics de cache miss et les expirations synchronisées. Mesurez le hit ratio, la charge sur la source et les incidents de données périmées.\n\nSource : [Documentation de référence](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside)"
        },
        {
          "id": "sd-4",
          "question": "Quand diviser les données en shards et comment choisir la clé ?",
          "answer": "Le sharding répartit les données entre plusieurs partitions gérées séparément pour répondre à une limite de taille, débit ou localisation. Je commence par confirmer qu’une base unique correctement indexée ne suffit plus. La clé doit équilibrer la charge, suivre des accès importants et faciliter le routage. Les requêtes et invariants transversaux deviennent plus coûteux.",
          "deepDive": "Une clé de tenant facilite les requêtes isolées par tenant, mais un très gros tenant peut concentrer la charge. Une distribution par hash équilibre souvent les clés mais complique les requêtes par intervalle. Prévoyez la migration ou redistribution des shards, les hot partitions et l’exploitation avant de répartir les données.\n\nSource : [Documentation de référence](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding)"
        },
        {
          "id": "sd-5",
          "question": "Comment choisir une file de messages pour un traitement asynchrone ?",
          "answer": "Une file découple les producteurs des consommateurs et permet d’absorber les pointes temporaires. Je définis la politique de livraison, d’ordre, de rétention et de retry à partir du besoin. Une livraison au moins une fois implique généralement des consommateurs idempotents ; l’accusé de réception ne doit arriver qu’après un traitement durable ou une décision de reprise.",
          "deepDive": "Pour une génération de rapport, la file peut stocker un identifiant de travail. Le consommateur enregistre le résultat et n’accuse réception qu’une fois celui-ci confirmé. Une file saturée doit avoir des limites et une alerte ; un message qui échoue de façon permanente nécessite un traitement défini. Une file ne rend pas l’opération métier instantanée.\n\nSource : [Documentation de référence](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)"
        },
        {
          "id": "sd-6",
          "question": "Une partition coupe vos réplicas : quels choix faites-vous pour les écritures ?",
          "answer": "Je distingue les opérations selon l’invariant. Si une écriture doit respecter une unicité ou un solde global, je préfère refuser ou différer la décision lorsque l’autorité de coordination est indisponible. Pour une donnée dont les divergences temporaires sont acceptables, des mises à jour locales avec une règle de convergence peuvent rester possibles. Les choix doivent être explicités par opération et testés en cas de panne.",
          "deepDive": "Exemple : deux zones ne peuvent pas coordonner la dernière unité d’un stock. Accepter les deux ventes violerait l’invariant de disponibilité du produit ; mieux vaut interrompre ou limiter cette opération à l’autorité disponible. Les métriques et statuts utilisateur doivent distinguer une opération acceptée et une opération seulement en attente. CAP décrit la limite ; ce scénario teste le choix métier.\n\nSource : [Documentation de référence](https://groups.csail.mit.edu/tds/papers/Gilbert/Brewer6.pdf)"
        },
        {
          "id": "sd-7",
          "question": "Comment concevoir une projection à cohérence éventuelle et gérer le retard ?",
          "answer": "Une projection asynchrone peut être temporairement en retard sur la source, puis converger lorsque les événements nécessaires sont traités et qu’aucune nouvelle modification n’intervient. Je définis les exigences de fraîcheur, l’ordre ou les versions, la gestion des doublons et une méthode de rattrapage. L’interface peut afficher un état en attente plutôt que présenter une donnée ancienne comme certaine.",
          "deepDive": "Un fil d’activité peut être construit à partir d’événements durables et rejouables. Un consommateur doit éviter qu’un événement ancien écrase une version récente. Après une panne, comparez les positions consommées à la source, rejouez les changements manquants et vérifiez le résultat. Si une opération exige read-your-writes, prévoyez un chemin cohérent approprié.\n\nSource : [Documentation de référence](https://learn.microsoft.com/en-us/azure/architecture/patterns/cqrs)"
        }
      ]
    },
    {
      "id": "sd-pratiques",
      "title": "Cas Pratiques",
      "questions": [
        {
          "id": "sd-8",
          "question": "Comment concevoir un raccourcisseur d’URL fiable ?",
          "answer": "Je clarifie le volume, les durées de conservation, les liens personnalisés et la politique de suppression. Une API de création génère un identifiant court unique et persiste la correspondance avec l’URL ; un endpoint de lecture la retrouve et émet une redirection HTTP. Une base avec contrainte unique et une lecture indexée suffit pour un premier système, puis je mesure la nécessité d’un cache.",
          "example": "La clé primaire impose l’unicité du code. Le serveur traduit la destination en réponse HTTP de redirection selon sa politique.",
          "code": "CREATE TABLE short_links (\n    code text PRIMARY KEY,\n    destination text NOT NULL\n);\n\nINSERT INTO short_links (code, destination)\nVALUES ('demo42', 'https://example.com/article');\n\nSELECT destination FROM short_links WHERE code = 'demo42';",
          "language": "sql",
          "deepDive": "Hypothèse illustrant le dimensionnement : 1 million de créations par mois et 100 lectures par création donnent environ 39 lectures/s en moyenne, avec une marge pour les pics. Le code court doit gérer les collisions via contrainte unique et retry borné, et sa taille dépend du volume. Choisissez une redirection temporaire ou permanente selon la politique de modification, validez les schémas d’URL et évitez les liens malveillants avec une politique d’abus. Un lien public n’est pas un moyen d’autorisation.\n\nSource : [Documentation de référence](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4)"
        },
        {
          "id": "sd-9",
          "question": "Comment concevoir un chat temps réel sans perdre les messages lors d’une reconnexion ?",
          "answer": "Je sépare le transport temps réel et l’historique durable. Un client envoie un message avec un identifiant de requête unique ; le serveur valide les droits, persiste le message et une séquence, puis confirme l’acceptation. Une connexion WebSocket transmet les nouveaux événements. Après une reconnexion, le client rattrape depuis sa dernière position confirmée et déduplique.",
          "deepDive": "Pour un chat, une latence faible et la conservation des messages sont deux exigences distinctes. Stockez le message avant l’accusé de réception et définissez l’ordre par conversation. Un mécanisme d’outbox peut éviter une perte entre l’écriture et la publication, avec reprise des envois. La présence et l’indicateur de saisie sont éphémères et n’ont pas les mêmes garanties. Vérifiez la permission d’accès à la conversation pour l’historique comme pour les événements.\n\nVoir aussi : [Transactional outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html).\n\nSource : [Documentation de référence](https://www.rfc-editor.org/rfc/rfc6455.html)"
        },
        {
          "id": "sd-10",
          "question": "Comment concevoir un fil d’actualité à différentes échelles ?",
          "answer": "Une première version peut lire les publications des comptes suivis, avec un ordre déterministe et une pagination par curseur. Lorsque les lectures deviennent coûteuses, matérialiser certains fils peut réduire leur coût au prix d’écritures supplémentaires et d’un retard possible. Je mesure la distribution du nombre d’abonnés et les besoins de classement avant de choisir fan-out à la lecture ou à l’écriture.",
          "deepDive": "Un compte suivi par un million de personnes rend une diffusion synchrone vers chaque fil coûteuse. Une approche hybride peut matérialiser les publications de comptes ordinaires et composer celles de comptes très suivis à la lecture. Les projections doivent être recalculables, dédupliquées et compatibles avec les suppressions et changements de visibilité. Définissez la fraîcheur, évitez les doublons de pagination et protégez les données privées.\n\nSource : [Documentation de référence](https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view)"
        },
        {
          "id": "sd-11",
          "question": "Comment concevoir une plateforme de stockage de fichiers et d’upload ?",
          "answer": "Je sépare les métadonnées et droits du contenu binaire stocké dans un stockage objet. L’API crée une intention d’upload, vérifie la taille et les permissions, puis peut délivrer un accès temporaire pour envoyer l’objet directement au fournisseur. Après confirmation, elle associe l’objet aux métadonnées. Pour les gros fichiers, le multipart et la reprise réduisent la quantité à retransférer.",
          "deepDive": "Les limites de taille, de parties et de durée varient selon le fournisseur ; je les vérifie avant de promettre un service sans limite. Une URL temporaire doit être limitée à l’opération et à la durée nécessaires ; l’accès au contenu reste privé par défaut. Gérez les uploads interrompus, les objets orphelins, les checksums, la validation de fichiers non fiables et les suppressions. Un état en attente évite de présenter un fichier non confirmé comme disponible.\n\nSource : [Documentation de référence](https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html)"
        },
        {
          "id": "sd-12",
          "question": "Comment concevoir un rate limiter distribué sans conditions de course ?",
          "answer": "Je définis d’abord la clé de quota, la fenêtre et le niveau de précision attendu. Un token bucket ou une fenêtre glissante permettent différents compromis entre bursts et coût mémoire. Si plusieurs réplicas partagent un quota, l’admission doit être atomique au niveau du stockage ou répartie par une stratégie explicitement bornée. Je prévois la saturation, l’expiration et la panne de ce stockage.",
          "deepDive": "Pour une limite fixe, lire puis incrémenter un compteur séparément permet à deux appels concurrents de dépasser le quota ; l’opération doit vérifier et mettre à jour le compteur atomiquement. L’incrément et la première expiration doivent eux aussi être coordonnés. Un quota local par réplique peut dépasser le quota global mais éviter une dépendance réseau ; choisissez selon coût et risque. Les règles HTTP 429 et Retry-After sont traitées dans le sujet API, ici on teste l’architecture de l’admission.\n\nSource : [Documentation de référence](https://redis.io/docs/latest/commands/incr/)"
        }
      ]
    }
  ]
};
