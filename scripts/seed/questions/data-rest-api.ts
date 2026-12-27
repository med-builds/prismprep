import type { InterviewCategory } from '@core/models/interview.models';

export const restApiCategory: InterviewCategory = {
  "id": "rest-api",
  "title": "API REST",
  "color": "background: var(--color-accent); color: white",
  "description": "REST, HTTP, bonnes pratiques API",
  "sections": [
    {
      "id": "api-fondamentaux",
      "title": "Fondamentaux REST",
      "questions": [
        {
          "id": "api-1",
          "question": "Qu’est-ce qui distingue une API REST d’une API HTTP ordinaire ?",
          "answer": "REST est un style architectural fondé sur des ressources et leurs représentations, une interface uniforme, des interactions sans état serveur de session, des réponses éventuellement cachables et une architecture en couches. Utiliser HTTP et JSON ne garantit pas à lui seul le respect de REST. Je conçois des contrats cohérents autour des ressources et de la sémantique HTTP plutôt que des URL qui imitent des appels de fonctions.",
          "deepDive": "Sans état signifie que chaque requête apporte le contexte nécessaire à son traitement ; cela n’interdit ni une base de données ni le stockage de l’état des ressources. Une représentation peut offrir des liens et actions accessibles. En pratique, je privilégie une interface prévisible et des contraintes utiles plutôt qu’un classement dogmatique « REST ou non REST ».\n\nSource : [Documentation de référence](https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm)"
        },
        {
          "id": "api-2",
          "question": "Comment choisir la méthode HTTP d’une opération API ?",
          "answer": "GET demande une représentation et doit rester sûr. HEAD demande les informations d’une réponse GET sans son contenu. POST demande un traitement défini par la ressource ; PUT remplace l’état de la ressource ciblée selon son contrat ; PATCH applique une modification partielle ; DELETE demande la suppression du lien entre URI et ressource. J’utilise leur sémantique pour que les clients, les caches et les retries aient un comportement prévisible.",
          "example": "Deux requêtes illustratives indépendantes : lecture puis modification partielle. Il ne s’agit pas d’appels réellement envoyés.",
          "code": "GET /orders/42 HTTP/1.1\nHost: api.example.com\nAccept: application/json\n\nPATCH /orders/42 HTTP/1.1\nHost: api.example.com\nContent-Type: application/merge-patch+json\n\n{\"deliveryNote\": \"Leave at reception\"}",
          "language": "http",
          "deepDive": "GET ne doit pas déclencher une action métier destructive, même si le serveur effectue des logs. PUT est idempotent par sémantique HTTP, PATCH ne l’est pas nécessairement. Pour créer une ressource dont le serveur choisit l’URI, POST est courant ; pour une URI déterminée par le client, PUT peut être adapté. La méthode ne remplace pas l’autorisation.\n\nSource : [Documentation de référence](https://www.rfc-editor.org/rfc/rfc9110.html)"
        },
        {
          "id": "api-3",
          "question": "Comment choisir le statut HTTP et le corps d’une erreur ?",
          "answer": "Je choisis le statut selon le résultat : 200 pour un succès avec représentation, 201 pour une création, 204 pour un succès sans contenu, 400 pour une requête invalide, 401 pour l’absence d’authentification valable, 403 pour un refus d’accès, 404 pour une ressource introuvable et 409 pour un conflit. Un échec interne relève des 5xx. Le corps d’erreur doit aider le client sans exposer de détails sensibles.",
          "example": "Exemple de corps application/problem+json pour un conflit métier ; aucun détail interne.",
          "code": "{\n  \"type\": \"https://api.example.com/problems/order-state\",\n  \"title\": \"Order state conflict\",\n  \"status\": 409,\n  \"detail\": \"This order cannot be cancelled in its current state.\"\n}",
          "language": "json",
          "deepDive": "Une création peut retourner Location pour identifier la nouvelle ressource. Un contrôle conditionnel qui échoue avec If-Match utilise 412 plutôt que 409. RFC 9457 définit un format structuré de détails de problème avec un type stable, un titre et des informations adaptées au client ; évitez d’y placer les stack traces.\n\nVoir aussi : [Sémantique des statuts HTTP](https://www.rfc-editor.org/rfc/rfc9110.html#section-15).\n\nSource : [Documentation de référence](https://www.rfc-editor.org/rfc/rfc9457.html)"
        },
        {
          "id": "api-4",
          "question": "Que signifie une opération idempotente et comment sécuriser les retries ?",
          "answer": "Plusieurs requêtes identiques sont idempotentes lorsque leur effet métier intentionnel est celui d’une seule requête. Les réponses et logs peuvent différer. PUT et DELETE sont idempotents selon leur sémantique HTTP ; POST ne l’est pas par défaut. Pour une création ou un paiement, je peux définir une clé d’idempotence par opération avec stockage atomique du résultat et contrôle du contenu de la requête.",
          "example": "Contrat illustratif : un retry de même clé et contenu doit retrouver le résultat précédent, selon la durée de rétention documentée.",
          "code": "POST /orders HTTP/1.1\nHost: api.example.com\nContent-Type: application/json\nIdempotency-Key: example-order-key\n\n{\"productId\": 42, \"quantity\": 1}",
          "language": "http",
          "deepDive": "Si un client ne reçoit pas la réponse à une création, il ne sait pas si elle a été appliquée. Une clé d’idempotence doit être liée au client autorisé, conserver le résultat et signaler la réutilisation avec un contenu différent. Elle a une durée de rétention documentée ; une clé stockée sans coordination atomique ne prévient pas les doublons concurrents.\n\nSource : [Documentation de référence](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2)"
        },
        {
          "id": "api-5",
          "question": "Comment faire évoluer une API sans casser les clients existants ?",
          "answer": "Je cherche d’abord une évolution compatible : nouvelles propriétés optionnelles, nouveaux endpoints ou comportements explicitement négociés. Une modification de sémantique ou de format incompatible peut nécessiter une nouvelle version du contrat. Le versionnement peut être dans le chemin, un en-tête ou le type de média ; je choisis une convention cohérente et documente la coexistence, la migration et le retrait de l’ancienne version.",
          "example": "Deux versions de contrat peuvent cohabiter temporairement ; le chemin n’est qu’une stratégie possible.",
          "code": "GET /v1/orders/42 HTTP/1.1\nHost: api.example.com\n\nGET /v2/orders/42 HTTP/1.1\nHost: api.example.com",
          "language": "http",
          "deepDive": "Ajouter un champ peut être incompatible pour un client dont le décodeur rejette les propriétés inconnues ; il faut connaître le contrat réel. Conservez les tests de compatibilité et surveillez l’usage de chaque version avant son retrait. Ne versionnez pas chaque petit changement interne sans impact observable.\n\nSource : [Documentation de référence](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design)"
        },
        {
          "id": "api-6",
          "question": "Comment concevoir un contrat de pagination pour une API REST ?",
          "answer": "Pour une liste stable et de taille modérée, page et limit sont faciles à comprendre. Pour un flux volumineux et changeant, j’utilise un token de continuation opaque fondé sur un ordre stable, éventuellement associé aux filtres. Je borne la taille de page et renvoie clairement le prochain token ou lien lorsqu’il existe. Le client ne doit pas reconstruire un curseur interne du serveur.",
          "example": "Le client renvoie le token avec les mêmes filtres, sans le décoder ni en déduire des permissions.",
          "code": "{\n  \"items\": [{\"id\": 41}, {\"id\": 42}],\n  \"nextPageToken\": \"opaque-example\"\n}",
          "language": "json",
          "deepDive": "Le token doit être validé et ne donne aucune permission supplémentaire. Les filtres et l’ordre doivent rester cohérents pendant la pagination. Un total exact peut coûter cher ou devenir obsolète pendant les lectures ; ne l’exigez pas sans besoin produit. La pagination SQL par curseur explique la requête sous-jacente, ici le sujet est son contrat côté client.\n\nSource : [Documentation de référence](https://google.aip.dev/158)"
        }
      ]
    },
    {
      "id": "api-pratiques",
      "title": "Contrats et exploitation",
      "questions": [
        {
          "id": "api-7",
          "question": "Quand exposer des liens et actions HATEOAS dans une réponse ?",
          "answer": "HATEOAS signifie que le client découvre les actions disponibles à partir des représentations et de leurs contrôles hypermédia, plutôt que de coder toutes les transitions en dur. Pour une commande, une réponse peut annoncer un lien d’annulation lorsqu’elle est annulable. Cela réduit le couplage aux URLs et rend les possibilités explicites si le client comprend le format et les relations.",
          "example": "Les noms de relation et la méthode d’action font partie du contrat hypermédia ; le serveur vérifie de nouveau l’état au moment de l’action.",
          "code": "{\n  \"id\": 42,\n  \"status\": \"PENDING\",\n  \"_links\": {\n    \"self\": {\"href\": \"/orders/42\"},\n    \"cancel\": {\"href\": \"/orders/42/cancellation\"}\n  }\n}",
          "language": "json",
          "deepDive": "Les liens n’accordent pas d’autorisation : le serveur revalide l’action au moment de la requête, car l’état peut avoir changé. Utiliser des relations documentées et cohérentes importe davantage que d’ajouter un tableau links à chaque ressource. Les outils de documentation restent utiles pour expliquer les types et les relations.\n\nVoir aussi : [Contraintes REST](https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm).\n\nSource : [Documentation de référence](https://www.rfc-editor.org/rfc/rfc8288.html)"
        },
        {
          "id": "api-8",
          "question": "Quel contrat HTTP exposer lorsqu’un client dépasse un quota ?",
          "answer": "Pour une limite de requêtes liée au client, l’API peut retourner 429 Too Many Requests et, quand elle connaît le délai, un Retry-After. Elle documente l’unité, le périmètre et les conditions de la limite, avec une erreur compréhensible. Les clients respectent le délai et évitent une boucle de retries. Le choix des compteurs distribués est une question distincte de la sémantique HTTP.",
          "example": "Attendre 30 secondes avant de retenter selon la politique de l’API.",
          "code": "HTTP/1.1 429 Too Many Requests\nRetry-After: 30\nContent-Type: application/problem+json\n\n{\"title\":\"Quota exceeded\",\"status\":429}",
          "language": "http",
          "deepDive": "Une limite par identité ou clé API et une limite globale d’infrastructure ne répondent pas au même besoin. Un service temporairement incapable de traiter une demande peut retourner 503 avec Retry-After selon le contexte. Une politique doit être prévisible et éviter de divulger inutilement les capacités internes. Testez aussi les limites et l’expérience utilisateur au seuil.\n\nSource : [Documentation de référence](https://www.rfc-editor.org/rfc/rfc6585.html#section-4)"
        },
        {
          "id": "api-9",
          "question": "Comment diagnostiquer une requête CORS qui échoue dans le navigateur ?",
          "answer": "Je regarde d’abord la requête réseau : origine exacte, méthode, en-têtes, credentials et éventuelle requête OPTIONS de preflight. Je vérifie ensuite les en-têtes de réponse et les règles de la passerelle ou du serveur. Une requête peut atteindre l’API mais sa réponse être illisible par le JavaScript. Je configure les origines nécessaires au lieu de désactiver les protections du navigateur.",
          "example": "Réponse illustrative à un preflight pour une origine autorisée et un appel PATCH. Les réponses réelles doivent aussi contenir les en-têtes CORS pertinents.",
          "code": "HTTP/1.1 204 No Content\nAccess-Control-Allow-Origin: https://app.example.com\nAccess-Control-Allow-Methods: PATCH\nAccess-Control-Allow-Headers: Content-Type, Authorization\nVary: Origin",
          "language": "http",
          "deepDive": "Pour une application à https://app.example.com appelant https://api.example.com, la réponse doit autoriser l’origine selon le contrat. Lorsque des credentials sont employés, l’origine générique ne convient pas. Si le serveur renvoie dynamiquement une origine autorisée, la mise en cache doit tenir compte de Vary: Origin. Vérifiez CORS séparément de l’autorisation API.\n\nSource : [Documentation de référence](https://fetch.spec.whatwg.org/#http-cors-protocol)"
        },
        {
          "id": "api-10",
          "question": "Que mettre dans un contrat OpenAPI pour éviter les malentendus ?",
          "answer": "Un document OpenAPI décrit les opérations, paramètres, corps de requête, schémas de réponse et mécanismes de sécurité. Je documente les statuts d’erreur, champs requis, formats, règles de pagination et exemples représentatifs. Le contrat doit être versionné, validé et cohérent avec l’API ; il ne remplace ni les tests de compatibilité ni les règles métier.",
          "example": "Extrait minimal d’un document OpenAPI valide ; ajoutez schémas de réponse et sécurité pour le contrat réel.",
          "code": "{\n  \"openapi\": \"3.1.0\",\n  \"info\": {\"title\": \"Orders\", \"version\": \"1.0.0\"},\n  \"paths\": {\n    \"/orders/{id}\": {\n      \"get\": {\n        \"parameters\": [{\n          \"name\": \"id\", \"in\": \"path\", \"required\": true,\n          \"schema\": {\"type\": \"integer\"}\n        }],\n        \"responses\": {\n          \"200\": {\"description\": \"Order\"},\n          \"404\": {\"description\": \"Order not found\"}\n        }\n      }\n    }\n  }\n}",
          "language": "json",
          "deepDive": "Un schéma décrit la forme des données mais pas forcément toutes les contraintes entre champs ou la politique d’autorisation. Utilisez descriptions et exemples pour préciser ces points. Une génération de client à partir du contrat peut être utile si les schémas sont stables ; évitez de publier des secrets ou des réponses internes d’erreur.\n\nSource : [Documentation de référence](https://spec.openapis.org/oas/latest.html)"
        },
        {
          "id": "api-11",
          "question": "Comment une API valide-t-elle un access token sans devenir serveur d’identité ?",
          "answer": "Dans une architecture OAuth, le resource server accepte un access token destiné à sa ressource, vérifie qu’il est valide et autorise l’opération selon ses permissions et le contexte métier. Selon le format et l’architecture, il peut vérifier un JWT localement ou introspecter un token opaque auprès du serveur d’autorisation. Il ne devrait pas recevoir ni traiter directement le mot de passe de l’utilisateur.",
          "deepDive": "Un token valable pour une autre API ne doit pas être accepté. Le mécanisme de validation vérifie les propriétés selon son contrat, notamment expiration et audience lorsqu’elles s’appliquent. Les erreurs d’authentification et d’autorisation doivent être distinctes. Les règles de propriété des ressources restent nécessaires après la validation du token.\n\nSource : [Documentation de référence](https://www.rfc-editor.org/rfc/rfc6750.html)"
        },
        {
          "id": "api-12",
          "question": "Quand choisir GraphQL plutôt que des ressources HTTP classiques ?",
          "answer": "GraphQL permet aux clients de demander une sélection de champs à travers un schéma typé ; il peut être adapté aux interfaces avec plusieurs besoins de lecture. Une API orientée ressources HTTP bénéficie de contrats simples, de la sémantique des méthodes et de mécanismes de cache familiers. Je choisis selon les écrans, les accès aux données, l’évolution du contrat et les capacités d’exploitation.",
          "deepDive": "GraphQL ne supprime pas les requêtes coûteuses : une profondeur ou complexité de requête mal contrôlée et des resolvers naïfs peuvent créer un N+1. Une API REST peut également offrir projections ou endpoints agrégés. Les deux modèles exigent autorisation au niveau des données, validation et observabilité.\n\nSource : [Documentation de référence](https://graphql.org/learn/)"
        }
      ]
    }
  ]
};
