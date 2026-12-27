import type { InterviewCategory } from '@core/models/interview.models';

export const systemDesignCategory: InterviewCategory = {
  id: 'system-design',
  title: 'System Design & Microservices',
  color: 'background: var(--mat-sys-primary); color: var(--mat-sys-on-primary)',
  description: 'Scalabilité, cache, résilience, messaging, cohérence et cas pratiques',
  i18n: {
    en: {
      title: 'System Design & Microservices',
      description: 'Scalability, caching, resilience, messaging, consistency, and design case studies',
    },
  },
  sections: [
    {
      id: 'sd-foundations',
      title: 'Scalabilité, Cache & Trafic',
      i18n: { en: { title: 'Scalability, Caching & Traffic' } },
      questions: [
        {
          id: 'sd-1',
          question: 'Comment choisir entre scaling vertical, scaling horizontal et sharding de base de données ?',
          i18n: { en: { question: 'How do you choose between vertical scaling, horizontal scaling, and database sharding?' } },
          answer:
            '- **Scaling vertical** (CPU/RAM plus gros) : le plus simple, zéro changement de code, mais plafonné matériellement et sans haute disponibilité seul.\n- **Scaling horizontal** (ajouter des instances **stateless** derrière un load balancer) : idéal pour la couche applicative ; les sessions et fichiers doivent être externalisés (Redis, S3).\n- **Côté base de données** : avant d\'envisager le **sharding** (partitionnement horizontal sur plusieurs serveurs), épuisez d\'abord les étapes moins coûteuses : indexation, mise en cache, **read replicas** (pour absorber les lectures) et partitionnement logique.\n\nLe sharding rend complexes les jointures inter-shards, les transactions distribuées et le rééquilibrage des clés chaudes (*hotspots*).',
          deepDive: `# Choisir une clé de sharding

Une bonne clé de sharding répartit uniformément les écritures et aligne la majorité des requêtes sur un seul shard (ex. \`tenant_id\` dans un SaaS B2B). Évitez une clé séquentielle temporelle qui concentre 100 % des écritures récentes sur le dernier shard.`,
        },
        {
          id: 'sd-2',
          question: 'Comment fonctionne un Load Balancer (L4 vs L7) et comment gérer la disponibilité ?',
          i18n: { en: { question: 'How does a Load Balancer (L4 vs L7) work and how do you ensure high availability?' } },
          answer:
            'Un load balancer répartit le trafic entrant entre plusieurs instances saines (vérifiées par *health checks*) et retire automatiquement celles qui tombent en panne.\n\n- **Layer 4 (TCP/UDP)** : route selon IP et port sans inspecter le contenu HTTP ; très rapide, faible latence.\n- **Layer 7 (HTTP/HTTPS)** : inspecte URL, headers et cookies pour router par chemin (`/api/orders` vs `/api/search`), terminer TLS, compresser et appliquer du rate limiting.\n\nLes algorithmes courants sont **Round Robin**, **Least Connections** (meilleur si les requêtes ont des durées hétérogènes) et **Consistent Hashing** (utile pour le routage de cache).',
          deepDive: `# Éviter les sessions collantes (Sticky Sessions)

Les sticky sessions brisent l'équilibrage si un nœud tombe ou lors d'un autoscaling. Stockez l'état de session dans Redis ou utilisez des tokens signés afin que n'importe quelle instance puisse traiter n'importe quelle requête.`,
        },
        {
          id: 'sd-3',
          question: 'Quelles stratégies de cache distribué utilisez-vous et comment prévenir le cache stampede ?',
          i18n: { en: { question: 'Which distributed caching strategies do you use and how do you prevent a cache stampede?' } },
          answer:
            'Le motif le plus répandu est **Cache-Aside** : l\'application lit Redis ; en cas de *cache miss*, elle lit la base, écrit dans Redis avec un **TTL**, puis répond. À l\'écriture en base, on **invalide** la clé (plutôt que de tenter une mise à jour concurrente sujette aux race conditions).\n\nPour éviter le **cache stampede** (des centaines de requêtes frappent la base en même temps à l\'expiration d\'une clé très chaude) : ajoutez un **jitter** aléatoire au TTL, utilisez un verrou distribué ou *request coalescing* pour qu\'une seule requête recalcule la valeur, ou rafraîchissez de manière proactive avant expiration.',
          deepDive: `# Comparatif des stratégies de cache

| Stratégie | Lecture | Écriture | Risque principal |
|---|---|---|---|
| **Cache-Aside** | App gère le miss | Écrit BDD + invalide | Premier appel froid, brève fenêtre stale |
| **Write-Through** | Toujours chaud | Écrit cache + BDD sync | Latence d'écriture plus élevée |
| **Write-Behind** | Très rapide | Écrit cache, BDD async | Perte de données si le cache crashe |

## Cache Penetration

Un attaquant qui interroge des IDs inexistants contourne systématiquement le cache. Mettez en cache les réponses vides avec un TTL court (30–60 s) ou filtrez en amont avec un **Bloom Filter**.`,
        },
        {
          id: 'sd-12',
          question: 'Comment concevoir un système de Rate Limiting distribué ?',
          i18n: { en: { question: 'How do you design a distributed Rate Limiter?' } },
          answer:
            'Un rate limiter protège vos APIs contre les abus, les pics accidentels et les attaques DoS en renvoyant `429 Too Many Requests` (avec `Retry-After`) lorsqu\'un quota par utilisateur, clé API ou IP est dépassé.\n\nEn environnement distribué, l\'état des compteurs est centralisé dans **Redis** (via un **script Lua atomique** pour éviter les race conditions entre lecture et incrémentation). Les algorithmes les plus adaptés sont **Token Bucket** (autorise de courts pics maîtrisés tout en respectant un débit moyen) et **Sliding Window Counter** (évite le pic double à la frontière d\'une fenêtre fixe).',
          code: `-- Exemple conceptuel Redis (Fixed Window atomique via Lua)
local current = redis.call("INCR", KEYS[1])
if current == 1 then redis.call("EXPIRE", KEYS[1], ARGV[1]) end
return current <= tonumber(ARGV[2])`,
          language: 'lua',
          deepDive: `# Choix Fail-Open vs Fail-Closed

Si Redis tombe temporairement :
- **Fail-open** : on laisse passer les requêtes pour ne pas provoquer une panne totale (adapté aux endpoints métier standards).
- **Fail-closed** : on bloque par sécurité (adapté aux endpoints critiques comme l'authentification ou un appel LLM facturé à l'usage).`,
        },
      ],
    },
    {
      id: 'sd-distributed-resilience',
      title: 'Systèmes Distribués, Messaging & Résilience',
      i18n: { en: { title: 'Distributed Systems, Messaging & Resilience' } },
      questions: [
        {
          id: 'sd-6',
          question: 'Comment le théorème CAP et la cohérence éventuelle guident-ils vos choix d\'architecture ?',
          i18n: { en: { question: 'How do the CAP theorem and eventual consistency guide architecture decisions?' } },
          answer:
            'Dans un système distribué, les coupures réseau (**Partition Tolerance, P**) sont inévitables. Le choix réel lors d\'une partition est donc entre :\n\n- **CP (Consistency)** : refuser ou bloquer les écritures plutôt que de servir une donnée périmée (paiements, gestion de stock critique).\n- **AP (Availability)** : continuer à répondre avec une donnée potentiellement légèrement en retard, qui convergera ensuite (**cohérence éventuelle** : compteurs de likes, catalogues, fils d\'actualité).\n\nEn pratique (modèle **PACELC**), même sans panne réseau, la réplication synchrone impose un arbitrage direct entre **latence** et **cohérence forte**.',
          deepDive: `# Gérer la cohérence éventuelle côté UX

Lorsque l'écriture est asynchrone, masquez le délai de propagation grâce à la garantie **Read-Your-Own-Writes** (router l'auteur vers le nœud primaire pendant quelques secondes ou mettre à jour l'interface de manière optimiste).`,
        },
        {
          id: 'sd-5',
          question: 'Quand utiliser une file de messages (RabbitMQ / Kafka) et comment garantir une livraison fiable ?',
          i18n: { en: { question: 'When should you use a message broker (RabbitMQ/Kafka) and how do you guarantee reliable delivery?' } },
          answer:
            'Les files de messages servent à **découpler** les services, **absorber les pics** de charge (lissage) et sortir les tâches lentes (emails, génération PDF, webhooks) du chemin HTTP synchrone.\n\n- **RabbitMQ / SQS** : files de tâches avec routage flexible ; le message est supprimé une fois acquitté.\n- **Apache Kafka** : journal distribué immuable partitionné ; permet le replay historique et plusieurs groupes de consommateurs indépendants à très haut débit.\n\nEn pratique distribuée, la livraison est **at-least-once** : concevez donc vos consommateurs **idempotents** (clé d\'idempotence dédupliquée en base) et utilisez le **Transactional Outbox Pattern** pour éviter de committer en base sans publier l\'événement (ou inversement).',
          deepDive: `# Transactional Outbox Pattern et Dead Letter Queue

## Transactional Outbox

Au lieu d'écrire dans PostgreSQL puis d'appeler Kafka (qui peut échouer après le commit SQL), écrivez la commande **et** l'événement dans une table \`outbox\` au sein de la **même transaction SQL**. Un relay (ou Debezium CDC) publie ensuite les lignes vers Kafka de façon fiable.

## Dead Letter Queue (DLQ)

Un message mal formé ne doit pas bloquer la partition indéfiniment : après N tentatives avec *exponential backoff*, déplacez-le en DLQ avec alerte pour inspection manuelle.`,
        },
        {
          id: 'ms-7',
          question: 'Comment rendre les appels entre services résilients (Timeouts, Retries, Circuit Breaker, Bulkhead) ?',
          i18n: { en: { question: 'How do you make inter-service calls resilient (Timeouts, Retries, Circuit Breaker, Bulkhead)?' } },
          answer:
            'Sans garde-fous, une dépendance lente sature tous les threads appelants et provoque une **panne en cascade** :\n\n1. **Timeouts stricts** (connexion + lecture) sur chaque appel réseau : ne laissez jamais un appel bloquer indéfiniment.\n2. **Retries limités avec exponential backoff + jitter** uniquement sur les opérations **idempotentes** et erreurs transitoires (`503`, timeout), jamais sur un `400`.\n3. **Circuit Breaker** (Closed → Open → Half-Open) : coupe immédiatement les appels vers un service défaillant pour lui laisser le temps de récupérer et renvoyer un fallback rapide.\n4. **Bulkhead** : isole les pools de ressources par dépendance pour qu\'un prestataire lent n\'affame pas le reste du service.',
          deepDive: `# Pourquoi le *jitter* est indispensable sur les retries

Si un service tombe 5 secondes et que 10 000 clients réessaient exactement après 1 s, 2 s et 4 s, ils génèrent une vague synchronisée (*thundering herd*) qui empêche le service de redémarrer. Ajouter un délai aléatoire (jitter) étale la reprise.`,
        },
        {
          id: 'ms-11',
          question: 'Comment gérer une transaction métier qui traverse plusieurs microservices (Saga Pattern) ?',
          i18n: { en: { question: 'How do you manage a business transaction spanning multiple microservices (Saga Pattern)?' } },
          answer:
            'Dans une architecture où chaque service possède sa propre base (*Database per service*), le Two-Phase Commit (2PC) bloque les ressources et passe mal à l\'échelle. Le **Saga Pattern** découpe la transaction globale en une suite de transactions locales ; en cas d\'échec à l\'étape `k`, des **actions de compensation** annulent les étapes `1..k-1` (ex. remboursement ou libération du stock).\n\nDeux styles : **Chorégraphie** (chaque service réagit aux événements publiés — simple pour 2 à 3 services) et **Orchestration** (un orchestrateur ou moteur de workflow type Temporal pilote les étapes et compensations — indispensable dès que le workflow se complexifie).',
          deepDive: `# Compensations et isolation

Une Saga ne fournit pas d'isolation ACID complète : un utilisateur peut voir une commande en état intermédiaire \`PENDING\` avant confirmation ou annulation. Modélisez explicitement ces états transitoires dans le domaine métier et rendez chaque action de compensation idempotente.`,
        },
      ],
    },
    {
      id: 'sd-cases',
      title: 'Cas Pratiques de Conception',
      i18n: { en: { title: 'System Design Case Studies' } },
      questions: [
        {
          id: 'sd-8',
          question: 'Comment concevriez-vous un raccourcisseur d\'URL à grande échelle ?',
          i18n: { en: { question: 'How would you design a large-scale URL shortener?' } },
          answer:
            'Charge fortement orientée **lecture** (ratio ~100:1 entre redirections et créations) :\n\n1. **Génération d\'ID** : un compteur distribué (Snowflake / plages d\'IDs pré-allouées) encodé en **Base62** (7 caractères = 3,5 trillions d\'URLs uniques sans collision ni allers-retours de vérification).\n2. **Stockage & Cache** : table `(short_code PK, long_url, expires_at)` partitionnée par `short_code` + cache **Redis** en frontal pour servir les liens populaires en < 5 ms.\n3. **Redirection HTTP** : **`302 Found`** si vous devez compter chaque clic (le navigateur repasse par vos serveurs), **`301 Moved Permanently`** si vous privilégiez le cache navigateur pour réduire la charge.\n4. **Analytics** : enregistrer les clics de façon **asynchrone** via Kafka pour ne jamais ralentir la redirection.',
          deepDive: `# Estimation de capacité (Back-of-the-envelope)

- 100M créations/mois ≈ 40 écritures/s → 4 000 lectures/s (pics ×3 ≈ 12 000 req/s).
- ~500 octets par URL × 100M × 60 mois (5 ans) ≈ 3 To : tient aisément sur quelques shards PostgreSQL ou DynamoDB avec un petit cluster Redis couvrant les 20 % d'URLs générant 80 % du trafic.`,
        },
        {
          id: 'sd-9',
          question: 'Comment concevriez-vous un système de messagerie temps réel (chat) ?',
          i18n: { en: { question: 'How would you design a real-time chat system?' } },
          answer:
            '1. **Transport** : connexions **WebSockets** bidirectionnelles maintenues par une flotte de *Chat Gateways* (stateful sur la connexion), couplées à une table de présence dans **Redis** indiquant quel gateway héberge quel utilisateur.\n2. **Routage** : quand A écrit à B, le gateway d\'A persiste le message puis publie sur Redis Pub/Sub ou Kafka vers le gateway de B (ou déclenche une notification push mobile si B est hors ligne).\n3. **Persistance & Ordre** : stockage optimisé en écriture et lecture par plage `(conversation_id, message_id)` avec un ID ordonné dans le temps (Snowflake / ULID) pour garantir un ordre cohérent et paginer l\'historique rapidement.',
          deepDive: `# Chats de groupe et accusés de réception

- **Petits groupes (< 200 membres)** : fan-out des messages vers les boîtes de réception / gateways des membres connectés.
- **Très grands canaux** : stockage dans un seul fil par canal et lecture à la demande (pull) pour éviter l'explosion du fan-out.
- **Livraison garantie** : le client génère un \`client_message_id\` UUID pour dédupliquer les renvois sur réseau mobile instable.`,
        },
        {
          id: 'sd-10',
          question: 'Comment concevriez-vous un fil d\'actualité (News Feed) combinant utilisateurs normaux et comptes à millions d\'abonnés ?',
          i18n: { en: { question: 'How would you design a News Feed handling both regular users and celebrity accounts?' } },
          answer:
            'Deux modèles s\'opposent :\n\n- **Fan-out on write (push)** : à chaque publication, un worker pousse l\'ID du post dans la timeline précalculée (Redis) de chaque abonné → lecture instantanée (`O(1)`), mais catastrophique si une célébrité a 20 millions d\'abonnés.\n- **Fan-out on read (pull)** : à la lecture, on récupère les posts récents des comptes suivis et on les fusionne → écriture instantanée, mais lecture coûteuse.\n\nLa solution industrielle est **hybride** : *fan-out on write* pour les comptes standards, et fusion à la lecture (*pull*) uniquement pour les comptes dépassant un seuil d\'abonnés (ex. > 50 000).',
          deepDive: `# Classement et médias

Stockez uniquement les **IDs de posts** dans la timeline Redis (pas le texte complet) et hydratez le contenu depuis un cache d'objets/CDN afin que les éditions ou suppressions de posts soient immédiatement visibles partout.`,
        },
      ],
    },
  ],
};