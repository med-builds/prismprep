import type { InterviewCategory } from '@core/models/interview.models';

export const restApiCategory: InterviewCategory = {
  id: 'rest-api',
  title: 'APIs & Web',
  color: 'background: var(--mat-sys-tertiary); color: var(--mat-sys-on-tertiary)',
  description: 'HTTP, ressources, contrats, pagination, concurrence et temps réel',
  i18n: {
    en: {
      title: 'APIs & Web',
      description: 'HTTP, resources, contracts, pagination, concurrency and real time',
    },
  },
  sections: [
    {
      id: 'api-http-rest',
      title: 'HTTP & Fondamentaux REST',
      i18n: {
        en: {
          title: 'HTTP & REST Fundamentals',
        },
      },
      questions: [
        {
          id: 'api-v3-network',
          question: 'Que se passe-t-il quand un navigateur appelle une URL HTTPS ?',
          i18n: {
            en: {
              question: 'What happens when a browser calls an HTTPS URL?',
            },
          },
          answer:
            "Le navigateur résout le nom (DNS), établit ou réutilise la connexion, négocie TLS et HTTP, puis échange requête et réponse. HTTP/2 multiplexe des flux sur TCP ; HTTP/3 s'appuie sur QUIC. Cache, service worker et réutilisation peuvent éviter une partie du chemin.",
          example:
            'Un premier appel peut payer DNS/TLS ; une navigation suivante peut utiliser une connexion chaude.',
          deepDive:
            "Utilisez waterfall pour distinguer DNS, connexion, TTFB et téléchargement. Un TTFB élevé n'est pas toujours une lenteur du serveur seul.",
        },
        {
          id: 'api-v3-resource',
          question: "Comment modéliser les ressources d'une API REST et choisir leurs URLs ?",
          i18n: {
            en: {
              question: 'How do you model REST resources and choose URLs?',
            },
          },
          answer:
            "REST structure les interactions autour de ressources, représentations et méthodes HTTP cohérentes. Une URL identifie une ressource ; les méthodes expriment l'opération. Les actions métier peuvent être des ressources ou sous-ressources explicites plutôt que des verbes arbitraires.",
          example:
            "POST /orders crée, GET /orders/42 lit, POST /orders/42/cancellations exprime une demande d'annulation.",
          deepDive:
            "Définissez statuts, erreurs, cache et identités, puis vérifiez que les clients peuvent traiter chaque résultat. N'assimilez pas REST à n'importe quelle API JSON.",
        },
        {
          id: 'api-2',
          question:
            "Quelle est la sémantique des méthodes HTTP et que signifie l'idempotence en pratique ?",
          i18n: {
            en: {
              question:
                'What is the semantics of HTTP methods and what does idempotency mean in practice?',
            },
          },
          answer:
            "Une méthode HTTP est safe si l'effet demandé est en lecture ; des logs incidents restent possibles. Idempotente signifie que l'effet voulu de plusieurs requêtes identiques équivaut à un seul. GET, PUT et DELETE le sont selon leur contrat ; POST et PATCH ne le sont pas automatiquement.",
          code: 'POST /v1/payments HTTP/1.1\nIdempotency-Key: 9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d\nContent-Type: application/json\n\n{ "orderId": "ord_42", "amountCents": 4900 }',
          language: 'http',
          deepDive:
            "Scope la clé par principal et opération ; réclamer atomiquement la clé et effectuer l'effet durable, comparer le hash de payload, conserver la réponse et gérer les appels en cours/expiry. Pour un prestataire externe, réconciliez aussi sa clé.",
          example:
            'POST /payments avec Idempotency-Key peut permettre un retry de la même intention, sans double débit si le serveur implémente correctement le contrat.',
        },
        {
          id: 'api-3',
          question:
            'Quels codes de statut HTTP choisir dans une API REST et comment formater les erreurs ?',
          i18n: {
            en: {
              question:
                'Which HTTP status codes should a REST API return and how should errors be formatted?',
            },
          },
          answer:
            'Choisissez 200 pour succès avec réponse, 201 pour création (Location si approprié), 202 pour acceptation non terminée, 204 sans corps. 400/422 indiquent des entrées invalides selon le contrat, 401 une authentification requise avec challenge, 403 un refus ; 409 un conflit. Les 502/503/504 décrivent différents échecs de passerelle/service.',
          deepDive:
            'Problem Details RFC 9457 fournit un format standard. Ne révélez pas de stack trace ni de données sensibles ; construisez un contrat stable de validation.',
          example:
            'Une commande créée retourne 201 ; une création conflictuelle retourne 409 avec un problème compréhensible.',
        },
        {
          id: 'api-1',
          question:
            'Comment concevoir le cache HTTP côté client et CDN (Cache-Control, ETag, 304) ?',
          i18n: {
            en: {
              question:
                'How does HTTP caching work across browsers and CDNs (Cache-Control, ETag, 304)?',
            },
          },
          answer:
            'Cache-Control règle stockage et réutilisation. no-cache exige revalidation ; no-store demande de ne pas stocker. Un ETag représente une version opaque de la ressource et If-None-Match peut obtenir 304. If-Match protège une mutation conditionnelle et peut échouer avec 412.',
          deepDive:
            "Utilisez Vary selon les dimensions de réponse et n'ouvrez pas le cache partagé pour des données privées. no-store ne supprime pas rétroactivement des copies externes.",
          example:
            'Un catalogue public peut être cacheable ; une réponse personnelle nécessite une politique privée adaptée. Une ressource modifiée depuis la lecture échoue à If-Match.',
        },
        {
          id: 'api-v4-browser-trace',
          question:
            'Un appel fonctionne avec curl mais échoue dans le navigateur : où cherchez-vous la cause ?',
          i18n: {
            en: {
              question: 'An API call works with curl but fails in a browser: where do you look?',
            },
          },
          answer:
            'Consultez Network et Console : URL, DNS/TLS, statut, éventuel preflight OPTIONS, origine, credentials, Content-Type et réponse. curl ne reproduit pas les règles CORS du navigateur. Vérifiez séparément le serveur et le comportement de la page.',
          example:
            'Un GET de même endpoint passe en curl mais le navigateur bloque la lecture de la réponse ; contrôlez Access-Control-Allow-Origin et le contrat de credentials.',
          deepDive:
            'Un 401 est une réponse serveur et une erreur réseau peut masquer une réponse CORS. Ne corrigez pas en autorisant toutes les origines avec des cookies ; testez le scénario dans un navigateur.',
        },
      ],
    },
    {
      id: 'api-design-evolution',
      title: 'Évolution, Contrat & Comparatifs',
      i18n: {
        en: {
          title: 'Evolution, Contracts & Trade-offs',
        },
      },
      questions: [
        {
          id: 'api-6',
          question:
            'Comment concevoir la pagination, le filtrage et le tri sur un endpoint de collection ?',
          i18n: {
            en: {
              question:
                'How should you design pagination, filtering, and sorting on a collection endpoint?',
            },
          },
          answer:
            'Bornez limit, validez filtres et clés de tri, et utilisez un ordre stable avec tie-breaker. Pour des flux profonds, un curseur opaque encode la position de reprise selon un contrat versionné ; OFFSET peut suffire à de petites listes administratives.',
          code: 'GET /v1/orders?status=PAID&sort=-createdAt&limit=20&cursor=MjAyNi0xMi0yN180Mg\n-> { "items": [...], "nextCursor": "MjAyNi0xMi0yMF8xOA", "hasMore": true }',
          language: 'http',
          deepDive:
            "Base64URL n'offre ni confidentialité ni intégrité. Validez la structure, périmètre, tri et filtres ; signez si le contrat exige une protection contre modification.",
          example:
            'GET /orders?limit=20&cursor=... renvoie items et nextCursor ; le serveur contrôle les tailles et filtres autorisés.',
        },
        {
          id: 'api-v3-concurrency',
          question: 'Comment éviter les mises à jour perdues entre deux clients HTTP ?',
          i18n: {
            en: {
              question: 'How do you avoid lost HTTP updates between two clients?',
            },
          },
          answer:
            "Renvoyez une version ou un ETag fort lors de la lecture. Le client transmet If-Match pour une mutation dépendant de cette version ; le serveur compare atomiquement avant d'écrire. Une précondition périmée retourne 412.",
          example:
            'Deux utilisateurs lisent ETag v1 ; A modifie la ressource, B envoie encore v1 et reçoit un conflit de précondition.',
          deepDive:
            "Ne comparez pas une version uniquement en mémoire puis écrivez séparément. Utilisez la condition dans la transaction ; l'UI recharge et permet un arbitrage.",
        },
        {
          id: 'api-5',
          question:
            'Comment faire évoluer une API REST en production sans casser les clients existants ?',
          i18n: {
            en: {
              question:
                'How do you evolve a production REST API without breaking existing clients?',
            },
          },
          answer:
            "Préférez les changements compatibles : champs optionnels, contrat d'erreurs stable et migrations progressives. Pour une rupture nécessaire, versionnez selon les consommateurs (URL ou media type) avec annonce de dépréciation et date de retrait. Testez la compatibilité des clients existants.",
          deepDive:
            "Conservez les lectures/écritures compatibles durant expand/contract. Définissez qui migre, comment mesurer son adoption et quand retirer l'ancien comportement.",
          example:
            'Ajouter un champ facultatif est souvent compatible mais peut poser problème à un client qui rejette les champs inconnus.',
        },
        {
          id: 'api-10',
          question:
            "Comment garantir qu'une documentation OpenAPI reste fidèle au code en production ?",
          i18n: {
            en: {
              question: 'How do you keep OpenAPI documentation aligned with production code?',
            },
          },
          answer:
            "Contract-first définit OpenAPI avant implémentation et peut générer des interfaces/clients. Code-first produit un schéma à partir des annotations et du code. Les deux nécessitent des tests de conformité et de compatibilité pour éviter une documentation qui diverge de l'exécution.",
          deepDive:
            "Testez un vrai endpoint et son statut/corps contre le schéma versionné. La génération n'est pas une preuve de conformité runtime.",
          example:
            'Une PR retire un champ lu par un client : un diff OpenAPI ou un test de contrat doit détecter la rupture.',
        },
        {
          id: 'api-13',
          question: 'Comment concevoir des webhooks fiables (signatures, retries, ordre) ?',
          i18n: {
            en: {
              question: 'How do you design reliable webhooks (signatures, retries, ordering)?',
            },
          },
          answer:
            "Un webhook fiable inclut un ID d'événement stable et un timestamp dans les données signées. Le récepteur vérifie la signature sur les octets bruts et la fraîcheur, puis accepte durablement l'événement avant d'envoyer 2xx. Les livraisons peuvent être dupliquées et désordonnées.",
          deepDive:
            'Incluez le timestamp dans le message HMAC, testez signature invalide et date périmée, comparez les digests à longueur valide en temps constant. Traitez rotation des secrets, déduplication et ordre métier.',
          example:
            "Le prestataire renvoie un événement après timeout ; une contrainte d'unicité sur l'ID scoped empêche une seconde application.",
        },
        {
          id: 'api-14',
          question: 'Quand choisir WebSockets, Server-Sent Events (SSE) ou Long Polling ?',
          i18n: {
            en: {
              question:
                'When should you choose WebSockets, Server-Sent Events (SSE), or Long Polling?',
            },
          },
          answer:
            'SSE diffuse du serveur au client sur HTTP ; WebSocket est bidirectionnel ; long polling répète des requêtes longues. Choisissez selon les besoins de sens des échanges, fréquence, reprise et infrastructure. Un chat peut utiliser SSE pour recevoir et POST pour écrire.',
          deepDive:
            "Last-Event-ID communique un curseur mais ne garantit pas qu'un serveur conserve les événements. Implémentez replay, autorisation, heartbeats et budget de connexions.",
          example:
            'Un flux de notifications peut utiliser SSE ; une collaboration interactive à haute fréquence peut justifier WebSocket.',
        },
        {
          id: 'api-12',
          question: "Comment choisir entre REST, GraphQL et gRPC selon le cas d'usage ?",
          i18n: {
            en: {
              question: 'How do you choose between REST, GraphQL, and gRPC for a given use case?',
            },
          },
          answer:
            "REST s'appuie souvent sur HTTP et des ressources ; GraphQL laisse le client sélectionner des champs ; gRPC propose des contrats Protobuf et streaming via son transport. Comparez clients, frontières réseau, cache, migration et complexité opérationnelle.",
          deepDive:
            "GraphQL demande contrôle d'accès par champ/objet et coût de requête ; DataLoader peut réduire N+1. gRPC-Web n'offre pas nécessairement toutes les capacités du protocole natif côté navigateur.",
          example:
            'Une API publique CRUD utilise REST ; un graphe complexe de lecture peut justifier GraphQL ; une communication interne typée peut utiliser gRPC.',
        },
        {
          id: 'api-v4-error-contract',
          question:
            'Une création de commande expire côté client : comment distinguer un échec d’une création déjà réussie ?',
          i18n: {
            en: {
              question:
                'A create-order request times out: how do you distinguish failure from an already successful creation?',
            },
          },
          answer:
            'Un timeout signifie que la réponse manque, pas que le serveur a annulé l’opération. Utilisez un identifiant client unique ou une clé d’idempotence associée à la même intention ; fournissez une lecture de statut ou réexécutez avec cette même clé selon le contrat.',
          example:
            'Le client transmet orderRef=abc ; une seconde tentative avec le même contenu retourne la commande déjà créée. Un contenu différent avec la même clé doit être refusé.',
          deepDive:
            'Testez deux tentatives simultanées, sauvegarde réussie suivie de réponse perdue et utilisateur non autorisé. Une nouvelle clé peut créer une nouvelle commande. Documentez rétention et règles de replay.',
        },
      ],
    },
  ],
};
