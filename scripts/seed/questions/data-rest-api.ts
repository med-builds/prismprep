import type { InterviewCategory } from '@core/models/interview.models';

export const restApiCategory: InterviewCategory = {
  id: 'rest-api',
  title: 'APIs & Web',
  color: 'background: var(--mat-sys-tertiary); color: var(--mat-sys-on-tertiary)',
  description: 'REST, sémantique HTTP, idempotence, versioning, pagination et GraphQL',
  i18n: {
    en: {
      title: 'APIs & Web',
      description: 'REST, HTTP semantics, idempotency, versioning, pagination, and GraphQL',
    },
  },
  sections: [
    {
      id: 'api-http-rest',
      title: 'HTTP & Fondamentaux REST',
      i18n: { en: { title: 'HTTP & REST Fundamentals' } },
      questions: [
        {
          id: 'api-2',
          question: 'Quelle est la sémantique des méthodes HTTP et que signifie l\'idempotence en pratique ?',
          i18n: { en: { question: 'What is the semantics of HTTP methods and what does idempotency mean in practice?' } },
          answer:
            'Une méthode est **sûre** si elle ne modifie pas l\'état serveur (`GET`, `HEAD`), et **idempotente** si l\'exécuter 1 fois ou 5 fois produit le même état final sur le serveur (`GET`, `PUT`, `DELETE`).\n\n- **`PUT`** remplace entièrement la ressource (idempotent).\n- **`PATCH`** applique une modification partielle.\n- **`POST`** crée une ressource ou déclenche une action (non idempotent par défaut).\n\nEn production (paiements, commandes), rendez vos `POST` critiques idempotents grâce à un header **`Idempotency-Key`** (UUID généré par le client) stocké en base avec la réponse afin qu\'un retry réseau ne débite jamais deux fois le client.',
          code: `POST /v1/payments HTTP/1.1
Idempotency-Key: 9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d
Content-Type: application/json

{ "orderId": "ord_42", "amountCents": 4900 }`,
          language: 'http',
          deepDive: `# Implémenter \`Idempotency-Key\` proprement

1. Stockez \`(idempotency_key, request_hash, status, response_body)\` avec une contrainte \`UNIQUE\` sur \`idempotency_key\`.
2. Si la clé existe déjà avec le même \`request_hash\`, renvoyez la réponse mémorisée (ou \`409 Conflict\` si la première requête est encore en cours).
3. Si la même clé est réutilisée avec un payload différent, renvoyez \`422 Unprocessable Content\`.`,
        },
        {
          id: 'api-3',
          question: 'Quels codes de statut HTTP choisir dans une API REST et comment formater les erreurs ?',
          i18n: { en: { question: 'Which HTTP status codes should a REST API return and how should errors be formatted?' } },
          answer:
            'Les distinctions les plus vérifiées en entretien :\n\n- **`200 OK`** (réponse avec corps), **`201 Created`** (avec header `Location`), **`202 Accepted`** (traitement asynchrone lancé), **`204 No Content`** (suppression ou mise à jour sans corps).\n- **`400 Bad Request`** (syntaxe JSON invalide) vs **`422 Unprocessable Content`** (syntaxe valide mais règle métier/validation violée).\n- **`401 Unauthorized`** (non authentifié) vs **`403 Forbidden`** (authentifié mais sans permission).\n- **`404 Not Found`**, **`409 Conflict`** (doublon ou conflit de version optimiste), **`429 Too Many Requests`**.\n- **`500`** (bug interne), **`502/503/504`** (dépendance amont indisponible ou timeout).\n\nStandardisez le corps d\'erreur avec **RFC 9457 (`application/problem+json`)** : `type`, `title`, `status`, `detail` et champs en erreur.',
          deepDive: `# Ne jamais renvoyer \`200 OK\` avec \`{ "error": true }\`

Casser la sémantique HTTP empêche les proxies, CDN, clients HTTP et outils de monitoring (Prometheus/Datadog) de distinguer automatiquement les succès des erreurs 4xx (erreurs client) et 5xx (pannes serveur).`,
        },
        {
          id: 'api-1',
          question: 'Comment concevoir le cache HTTP côté client et CDN (Cache-Control, ETag, 304) ?',
          i18n: { en: { question: 'How does HTTP caching work across browsers and CDNs (Cache-Control, ETag, 304)?' } },
          answer:
            'Le cache HTTP évite des requêtes inutiles et réduit drastiquement la charge serveur :\n\n- **Assets statiques hashés** (`main.a8f3c.js`) : `Cache-Control: public, max-age=31536000, immutable`.\n- **Données dynamiques / APIs** : `Cache-Control: private, no-cache` combiné à un **`ETag`** (hash du contenu). Le client renvoie `If-None-Match: "<etag>"` ; si la ressource n\'a pas changé, le serveur répond **`304 Not Modified`** sans corps.\n- **`ETag` sert aussi au contrôle de concurrence optimiste** : un client envoie `If-Match: "<etag>"` sur un `PUT`/`PATCH` ; si un autre utilisateur a modifié la ressource entre-temps, le serveur renvoie `412 Precondition Failed`.',
          deepDive: `# \`no-cache\` vs \`no-store\`

- **\`no-cache\`** autorise le stockage en cache mais oblige à revalider auprès du serveur (\`ETag\`) avant réutilisation.
- **\`no-store\`** interdit tout stockage sur disque ou proxy (obligatoire pour des données bancaires ou médicales sensibles).`,
        },
      ],
    },
    {
      id: 'api-design-evolution',
      title: 'Évolution, Contrat & Comparatifs',
      i18n: { en: { title: 'Evolution, Contracts & Trade-offs' } },
      questions: [
        {
          id: 'api-5',
          question: 'Comment faire évoluer une API REST en production sans casser les clients existants ?',
          i18n: { en: { question: 'How do you evolve a production REST API without breaking existing clients?' } },
          answer:
            'La meilleure stratégie est d\'abord d\'**éviter les changements cassants** : ajouter des champs optionnels, ne jamais renommer ou changer le type d\'un champ existant, et appliquer le pattern **Expand and Contract** (ajouter le nouveau champ, migrer les clients, annoncer la dépréciation via headers `Deprecation` / `Sunset`, puis supprimer l\'ancien).\n\nLorsqu\'une rupture est inévitable, le **versioning par préfixe d\'URL** (`/v1/`, `/v2/`) reste le plus lisible, testable et compatible avec tous les proxies/caches, à condition de limiter le nombre de versions majeures maintenues en parallèle.',
          deepDive: `# Versioning URL vs Header

- **URL (\`/v1/orders\`)** : explicite dans les logs, facile à router au niveau API Gateway et à tester dans un navigateur.
- **Header (\`Accept: application/vnd.prism.v2+json\`)** : URLs pures, mais moins visible et plus complexe à cacher (nécessite \`Vary: Accept\`).`,
        },
        {
          id: 'api-6',
          question: 'Comment concevoir la pagination, le filtrage et le tri sur un endpoint de collection ?',
          i18n: { en: { question: 'How should you design pagination, filtering, and sorting on a collection endpoint?' } },
          answer:
            'Imposez toujours une **taille de page bornée** (`limit` par défaut à 20, maximum à 100) pour empêcher un client de dumper toute la base en une requête.\n\nUtilisez la **pagination par curseur opaque** (`?limit=20&cursor=eyJj...`, retournant `nextCursor` et `hasMore`) pour les flux volumineux ou mis à jour fréquemment, et n\'utilisez `page`/`size` que pour des tables d\'administration de taille modérée. Validez les champs de tri (`?sort=-createdAt`) contre une **liste blanche stricte** pour éviter toute injection SQL ou tri sur une colonne non indexée.',
          code: `GET /v1/orders?status=PAID&sort=-createdAt&limit=20&cursor=MjAyNi0xMi0yN180Mg
-> { "items": [...], "nextCursor": "MjAyNi0xMi0yMF8xOA", "hasMore": true }`,
          language: 'http',
          deepDive: `# Pourquoi un curseur opaque (Base64)

Encoder \`{ createdAt, id }\` en Base64URL évite que les clients ne dépendent de la structure interne de votre tri, vous permettant de changer l'indexation côté serveur sans casser les intégrations.`,
        },
        {
          id: 'api-10',
          question: 'Comment garantir qu\'une documentation OpenAPI reste fidèle au code en production ?',
          i18n: { en: { question: 'How do you keep OpenAPI documentation aligned with production code?' } },
          answer:
            'Une documentation écrite à la main dans un wiki devient obsolète en quelques semaines. Deux approches fiables :\n\n- **Contract-first (Design-first)** : on écrit le fichier `openapi.yaml` en premier, on génère les DTO/clients TypeScript et interfaces serveur à la compilation, et la CI bloque tout changement cassant (`oasdiff`). Idéal pour les APIs publiques ou partagées entre plusieurs équipes.\n- **Code-first** : les annotations serveur (`springdoc-openapi`) génèrent le schéma automatiquement, et un test d\'intégration vérifie la conformité des réponses réelles au schéma.',
          deepDive: `# Tests de contrat

Dans une architecture multi-équipes, des outils comme **OpenAPI diff** (vérification de rétrocompatibilité en PR) ou **Pact** (Consumer-Driven Contract Testing) détectent avant déploiement qu'un producteur a supprimé un champ encore lu par un consommateur.`,
        },
        {
          id: 'api-12',
          question: 'Comment choisir entre REST, GraphQL et gRPC selon le cas d\'usage ?',
          i18n: { en: { question: 'How do you choose between REST, GraphQL, and gRPC for a given use case?' } },
          answer:
            '- **REST (HTTP/JSON)** : standard universel pour les APIs publiques et CRUD classiques ; profite nativement du cache HTTP/CDN, des codes de statut et d\'un outillage omniprésent.\n- **GraphQL** : pertinent quand un même backend alimente des clients très différents (mobile, web, TV) qui souffrent d\'*over-fetching* ou d\'appels en cascade sur un graphe d\'entités complexe. Attention aux coûts cachés : perte du cache HTTP simple, problème N+1 résolu par **DataLoader**, et nécessité de limiter la profondeur/complexité des requêtes.\n- **gRPC (HTTP/2 + Protobuf)** : binaire, typage strict, streaming bidirectionnel ; excellent pour la **communication interne entre microservices** à faible latence, moins adapté aux appels directs depuis un navigateur.',
          deepDive: `# Sécuriser une API GraphQL

Sans protection, un client malveillant peut envoyer une requête récursive (\`user { friends { friends { ... } } }\`) qui met le serveur à genoux. Imposez toujours : limite de profondeur, coût maximal par requête, désactivation de l'introspection en production (pour les APIs privées) et **DataLoader** pour regrouper les requêtes SQL.`,
        },
        {
          id: 'api-13',
          question: 'Comment concevoir des webhooks fiables (signatures, retries, ordre) ?',
          i18n: { en: { question: 'How do you design reliable webhooks (signatures, retries, ordering)?' } },
          answer:
            'Côté **émetteur** : livrez de manière asynchrone avec retries exponentiels, incluez un identifiant d\'événement unique et un timestamp, et signez le corps brut en **HMAC-SHA256** dans un header dédié.\n\nCôté **récepteur** : vérifiez la signature en temps constant (et rejetez les timestamps trop anciens contre le *replay*), répondez `200 OK` immédiatement après mise en file interne (pour ne pas déclencher le timeout de l\'émetteur), et dédupliquez chaque `event_id` en base car les webhooks sont livrés *at-least-once* et parfois dans le désordre.',
          deepDive: `# Vérification HMAC sûre

Calculez le HMAC sur le **corps brut (raw bytes)** avant tout parsing JSON (un re-stringify peut modifier l'ordre des clés ou les espaces) et comparez les digests avec \`crypto.timingSafeEqual\` pour éviter les attaques par canal auxiliaire temporel.`,
        },
        {
          id: 'api-14',
          question: 'Quand choisir WebSockets, Server-Sent Events (SSE) ou Long Polling ?',
          i18n: { en: { question: 'When should you choose WebSockets, Server-Sent Events (SSE), or Long Polling?' } },
          answer:
            '- **SSE (Server-Sent Events)** : flux **unidirectionnel serveur → client** sur simple HTTP (streaming de réponses LLM, notifications, suivi de build). Plus simple que WebSockets, passe facilement les proxies HTTP/2 et gère la reconnexion automatique (`Last-Event-ID`).\n- **WebSockets** : connexion TCP **bidirectionnelle full-duplex** à très faible latence, nécessaire pour le chat temps réel, les jeux ou l\'édition collaborative.\n- **Long Polling** : solution de repli simple quand les mises à jour sont rares ou que l\'infrastructure réseau bloque les connexions persistantes.',
          deepDive: `# Coût opérationnel des connexions persistantes

Les connexions SSE et WebSockets maintiennent des descripteurs de fichiers ouverts sur les serveurs : surveillez les limites \`ulimit\`, les timeouts d'inactivité des load balancers (envoyez des *heartbeats* / pings réguliers) et les redémarrages progressifs (*graceful draining*).`,
        },
      ],
    },
  ],
};