import type { InterviewCategory } from '@core/models/interview.models';

export const systemDesignCategory: InterviewCategory = {
  id: 'system-design',
  title: 'System Design & Microservices',
  color: 'background: var(--mat-sys-primary); color: var(--mat-sys-on-primary)',
  description: 'Scalabilité, cache, résilience, messaging, cohérence et cas pratiques',
  i18n: {
    en: {
      title: 'System Design & Microservices',
      description:
        'Scalability, caching, resilience, messaging, consistency, and design case studies',
    },
  },
  sections: [
    {
      id: 'sd-foundations',
      title: 'Scalabilité, Cache & Trafic',
      i18n: {
        en: {
          title: 'Scalability, Caching & Traffic',
        },
      },
      questions: [
        {
          id: 'sd-v3-sizing',
          question:
            'Comment commencer un entretien System Design par les exigences et le dimensionnement ?',
          i18n: {
            en: {
              question: 'How do you start system design with requirements and sizing?',
            },
          },
          answer:
            "Clarifiez les parcours, données, disponibilité, sécurité et objectifs de latence. Estimez trafic moyen/pic, volume par opération et rétention. Utilisez des hypothèses explicites avec unités pour comparer l'architecture minimale aux besoins.",
          example:
            'Hypothèse : 100 000 opérations/jour × 2 Ko ≈ 200 Mo/jour hors index/réplication. Le pic peut différer fortement de la moyenne.',
          deepDive:
            "Identifiez l'exigence dominante puis annoncez ce que vous simplifiez. Expliquez comment une mesure réelle conduirait à revoir le dimensionnement.",
        },
        {
          id: 'sd-1',
          question:
            'Comment choisir entre scaling vertical, scaling horizontal et sharding de base de données ?',
          i18n: {
            en: {
              question:
                'How do you choose between vertical scaling, horizontal scaling, and database sharding?',
            },
          },
          answer:
            "Scaling vertical augmente les ressources d'un nœud ; horizontal ajoute des instances et répartit la charge. Le sharding divise les données selon une clé et complexifie transactions, jointures et rééquilibrage. Commencez par identifier le goulot et les objectifs de capacité et disponibilité.",
          deepDive:
            "Une clé tenant_id limite certains accès inter-shards mais peut concentrer un gros tenant. Testez distribution, reprise et coût d'exploitation.",
          example:
            "Un backend CPU saturé peut ajouter des instances stateless ; une DB lente exige d'abord d'analyser requêtes, index et réplication.",
        },
        {
          id: 'sd-2',
          question:
            'Comment fonctionne un Load Balancer (L4 vs L7) et comment gérer la disponibilité ?',
          i18n: {
            en: {
              question:
                'How does a Load Balancer (L4 vs L7) work and how do you ensure high availability?',
            },
          },
          answer:
            "Un load balancer répartit les connexions ou requêtes entre cibles. L4 travaille sur l'adresse/port et transport ; L7 peut comprendre HTTP, router et terminer TLS selon le produit. Health checks, retrait de cible et drainage limitent les interruptions mais ne sont pas instantanés.",
          deepDive:
            "Séparez health checks d'authentification, prévoyez timeouts et drainage. Une session externe ou stateless réduit la dépendance à un seul nœud.",
          example:
            'Router /api/orders et /api/search vers deux services en L7 ; utiliser least connections si les connexions ont des durées variables.',
        },
        {
          id: 'sd-3',
          question:
            'Quelles stratégies de cache distribué utilisez-vous et comment prévenir le cache stampede ?',
          i18n: {
            en: {
              question:
                'Which distributed caching strategies do you use and how do you prevent a cache stampede?',
            },
          },
          answer:
            "Avec cache-aside, l'application lit le cache puis la source à un miss, et invalide lors d'une mutation. TTL borne certaines données obsolètes. Les recharges concurrentes d'une clé chaude nécessitent coalescing ou verrou/lease correctement conçu ; le jitter désynchronise surtout différentes expirations.",
          deepDive:
            "Utilisez version, invalidation après commit, TTL et éventuellement single-flight selon l'invariant. Une donnée critique doit être revalidée par sa source d'autorité.",
          example:
            "Après mise à jour d'un prix, un lecteur ancien peut remettre une valeur obsolète en cache si le refill concurrence l'invalidation.",
        },
        {
          id: 'sd-12',
          question: 'Comment concevoir un système de Rate Limiting distribué ?',
          i18n: {
            en: {
              question: 'How do you design a distributed Rate Limiter?',
            },
          },
          answer:
            'Un limiteur borne le trafic selon un quota et une fenêtre définis. Fixed window est simple mais autorise des pics à la frontière ; token bucket autorise un burst puis recharge à un débit moyen ; sliding window estime le trafic récent. Redis peut effectuer une décision atomique sur une clé de quota.',
          code: '-- Fenêtre propre à chaque clé, démarrant au premier appel.\n-- ARGV : durée en secondes et limite, entiers positifs contrôlés par l\'application.\nlocal current = redis.call("INCR", KEYS[1])\nif current == 1 then redis.call("EXPIRE", KEYS[1], ARGV[1]) end\nreturn current <= tonumber(ARGV[2])',
          language: 'lua',
          deepDive:
            'Une fenêtre calendaire utilise une clé qui inclut un numéro de fenêtre calculé avec une horloge cohérente. Le compteur ci-dessus expire 60 s après le premier appel. Token bucket suit une réserve et sa recharge atomiquement. Choisissez fail-open/closed selon le risque.',
          example:
            'Pour une fenêtre de 60 s démarrant à 12:00:15, une rafale à 12:01:14 suivie d’une autre après 12:01:15 peut passer. Ce n’est pas une fenêtre calendaire alignée sur 12:01:00.',
        },
      ],
    },
    {
      id: 'sd-distributed-resilience',
      title: 'Systèmes Distribués, Messaging & Résilience',
      i18n: {
        en: {
          title: 'Distributed Systems, Messaging & Resilience',
        },
      },
      questions: [
        {
          id: 'sd-6',
          question:
            "Comment le théorème CAP et la cohérence éventuelle guident-ils vos choix d'architecture ?",
          i18n: {
            en: {
              question:
                'How do the CAP theorem and eventual consistency guide architecture decisions?',
            },
          },
          answer:
            "CAP décrit un compromis lors d'une partition : linéarizabilité (un historique cohérent) ou disponibilité définie par la réponse de chaque nœud non défaillant. Un système peut prendre des décisions différentes selon l'opération. PACELC rappelle qu'en fonctionnement normal latence et cohérence sont aussi à arbitrer.",
          deepDive:
            "La cohérence éventuelle exige une stratégie de convergence et de conflit. Documentez les garanties lues par l'utilisateur, comme read-your-writes, et ne les remplacez pas par une animation optimiste trompeuse.",
          example:
            'Une réservation peut être refusée pendant une partition pour préserver le stock ; un compteur approximatif peut être lu avec retard.',
        },
        {
          id: 'sd-v3-replication',
          question:
            "Qu'apportent la réplication synchrone et asynchrone, et comment gérer un failover ?",
          i18n: {
            en: {
              question:
                'What are synchronous and asynchronous replication, and how do you handle failover?',
            },
          },
          answer:
            "La réplication synchrone peut attendre une confirmation avant commit selon la configuration, avec un coût de latence. L'asynchrone réduit cette attente mais permet un retard. Un failover exige détection, choix d'un primaire et protection contre deux primaires concurrents.",
          example:
            'Après une panne de primaire asynchrone, les derniers commits peuvent ne pas être présents sur le nouveau primaire.',
          deepDive:
            'Définissez RPO et RTO, surveillez lag et disponibilité, testez la promotion et fencing. La réplication ne remplace pas une sauvegarde indépendante.',
        },
        {
          id: 'sd-5',
          question:
            'Quand utiliser une file de messages (RabbitMQ / Kafka) et comment garantir une livraison fiable ?',
          i18n: {
            en: {
              question:
                'When should you use a message broker (RabbitMQ/Kafka) and how do you guarantee reliable delivery?',
            },
          },
          answer:
            "Une file découple les producteurs et consommateurs ; un journal comme Kafka permet lecture par offsets selon une politique de rétention. Les garanties d'ack, ordre et livraison varient selon le système. Un outbox transactionnel persiste l'événement avec la mutation ; le relay peut republier, donc le consommateur doit être idempotent.",
          deepDive:
            'Acquittez après effet durable du consommateur, dédupliquez dans la même transaction si possible. Prévoyez retry borné, traitement des messages impossibles et observabilité.',
          example:
            'Un service enregistre commande et événement dans une même transaction. Si la publication échoue, le relay reprend.',
        },
        {
          id: 'ms-7',
          question:
            'Comment rendre les appels entre services résilients (Timeouts, Retries, Circuit Breaker, Bulkhead) ?',
          i18n: {
            en: {
              question:
                'How do you make inter-service calls resilient (Timeouts, Retries, Circuit Breaker, Bulkhead)?',
            },
          },
          answer:
            "Combinez timeouts, délais globaux, retries limités avec backoff/jitter, circuit breaker et isolation des ressources. Retry uniquement quand l'opération est idempotente ou possède un contrat de déduplication et que l'erreur est transitoire.",
          deepDive:
            "Évitez les retries à toutes les couches qui multiplient la charge. Mesurez les erreurs, les tentatives et l'effet d'un circuit ouvert sur l'utilisateur.",
          example:
            "Un GET de catalogue peut être relancé avec un budget court ; un paiement dont la réponse a expiré nécessite une clé d'idempotence et une réconciliation.",
        },
        {
          id: 'ms-11',
          question:
            'Comment gérer une transaction métier qui traverse plusieurs microservices (Saga Pattern) ?',
          i18n: {
            en: {
              question:
                'How do you manage a business transaction spanning multiple microservices (Saga Pattern)?',
            },
          },
          answer:
            "Une Saga orchestre des transactions locales entre services. Chaque étape a une action suivante ou une compensation métier. Les compensations peuvent échouer et ne garantissent pas le retour exact à l'état initial. Choregraphie ou orchestration dépendent du workflow.",
          deepDive:
            "Persistez l'état du processus, les IDs et compensations idempotentes. Gérez la récupération, le timeout, les états intermédiaires et une intervention manuelle si nécessaire.",
          example:
            'Réserver le stock, autoriser le paiement puis confirmer la commande ; si le paiement échoue, libérer la réservation.',
        },
      ],
    },
    {
      id: 'sd-cases',
      title: 'Cas Pratiques de Conception',
      i18n: {
        en: {
          title: 'System Design Case Studies',
        },
      },
      questions: [
        {
          id: 'sd-8',
          question: "Comment concevriez-vous un raccourcisseur d'URL à grande échelle ?",
          i18n: {
            en: {
              question: 'How would you design a large-scale URL shortener?',
            },
          },
          answer:
            'Définissez création, redirection, expiration, débit et abus. Générez un identifiant unique sous une contrainte de capacité, encodez-le en Base62, stockez la correspondance avec un index unique. Un cache peut accélérer les liens populaires ; choisissez la redirection et les règles de cache selon le besoin.',
          deepDive:
            "Une redirection temporaire peut être cachée selon les headers. Calculez la capacité à partir du trafic cible, gérez l'expiration, abuse/reporting, analytics asynchrones et disponibilité du stockage.",
          example:
            "Avec 7 caractères Base62, 62^7 vaut environ 3 522 milliards de combinaisons ; ce n'est pas une garantie de non-collision pour des IDs aléatoires.",
        },
        {
          id: 'sd-9',
          question: 'Comment concevriez-vous un système de messagerie temps réel (chat) ?',
          i18n: {
            en: {
              question: 'How would you design a real-time chat system?',
            },
          },
          answer:
            "Un message doit être validé et persisté durablement avant confirmation d'envoi. Attribuez une séquence serveur monotone par conversation et une clé client de déduplication scoped. Publiez un signal temps réel après commit, via outbox si nécessaire. Redis Pub/Sub est at-most-once ; le client doit rattraper les messages manqués depuis un curseur.",
          deepDive:
            "À la reconnexion, récupérer les messages après la dernière séquence connue, dédupliquer et appliquer les permissions. Un ULID/Snowflake seul ne garantit pas l'ordre causal/transactionnel par conversation.",
          example:
            'Un mobile perd la réponse puis renvoie le même clientMessageId : le serveur retourne le message déjà confirmé, sans créer de doublon.',
        },
        {
          id: 'sd-10',
          question:
            "Comment concevriez-vous un fil d'actualité (News Feed) combinant utilisateurs normaux et comptes à millions d'abonnés ?",
          i18n: {
            en: {
              question:
                'How would you design a News Feed handling both regular users and celebrity accounts?',
            },
          },
          answer:
            'Fan-out on write prépare les timelines au moment de publier ; fan-out on read fusionne au moment de lire. Un modèle hybride peut éviter les écritures massives pour comptes très suivis, mais le seuil doit être mesuré. Les résultats restent paginés, classés et soumis aux règles de visibilité.',
          deepDive:
            "Une timeline de IDs en cache n'autorise pas automatiquement la lecture : vérifiez blocage, visibilité, suppression et changements de classement. Mesurez coûts lecture/écriture et fraîcheur.",
          example:
            "Une publication d'un compte très suivi est fusionnée à la lecture ; les publications ordinaires peuvent être pré-calculées.",
        },
        {
          id: 'sd-v3-reservation',
          question:
            "Comment concevoir une réservation qui empêche deux clients d'acheter la même dernière place ?",
          i18n: {
            en: {
              question: 'How do you design a reservation system that prevents double booking?',
            },
          },
          answer:
            "Placez l'invariant sur le stockage : transaction et contrainte unique ou mise à jour conditionnelle du stock. Utilisez une réservation expirante, un état explicite et un identifiant de tentative. Le paiement peut être séparé et réconcilié avec une compensation appropriée.",
          example:
            'Deux clients demandent la même place ; une seule transition de disponible vers réservée réussit.',
          deepDive:
            'Testez deux transactions concurrentes, expiration contre confirmation et réponse de paiement perdue. Ne vous fiez pas uniquement à un verrou dans un processus.',
        },
        {
          id: 'sd-v4-file-upload',
          question:
            'Comment concevoir un service d’envoi de 10 000 pièces jointes de 5 Mo par jour ?',
          i18n: {
            en: {
              question:
                'How would you design an upload service handling 10,000 attachments of 5 MB per day?',
            },
          },
          answer:
            'Clarifiez taille maximale, type, délai de rétention, droits et volume. Le client obtient une autorisation d’upload limitée dans le temps, envoie au stockage objet, puis confirme. L’API vérifie taille, objet, propriétaire et statut de scan avant de publier une référence.',
          example:
            'Client → API (autorisation) → stockage objet (upload), puis stockage → traitement asynchrone (scan), → API (disponible). À 10 000 fichiers/jour de 5 Mo, estimez environ 50 Go/jour avant rétention et réplication.',
          deepDive:
            'Traitez upload partiel, doublon de confirmation et fichiers non référencés. Un lien signé est une capacité temporaire, pas une permission durable ; appliquez les droits lors du téléchargement.',
        },
        {
          id: 'sd-v4-notification',
          question:
            'Comment concevoir des notifications temps réel avec rattrapage pour 100 000 utilisateurs dont 5 % simultanés ?',
          i18n: {
            en: {
              question:
                'How would you design real-time notifications with catch-up for 100,000 users, 5% concurrent?',
            },
          },
          answer:
            'Définissez délai cible, rétention, ordre par destinataire et confidentialité. Enregistrez notification et événement durable avant de diffuser. Le flux SSE/WebSocket transporte un identifiant ou curseur ; après déconnexion, le client lit les données manquantes et déduplique.',
          example:
            'API → transaction DB (notification + outbox) → diffuseur → connexion. 100 000 utilisateurs dont 5 % simultanés donnent 5 000 connexions ; mesurez mémoire et fan-out.',
          deepDive:
            'Prévoyez reconnexion avec backoff, révocation d’autorisation, saturation et notifications expirées. Le signal temps réel ne garantit pas la livraison durable ; la lecture authentifiée la réconcilie.',
        },
      ],
    },
  ],
};
