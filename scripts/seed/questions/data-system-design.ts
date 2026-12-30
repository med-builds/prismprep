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
      title: 'Exigences, capacité et trafic',
      i18n: {
        en: {
          title: 'Requirements, Capacity and Traffic',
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
            "## Poser les hypothèses avant de dessiner\n\nPour un service de commandes, demandez les opérations principales, les limites d'accès, objectifs de latence et disponibilité, politique de perte/restauration et durée de rétention. Supposez explicitement 100 000 opérations/jour de 2 Ko : environ 1,16 opération/s en moyenne et 200 Mo/jour de données brutes (hors index, réplication, logs). Un pic hypothétique à dix fois la moyenne donne environ 12/s ; ce n'est pas une mesure de trafic. Une rétention de 30 jours représente 6 Go bruts, avant surcoûts.\n\nDistinguez lectures/écritures, concurrence simultanée et débit. Une requête lente à 2 s augmente le nombre de demandes en cours même sans augmentation de débit. Estimez le goulot dominant à partir de la répartition des opérations, pas d'un nombre d'instances arbitraire.\n\nCommencez par une architecture minimale (client, API, stockage), explicitez ce qui doit rester cohérent, puis ajoutez cache, réplication ou travail asynchrone lorsqu'une exigence l'impose. Concluez par les métriques et tests de charge qui vérifieront vos hypothèses.\n\n[Référence](https://learn.microsoft.com/en-us/azure/architecture/framework/resiliency/reliability-patterns)",
        },
        {
          id: 'sd-v8-slo',
          question: "Comment définir un SLI, un SLO et un SLA, et exploiter un budget d'erreur ?",
          i18n: {
            en: {
              question: 'How do you define SLI, SLO, and SLA and use an error budget?',
            },
          },
          answer:
            "Le SLI mesure une propriété pertinente pour l'utilisateur ; le SLO fixe une cible sur une période ; le SLA est un engagement contractuel éventuel. Le budget d'erreur quantifie la part d'échecs tolérée par le SLO. Le p99 décrit la queue de distribution, pas le maximum.",
          example:
            'Hypothèse : 99,9 % de requêtes valides réussies sur 1 million permet 1 000 échecs sur la période.',
          deepDive:
            "## Distinguer objectif, mesure et engagement\n\nSupposons un SLO mensuel de 99,9 % des demandes valides de réservation qui retournent une réponse conforme. Pour un million de demandes, le budget d'erreur est de 1000 demandes ; il en reste 650 si 350 ont échoué. Précisez au préalable ce qui compte comme succès : un refus métier normal n'est pas nécessairement une panne, mais une réponse 200 indiquant à tort qu'une place a été réservée reste un échec. L'objectif n'est pas automatiquement une promesse juridique.\n\nLe SLI de latence pourrait être « 99 % des requêtes valides terminent en moins de 300 ms », valeur choisie ici pour illustrer. Ne moyennez pas les p99 de plusieurs instances : agrégez plutôt des histogrammes compatibles ou utilisez les mesures requête par requête. Une moyenne faible peut masquer des demandes très lentes.\n\n**Cas :** une nouvelle version consomme rapidement le budget d'erreur. Suspendez son élargissement, trouvez la régression et réévaluez la livraison. Ne choisissez ni 100 % de disponibilité ni un seuil arbitraire de CPU simplement parce que ces nombres sont faciles à mesurer.\n\n[Référence](https://sre.google/sre-book/service-level-objectives/)",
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
            "## Localiser le goulot avant de répartir les données\n\nLe scaling vertical augmente CPU/RAM/disque d'un nœud, souvent simple jusqu'à une limite de coût ou capacité. Horizontal ajoute des instances ; c'est particulièrement pratique pour un service sans état local durable derrière un répartiteur. Un réplica de lecture peut absorber une partie des lectures mais ne résout pas toutes les écritures ni la fraîcheur. Le sharding divise les données et distribue certaines écritures ; il complexifie transactions, jointures, migrations, rééquilibrage et exploitation.\n\nSi la CPU API est saturée avec une base saine, ajoutez des réplicas en vérifiant les dépendances (budget de connexions DB et quotas externes). Si une requête SQL est lente, regardez son plan/index avant d'augmenter le nombre de services. Si la clé de shard est `tenant_id`, un gros tenant peut devenir un hotspot ; répartir par hash peut améliorer la distribution mais compliquer les requêtes de plage.\n\nTestez charge de pointe, tenant très actif, panne, déplacement de shard et requêtes inter-shards. Une partition de table dans un même serveur n'est pas automatiquement un sharding distribué. Définissez un seuil mesuré pour introduire cette complexité.\n\n[Référence](https://learn.microsoft.com/en-gb/azure/architecture/patterns/sharding)",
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
            "## Le répartiteur décide où va le trafic, pas s'il est durable\n\nL4 répartit généralement des connexions selon les informations du transport ; L7 comprend le protocole applicatif (par exemple HTTP), peut router selon chemin/hôte et terminer TLS. Les algorithmes (round robin, connexions actives, pondération) ont des compromis différents selon les durées. Une connexion WebSocket persistante n'est pas rééquilibrée comme une courte requête HTTP à chaque message.\n\nUn health check signale si une cible doit recevoir du trafic. Il détermine l'état selon intervalles, délais et seuils ; retirer une cible n'est donc pas instantané. Le drainage permet aux connexions en cours de se terminer dans un délai prévu pour un déploiement. Fiez-vous à une readiness représentative de la possibilité de répondre, pas uniquement à un port ouvert. Les sessions locales peuvent exiger affinité ou état externalisé ; l'affinité seule réduit parfois les possibilités de répartition.\n\nTestez une cible lente, une cible arrêtée et un déploiement avec demandes longues. Observez disponibilité, répartition de charge et erreurs pendant le retrait. Une redondance sur un unique domaine de panne peut ne pas atteindre l'objectif de disponibilité.\n\n[Référence](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html)",
          example:
            'Router /api/orders et /api/search vers deux services en L7 ; utiliser least connections si les connexions ont des durées variables.',
        },
        {
          id: 'sd-v8-gateway',
          question:
            'Quelle différence entre Load Balancer, API Gateway et Backend for Frontend (BFF) ?',
          i18n: {
            en: {
              question:
                'What is the difference between a load balancer, an API gateway, and a backend for frontend (BFF)?',
            },
          },
          answer:
            "Le répartiteur distribue le trafic entre cibles. Une gateway applique des politiques transversales et route vers des API ; un BFF adapte l'agrégation et le contrat à un type de client. Un même produit peut remplir plusieurs rôles. Les autorisations métier restent vérifiées dans les composants qui possèdent les données.",
          example:
            "Un écran mobile reçoit résumé de compte et commandes via une agrégation ; le service commandes vérifie encore l'accès à chaque commande.",
          deepDive:
            "## Le rôle d'une couche vient du travail qu'elle enlève\n\nUn client mobile qui appelle plusieurs services pour construire un écran subit le coût du réseau et peut devoir recoder la coordination des erreurs. Une gateway route, applique des politiques communes comme des quotas ou une authentification initiale. Une agrégation dédiée ou un BFF renvoie la représentation dont le client a besoin. La gateway ne devrait pas devenir un service central qui décide de toutes les règles métier.\n\nSi profil et historique sont indépendants, lancez leurs lectures avec des délais bornés et assemblez une réponse. Précisez si une réponse partielle est acceptable : un solde bancaire ne peut pas être remplacé par zéro quand le fournisseur échoue, mais une liste de recommandations peut être omise. Chaque service applique ses propres règles d'accès aux ressources ; le fait qu'un appel provienne du réseau interne ne prouve pas son autorisation.\n\n**Relance :** si une seule API répond déjà efficacement aux besoins du web et du mobile, un BFF distinct ajoute du code et un point de panne sans bénéfice. Mesurez le nombre d'allers-retours, la latence et les contrats avant de le créer.\n\n[Référence](https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-aggregation)",
        },
        {
          id: 'sd-v8-cdn',
          question:
            "Quel est le rôle d'un CDN et comment éviter de mettre des données privées en cache partagé ?",
          i18n: {
            en: {
              question:
                'What is a CDN for, and how do you avoid caching private data in a shared cache?',
            },
          },
          answer:
            "Un CDN sert des copies près des utilisateurs, réduisant latence et trafic vers l'origine. Seules les réponses partageables doivent être mises dans un cache commun, avec clé et directives HTTP correctes. Les fichiers immuables versionnés se prêtent à des expirations longues.",
          example:
            'app.7f3a.js peut être conservé longtemps ; le contenu de /me doit rester privé et ne jamais être partagé entre utilisateurs.',
          deepDive:
            "## Distinguer le bord du réseau et la source\n\nLe CDN n'est pas la base de données : il répond à partir d'une copie si la clé, les conditions et les règles de fraîcheur le permettent. Un cache miss atteint l'origine ; une expiration massive ou une purge peut brusquement déplacer toute la charge sur elle. Versionnez les fichiers statiques, puis publiez le document HTML qui référence cette version. Cela réduit la nécessité de purger les caches d'anciens fichiers encore utilisés.\n\nSur un espace personnel, une réponse contenant le nom, les notifications ou la session de l'utilisateur ne doit pas être servie à un autre utilisateur. Configurez correctement les directives comme Cache-Control: private ou no-store selon le besoin ; une configuration CDN spécifique peut les outrepasser et doit être testée. Ne partagez pas les réponses en vous fiant simplement au chemin ou à un cookie invisible de la clé.\n\n**Relance :** simulez un client anonyme et deux comptes, contrôlez les réponses en cache et l'effet d'un déploiement. Le taux de hit compte, mais un hit sur une donnée privée est une défaillance grave, pas un succès de performance.\n\n[Référence](https://learn.microsoft.com/en-us/azure/architecture/best-practices/cdn)",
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
            "## Un cache est une copie dérivée, avec une politique\n\nAvec cache-aside, l'application lit la valeur ; sur miss elle charge la source et remplit le cache. Une mutation durable invalide ou met à jour la copie après commit. Une course existe : un lecteur charge v1, un écrivain confirme v2 et invalide, puis le lecteur remet v1. Un TTL limite certaines durées de divergence, mais une version ou comparaison cohérente au remplissage peut être nécessaire si l'invariant est important.\n\nLe stampede apparaît si beaucoup de demandes ratent la même clé au même moment. Un regroupement de recharges (single-flight) ou une lease correctement bornée réduit les duplications ; du jitter sur les expirations aide surtout à étaler l'invalidation de clés distinctes. Si la source est déjà indisponible, choisissez si une valeur obsolète est autorisée par le domaine et rendez cette décision explicite. Une réservation/permission sensible doit être vérifiée par sa source d'autorité.\n\nMesurez taux de hit, latence, charge DB, mémoire et évictions. Testez cache vide, expiration d'une clé chaude, panne et invalidation concurrente. N'utilisez pas une couche distribuée si une requête indexée satisfait déjà le besoin.\n\n[Référence](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside/)",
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
          code: '-- Clé propre au client et à l\'action, fenêtre ouverte au premier appel.\n-- ARGV[1] = durée en secondes ; ARGV[2] = quota, entiers positifs contrôlés.\nlocal current = redis.call("INCR", KEYS[1])\nif current == 1 then redis.call("EXPIRE", KEYS[1], ARGV[1]) end\nif current <= tonumber(ARGV[2]) then return 1 end\nreturn 0 -- refus, indépendamment de la version RESP',
          language: 'lua',
          deepDive:
            "## Modéliser le quota et la fenêtre avant l'algorithme\n\nUn quota calendaire fixe de 10 par minute peut accepter 10 à 12:00:59 puis 10 à 12:01:00, soit 20 presque simultanément. Un compteur Redis déclenchant EXPIRE à la première demande forme plutôt une fenêtre ancrée à cette demande ; ne confondez pas ces deux comportements. Un token bucket a une capacité de burst et des tokens rechargés à un débit moyen ; un contrôle de fenêtre glissante mesure ou estime les demandes récentes.\n\nLa décision par clé (principal vérifié + opération, éventuellement tenant) doit être atomique : une commande composée non atomique entre incrément et expiration peut laisser un mauvais état. Un script Redis peut réunir les opérations ; choisissez réponse explicite (accepté/refusé), TTL, unités de temps et limite de clés. Si le limiteur est indisponible, fail-open peut convenir à une lecture peu risquée, fail-closed à une action sensible ; documentez le compromis.\n\nTestez concurrence, limites de fenêtre, expiration, clé inconnue et panne. N'utilisez pas uniquement l'adresse IP pour toutes les décisions : des utilisateurs légitimes peuvent partager un accès. Un 429 et un délai de reprise approprié rendent la limitation compréhensible.\n\n[Référence](https://redis.io/docs/latest/develop/use-cases/rate-limiter/)",
          example:
            'Pour une fenêtre de 60 s démarrant à 12:00:15, une rafale à 12:01:14 suivie d’une autre après 12:01:15 peut passer. Ce n’est pas une fenêtre calendaire alignée sur 12:01:00.',
        },
      ],
    },
    {
      id: 'sd-distributed-resilience',
      title: 'Cohérence et résilience distribuées',
      i18n: {
        en: {
          title: 'Distributed Consistency and Resilience',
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
            'Sous partition réseau, CAP montre l’impossibilité de garantir à la fois linéarizabilité (les opérations semblent instantanées selon un ordre global respectant le temps réel) et disponibilité (chaque requête vers un nœud non défaillant reçoit une réponse satisfaisant le contrat). La convergence éventuelle convient aux opérations qui tolèrent le retard. PACELC ajoute le compromis latence/cohérence hors partition.',
          deepDive:
            "## Le compromis se manifeste lors d'une partition\n\nLe théorème CAP, dans le modèle formel, oppose une garantie de cohérence atomique/linéarizabilité et une disponibilité de chaque demande reçue par un nœud non défaillant pendant une partition réseau. Une partition ne se choisit pas comme une fonctionnalité ; elle est une condition de panne possible. La cohérence CAP n'est pas la lettre C d'ACID (respect des invariants métier). Le terme disponibilité du théorème ne correspond pas simplement à un pourcentage d'uptime.\n\nSi deux côtés séparés doivent réserver la même dernière place, accepter chaque écriture indépendamment peut violer l'unicité. Refuser un côté jusqu'à restauration préserve l'autorité au prix d'indisponibilité pour certaines demandes. Pour une statistique approximative, accepter des lectures/écritures divergentes puis converger peut être approprié. Expliquez la résolution des conflits et les garanties observées par le client (read-your-writes, lectures périmées, etc.).\n\nPACELC rappelle aussi un compromis latence/cohérence en fonctionnement normal. Ne qualifiez pas entièrement un produit de CP ou AP sans préciser opération et configuration. Testez une partition et observez ce que l'utilisateur peut réellement faire pendant et après.\n\n[Référence](https://groups.csail.mit.edu/tds/papers/Gilbert/Brewer2.pdf)",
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
            "## Définir les objectifs de panne avant la réplication\n\nUn primaire PostgreSQL produit du WAL ; un standby reçoit et rejoue ces changements. En asynchrone, le commit primaire peut réussir avant que le secondaire ait reçu/rejoué le WAL, donc un failover peut perdre les dernières écritures. En synchrone, le primaire attend des confirmations selon les paramètres et le mode de commit ; réception, écriture durable et replay ne sont pas forcément le même point. Le prix peut être une latence accrue ou un blocage si les standbys requis sont indisponibles.\n\nRPO exprime la perte de données acceptable et RTO le délai de reprise. Surveillez retard de réplication, état des standbys et chemin de connexion. Lors d'un failover, élisez/promouvez un primaire autorisé et empêchez l'ancien d'accepter des écritures concurrentes (fencing) ; sinon deux historiques peuvent diverger. La bascule du client doit retirer les anciennes connexions et vérifier la disponibilité réelle.\n\nUne corruption/suppression peut se répliquer : la réplication ne remplace pas une sauvegarde indépendante et testée. Exercez restauration et failover en environnement contrôlé, avec vérification des écritures confirmées, du RPO/RTO et du retour à un état unique.\n\n[Référence](https://www.postgresql.org/docs/current/warm-standby.html)",
        },
        {
          id: 'sd-v8-consensus',
          question:
            'Pourquoi un système distribué utilise-t-il parfois un consensus et un quorum majoritaire ?',
          i18n: {
            en: {
              question: 'Why do distributed systems sometimes use consensus and a majority quorum?',
            },
          },
          answer:
            "Le consensus permet à des réplicas d'adopter une séquence de décisions commune malgré certaines pannes. Dans Raft, un leader réplique le journal et les règles de commit s'appuient sur une majorité. Un cluster de cinq nœuds peut progresser avec trois disponibles dans les conditions du protocole.",
          example:
            "Une partition divisant cinq nœuds en groupes 3 et 2 permet au groupe majoritaire d'élire un leader ; le groupe minoritaire ne peut confirmer seul de nouvelles décisions.",
          deepDive:
            "## L'intersection des majorités évite deux décisions indépendantes\n\nUne majorité de cinq contient au moins trois nœuds : deux ensembles de trois ont toujours au moins un élément commun. Cette propriété aide les protocoles de consensus à coordonner un journal commun, mais elle n'est pas suffisante seule. Raft utilise termes, règles d'élection, correspondance de journal et conditions de commit. Un leader ancien isolé ne doit pas continuer à annoncer de nouvelles écritures acceptées.\n\nUn cluster de cinq peut tolérer deux pertes de nœuds pour faire progresser les décisions si les trois restants communiquent et respectent le protocole. Une partition réseau, la latence et les pannes de stockage affectent la disponibilité ; les protocoles de tolérance aux pannes byzantines répondent à un modèle différent des pannes ordinaires. Les lectures linéarisables demandent elles aussi une coordination adaptée.\n\n**Relance :** ne développez pas votre propre protocole pour élire un worker. Réutilisez un système éprouvé correspondant au besoin ; vérifiez la gestion des sessions expirées et des anciens leaders, et simulez une coupure avec rétablissement.\n\n[Référence](https://raft.github.io/)",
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
            'Timeout et budget global bornent l’attente ; retry limité ne rejoue que les erreurs transitoires d’opérations sûres ou dédupliquées, avec backoff et jitter. Circuit breaker interrompt les appels vers une dépendance défaillante avant des essais contrôlés ; bulkhead isole les ressources (pool, sémaphore) pour éviter la propagation d’une saturation.',
          deepDive:
            "## Un budget de temps, un seul niveau de retry\n\nPour un endpoint avec budget de 800 ms, un appel aval ne doit pas consommer une seconde à chaque essai. Définissez timeouts de connexion/lecture et délai global. Un retry borné avec backoff et jitter peut aider pour un échec transitoire et une opération idempotente ; une erreur de validation ou permission ne doit pas être rejouée. Un retry de paiement après timeout exige un contrat de déduplication et réconciliation du résultat.\n\nUn circuit breaker observe une série d'échecs et refuse temporairement certaines demandes pour éviter d'amplifier une panne. Des probes limitées permettent une récupération contrôlée ; les choix de seuil et fenêtres dépendent des objectifs. Bulkhead isole les ressources (pool/quota distinct) afin qu'un fournisseur lent n'épuise pas tout le service. Plusieurs couches qui retry chacune trois fois peuvent multiplier fortement le trafic.\n\nTestez fournisseur lent, erreur transitoire, panne complète et récupération ; observez latence globale, tentatives et capacité des autres fonctionnalités. Un fallback doit annoncer l'état réellement disponible ; ne retournez pas un faux succès pour masquer un circuit ouvert.\n\n[Référence](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/retry-backoff.html)",
          example:
            "Un GET de catalogue peut être relancé avec un budget court ; un paiement dont la réponse a expiré nécessite une clé d'idempotence et une réconciliation.",
        },
        {
          id: 'sd-v8-overload',
          question:
            'Comment traiter un service saturé avec backpressure, files bornées et délestage ?',
          i18n: {
            en: {
              question:
                'How do you handle an overloaded service using backpressure, bounded queues, and load shedding?',
            },
          },
          answer:
            "Quand la capacité est inférieure aux arrivées, une file non bornée convertit l'excès en retard et consommation mémoire. Limitez les opérations en vol, signalez la saturation en amont et rejetez ou dégradez le travail non critique. La capacité et les priorités doivent être mesurées.",
          example:
            'Pour une arrivée constante de 120 tâches/s et un traitement de 100 tâches/s, le backlog augmente de 20 tâches/s, soit 1 200 en une minute.',
          deepDive:
            "## Faire la différence entre retard utile et surcharge\n\nAvec un worker traitant 100 tâches par seconde, accepter durablement 120 tâches par seconde crée 1200 tâches de retard après une minute. Un traitement asynchrone absorbe un pic court, mais ne crée pas de capacité. Si l'âge limite est de dix secondes, les tâches anciennes peuvent déjà ne plus être utiles au moment de l'exécution. Les rejets explicites ou une priorité distincte des travaux interactifs protègent le service.\n\nLa backpressure permet à un producteur de ralentir selon la capacité du consommateur, lorsque le protocole le permet. Sinon, une limite de concurrence ou une file bornée évite de promettre plus que ce que le système peut faire. Les retries automatiques sans contrôle aggravent la surcharge ; renvoyez une indication de réessai adaptée, avec délais et nombre limité d'essais.\n\n**Diagnostic :** mesurez l'âge de la plus vieille tâche, le débit accepté/terminé, les refus et la saturation de la ressource critique. Testez un pic puis le retour au trafic normal ; vérifiez que la file se vide réellement, y compris si les clients réessaient.\n\n[Référence](https://aws.amazon.com/fr/builders-library/avoiding-insurmountable-queue-backlogs/)",
        },
        {
          id: 'sd-v8-recovery',
          question:
            'Comment distinguer haute disponibilité et reprise après sinistre avec RTO et RPO ?',
          i18n: {
            en: {
              question:
                'How do you distinguish high availability from disaster recovery using RTO and RPO?',
            },
          },
          answer:
            "La disponibilité vise à maintenir le service malgré des incidents. Le RTO fixe le temps maximal acceptable pour rétablir le service après sinistre ; le RPO fixe l'ancienneté maximale acceptable du point de données récupéré. Choisissez des sauvegardes ou réplication en fonction de ces objectifs, puis testez leur restauration.",
          example:
            'Hypothèse : RTO 1 heure, RPO 5 minutes. Après incident à 10 h, une reprise à 10 h 45 depuis 9 h 58 satisfait ces deux cibles.',
          deepDive:
            "## Fixer deux objectifs indépendants\n\nUn service en plusieurs zones de disponibilité résiste à certaines pannes locales, mais une suppression logique peut être répliquée sur tous les nœuds. Un historique de sauvegardes isolé permet de retrouver un état antérieur. RTO et RPO mesurent deux aspects différents : une copie presque à jour peut prendre des heures à remettre en service si la configuration réseau manque ; un système redémarré vite depuis une vieille sauvegarde peut perdre trop de données.\n\nExemple annoncé comme hypothèse : la panne intervient à 10 h ; dernier point restaurable 9 h 58, service prêt à 10 h 45. L'ancienneté des données est de deux minutes et la durée de récupération de 45 minutes. Les objectifs de cinq minutes et d'une heure sont atteints pour cet exercice, pas démontrés universellement. Une sauvegarde à fréquence fixe ne garantit pas que chaque restauration respecte le RPO.\n\n**Cas :** effectuez une restauration dans un environnement isolé, contrôlez données, identité, secrets, droits et dépendances, puis rejouez une opération métier. Mesurez le temps total jusqu'au service utilisable. Documentez test, date, résultat et écarts ; répétez après une modification importante.\n\n[Référence](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel13-bp01.html)",
        },
      ],
    },
    {
      id: 'sd-messaging',
      title: 'Messagerie et transactions distribuées',
      i18n: {
        en: {
          title: 'Messaging and Distributed Transactions',
        },
      },
      questions: [
        {
          id: 'sd-5',
          question:
            'Quand choisir une file RabbitMQ ou un journal Kafka, et que garantissent les acquittements ?',
          i18n: {
            en: {
              question:
                'When should you choose a RabbitMQ queue or a Kafka log, and what do acknowledgments guarantee?',
            },
          },
          answer:
            'Une file RabbitMQ distribue des travaux, retirés après acquittement selon sa configuration ; Kafka conserve des enregistrements par partition selon une politique de rétention, indépendamment des offsets consommés. La confirmation de publication ne prouve pas le succès du traitement métier. Acquittez ou validez l’offset après l’effet durable et prévoyez les répétitions.',
          example:
            'Des jobs d’envoi d’e-mails sont consommés par des workers ; un journal d’événements de commande permet à plusieurs groupes de construire des projections indépendantes.',
          deepDive:
            "## Choisir le contrat de consommation\n\nUne file RabbitMQ classique répartit les tâches entre des consommateurs. Un acquittement manuel signale au broker que le traitement a abouti ; une déconnexion avant acquittement peut provoquer une nouvelle livraison. L'acquittement du consommateur et la confirmation de publication sont indépendants : la seconde confirme la prise en compte par le broker selon sa configuration, pas l'envoi réussi de l'e-mail. Durabilité, type de file, routage et rétention sont des paramètres à vérifier. Dans Kafka, le journal est conservé selon une politique de rétention et les groupes suivent leurs propres offsets ; la relecture est possible tant que les enregistrements existent.\n\nUn message malformé ne doit pas tourner dans une boucle infinie de remise en file. Après une stratégie de réessai bornée et adaptée au type d'erreur, isolez le message si le contrat le permet (dead-letter queue), en conservant assez de contexte pour diagnostiquer et réparer. Limitez le prefetch RabbitMQ ou le nombre de traitements concurrents pour maîtriser la mémoire et la charge aval.\n\n**Relance :** vérifiez la distinction entre le message accepté, l'effet métier confirmé et l'acquittement. Le broker n'établit pas une transaction commune avec tous les systèmes externes. Traitez cette frontière à part avec outbox et idempotence lorsque nécessaire.\n\n[Référence](https://www.rabbitmq.com/docs/confirms)",
        },
        {
          id: 'sd-v8-partitions',
          question:
            "Comment répartir les messages Kafka par partition tout en respectant l'ordre métier ?",
          i18n: {
            en: {
              question:
                'How do you partition Kafka messages while preserving business-level ordering?',
            },
          },
          answer:
            "Kafka ordonne les enregistrements dans chaque partition, pas globalement entre partitions. Une clé stable peut diriger les événements d'une même entité vers une partition. Dans le modèle classique des groupes de consommateurs, une partition est affectée à un seul membre du groupe à un instant donné ; les membres supplémentaires peuvent rester inactifs.",
          example:
            "Les événements d'une commande utilisent orderId comme clé ; deux commandes sont traitées en parallèle si leurs partitions diffèrent.",
          deepDive:
            "## Choisir la granularité d'ordre\n\nLe journal d'une partition fournit une séquence d'offsets. Pour une commande, les événements Created puis Paid doivent être consommés dans un ordre métier cohérent : utilisez une clé et un partitionnement stables. Même dans une partition, un traitement applicatif parallèle peut terminer les effets dans le désordre, et des producteurs indépendants peuvent publier des événements qui ne correspondent pas à l'ordre métier attendu. Une version par agrégat permet de détecter un trou ou un événement déjà traité.\n\nAvec six partitions d'un topic et un groupe classique de huit consommateurs, deux n'ont pas de partition affectée si le groupe ne lit que ce topic. Augmenter les partitions améliore potentiellement le parallélisme mais peut remapper les clés selon le partitionneur, ce qui demande une stratégie de migration si l'ordre est critique. Une clé très active peut saturer une seule partition.\n\n**Relance :** après rééquilibrage, un message lu mais non acquitté peut revenir. Conservez l'idempotence, gérez correctement les offsets et mesurez le lag et le temps d'attente par partition plutôt que seulement leur somme.\n\n[Référence](https://kafka.apache.org/44/design/design/)",
        },
        {
          id: 'sd-v8-outbox',
          question:
            'Comment publier un événement après un commit sans perdre le message ni appliquer deux fois son effet ?',
          i18n: {
            en: {
              question:
                'How do you publish an event after commit without losing it or applying its effect twice?',
            },
          },
          answer:
            "Un outbox écrit la modification et son événement dans la même transaction locale. Un relay publie puis marque l'envoi, ce qui peut produire des doublons après une panne. Le consommateur enregistre l'identifiant de l'événement dans la même transaction que son effet métier, ou utilise une opération naturellement idempotente.",
          example:
            'Si le relay tombe après publication mais avant marquage, le message revient ; une contrainte UNIQUE(event_id) évite de créditer le même compte deux fois.',
          deepDive:
            "## Démontrer les cas de panne, pas promettre exactly-once\n\nConsidérez une commande validée dans PostgreSQL puis une notification envoyée au broker. Si le commit réussit et que l'envoi échoue, un événement est perdu. En écrivant commande et outbox dans la même transaction, soit les deux sont durables, soit aucun ne l'est. Le relay ne lit que des lignes confirmées et marque leur publication après confirmation du broker. Une panne entre confirmation et marquage laisse un doute : republier est généralement préférable à perdre un événement.\n\nLe consommateur doit supporter cette répétition. Dans une transaction locale, il insère event_id dans une table de traitement avec clé unique et applique l'effet seulement si l'insertion est nouvelle. Il acquitte le broker une fois le commit confirmé. Une panne avant le commit permet de reprendre, une panne après commit mais avant acknowledgement déclenche un doublon sans répéter l'effet. Une API externe ne partage pas cette transaction : transmettez une clé d'idempotence si elle la supporte.\n\n**Relance :** testez chacune de ces interruptions. Surveillez l'âge du plus ancien outbox non envoyé, la reprise et les erreurs permanentes. Une file durable et un outbox ajoutent une obligation de rétention, d'exploitation et parfois d'ordre par agrégat.\n\n[Référence](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html)",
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
            'Une Saga coordonne des transactions locales entre services par orchestration ou chorégraphie. En cas d’échec, une compensation métier annule ou contrebalance les effets déjà réalisés lorsque possible ; elle n’est ni automatique ni forcément l’inverse exact. Persistez l’état, rendez les étapes/reprises idempotentes et traitez l’échec des compensations.',
          deepDive:
            "## La Saga coordonne des décisions métiers persistées\n\nUne commande réserve un stock, obtient une autorisation de paiement puis confirme. Ce sont plusieurs transactions locales. Si l'autorisation échoue, libérez la réservation ; si la confirmation échoue après paiement, la stratégie peut impliquer annulation/remboursement selon l'état réel. La compensation est une nouvelle action métier, pas le voyage dans le temps d'un rollback local. Elle peut elle-même échouer ou être impossible.\n\nL'orchestration rend le parcours explicite dans un coordinateur avec états et transitions ; la chorégraphie réagit à des événements entre services et peut rendre un workflow long plus difficile à suivre. Dans les deux cas, persistez IDs, état, tentatives, timeouts, compensations idempotentes et informations nécessaires à la reprise. Un outbox/inbox peut éviter des pertes autour des mutations locales.\n\nTestez chaque interruption entre étapes, double événement, événement tardif et compensation échouée. Le système doit rendre les états intermédiaires visibles (en cours, réconcilié, intervention nécessaire), sans annoncer une commande confirmée trop tôt. Pour des opérations partageant déjà une base et une frontière métier, une transaction simple est souvent préférable.\n\n[Référence](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/saga-patterns.html)",
          example:
            'Réserver le stock, autoriser le paiement puis confirmer la commande ; si le paiement échoue, libérer la réservation.',
        },
      ],
    },
    {
      id: 'sd-cases',
      title: 'Cas pratiques de conception',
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
            "## Un raccourcisseur d'URL : capacité, unicité et abus\n\nClarifiez durée de vie, alias personnalisés, volume de créations et redirections, anonymat et suppression. Un alphabet Base62 sur sept caractères offre environ 3,52 × 10^12 combinaisons. Ce nombre ne garantit pas l'absence de collisions entre IDs tirés au hasard. Une contrainte unique sur le code et une stratégie de génération/retry borné sont nécessaires. Une séquence encodée produit un autre compromis (prévisibilité des valeurs) ; ne promettez pas la confidentialité du lien simplement parce que le code est court.\n\nFlux : client → API de création (validation/permissions) → stockage `code → URL, expiresAt` avec index unique. Redirection lit la correspondance, éventuellement via cache-aside ; vérifie expiration et règles d'abus avant réponse. Le choix de 301/302/307/308 et headers dépend de la sémantique de redirection et cache. Pour un lien modifiable, évitez une politique empêchant la correction d'une destination pendant trop longtemps.\n\nDimensionnez trafic lecture/écriture et cache à partir des hypothèses, prévoyez quotas, signalements et expiration. Testez code concurrent, URL invalide, lien retiré encore en cache et panne de stockage. Les statistiques non critiques peuvent être agrégées asynchronement.\n\n[Référence](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside/)",
          example:
            "Avec 7 caractères Base62, 62^7 vaut environ 3 522 milliards de combinaisons ; ce n'est pas une garantie de non-collision pour des IDs aléatoires.",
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
            "## Placer l'invariant dans le stockage atomique\n\nUne réservation de siège peut utiliser une contrainte unique sur `(event_id, seat)` pour la propriété effective ou une transition conditionnelle sur une ligne de siège : `UPDATE seat SET status='RESERVED', attempt_id=... WHERE id=... AND status='AVAILABLE'`. Vérifiez le nombre de lignes modifiées. Deux instances de l'API qui font seulement SELECT puis UPDATE sans condition peuvent accepter le même siège. Une transaction et des contraintes couvrent toutes les voies d'écriture, contrairement à un moniteur Java local.\n\nModélisez `AVAILABLE → RESERVED → CONFIRMED` avec expiration et identifiant de tentative. L'expiration contre la confirmation doit être arbitrée atomiquement avec l'état/version courante et un temps de référence cohérent. Un paiement peut avoir réussi malgré une réponse perdue : réconciliez sa clé plutôt que redébiter, et libérez/compensez selon le statut effectivement confirmé.\n\nTestez deux réservations concurrentes, expiration contre confirmation et retry de paiement. Renvoyez un conflit explicite au perdant ; ne réessayez pas arbitrairement une réservation que l'utilisateur n'a plus autorisée. Une file n'est pas une garantie d'unicité à elle seule.\n\n[Référence](https://www.postgresql.org/docs/current/ddl-constraints.html)",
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
            "## Une architecture par budget et état de fichier\n\n10 000 × 5 Mo = environ 50 Go/jour bruts, soit 1,5 To sur 30 jours si tous sont conservés sans compression ni réplication supplémentaire. Le débit moyen est environ 0,58 Mo/s, mais le pic et les uploads simultanés doivent être estimés séparément. Énoncez limites de type/taille, droits, rétention, téléchargement et latence de traitement.\n\n```text\nClient -> API (autorisation + référence en attente)\nClient -> Stockage objet (upload limité)\nStockage -> Travail asynchrone (vérification/scan)\nAPI -> état confirmé; téléchargement autorisé\n```\n\nUne URL présignée agit comme une capacité temporaire : limitez clé d'objet, expiration, méthode et contraintes effectivement supportées. Ne considérez pas un callback client comme preuve que l'objet est valide ; confirmez existence, taille/type attendus, propriété et statut de scan avant de publier. Séparez états `pending`, `ready`, `rejected` et nettoyage des uploads abandonnés. N'exposez pas un bucket privé par commodité.\n\nPour un fichier plus gros, multipart et reprise peuvent réduire le travail répété selon le stockage. Testez upload interrompu, taille excessive, double confirmation, accès étranger, expiration d'URL et échec du scan. Mesurez coût rétention et sortie réseau ; n'introduisez pas de broker avant d'avoir défini les garanties de traitement.\n\n[Référence](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html)",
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
            'Validez autorisation et message, puis persistez-le durablement avant confirmation d’envoi. Attribuez une séquence monotone par conversation et une clé de déduplication liée à l’émetteur et à cette conversation. Diffusez après commit ; Redis Pub/Sub livre au plus une fois, donc le client récupère les messages manqués depuis son curseur authentifié.',
          deepDive:
            "## Un chat fiable sépare stockage et signal temps réel\n\nClient A soumet un message avec clientMessageId stable. L'API vérifie identité, appartenance et permission, puis persiste le message et attribue une séquence unique/monotone par conversation dans une transaction. Une contrainte de déduplication par auteur/conversation/tentative permet de répondre au retry avec le message déjà enregistré après un timeout. L'ordre observable doit être défini par le serveur ; un timestamp client ou un ID triable ne suffit pas à garantir l'ordre transactionnel de la conversation.\n\nAprès commit, un événement signale le changement via SSE/WebSocket (ou relay outbox si la notification doit survivre à la panne). Redis Pub/Sub est at-most-once : si le client est déconnecté, le signal peut être perdu. À la reconnexion, listez les messages après la dernière séquence connue, dédupliquez les IDs et appliquez les permissions actuelles. Prévoyez des pages bornées et une resynchronisation si le curseur n'est plus disponible.\n\nTestez message confirmé mais réponse perdue, ordre de deux envois concurrents, coupure avant diffusion, blocage/retrait d'accès et client lent. Ne livrez pas deux messages persistés pour une même intention. Les accusés de lecture sont un autre contrat, distinct de la persistance.\n\n[Référence](https://redis.io/docs/latest/develop/pubsub/)",
          example:
            'Un mobile perd la réponse puis renvoie le même clientMessageId : le serveur retourne le message déjà confirmé, sans créer de doublon.',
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
            "## Rattraper les pertes après déconnexion\n\n100 000 utilisateurs × 5 % simultanés = 5 000 connexions. Si chaque connexion utilise hypothétiquement 20 Ko d'état applicatif, cela représente environ 100 Mo hors TLS, socket, buffers et runtime ; mesurez le coût réel. Le débit de notifications dépend des événements et destinataires, pas seulement des connexions. Précisez rétention, délai cible, ordre par destinataire et confidentialité des écrans.\n\n```text\nAPI -> DB (notification + outbox dans une transaction)\n        -> diffuseur -> SSE/WebSocket -> client\nClient reconnecté -> API GET après curseur -> DB\n```\n\nStockez l'enregistrement durable et son identifiant ou séquence de reprise. Le signal temps réel accélère l'apparition mais Redis Pub/Sub peut le perdre. À la reconnexion, demandez les notifications après le dernier curseur confirmé, dédupliquez et renouvelez les droits ; un historique expiré nécessite une resynchronisation. Les connexions lentes doivent avoir des files et délais bornés. Le client ne doit jamais pouvoir choisir un autre destinataire à lire.\n\nTestez interruption après commit, double signal, dépassement de rétention et révocation de droit. Surveillez lag, taux de reconnexion, connexions par instance, mémoire et délai jusqu'à l'affichage. Ne confondez pas « push envoyé » et « notification lue ».\n\n[Référence](https://redis.io/docs/latest/develop/pubsub/)",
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
            "## Le coût d'écriture d'un feed dépend de son fan-out\n\nAvec fan-out on write, une publication est insérée dans les timelines pré-calculées des abonnés. Les lectures deviennent simples mais une publication d'un compte à millions d'abonnés produit énormément d'écritures. Avec fan-out on read, la lecture fusionne les flux des comptes suivis, réduisant certaines écritures mais augmentant les coûts lors de la lecture. Un hybride peut pré-calculer les comptes ordinaires et intégrer les comptes très suivis à la lecture ; le seuil dépend des mesures et de l'activité réelle des abonnés.\n\nLe stockage d'une timeline de IDs ne suffit pas à autoriser la lecture des posts. Revalidez visibilité, blocages, suppression et changements de relations selon les garanties du domaine. Un tri par date/score a besoin d'un départage stable et d'un curseur cohérent ; un reclassement pendant le parcours peut demander une stratégie de snapshot ou accepter un flux vivant.\n\nMesurez délai de visibilité, nombre d'écritures, p95/p99 de lecture et coût de cache. Testez une publication virale, une suppression et une révocation, une page avec timestamps égaux. Une architecture hybride sans politique de réparation ne garantit pas que le feed se reconstruira après une panne.\n\n[Référence](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside/)",
          example:
            "Une publication d'un compte très suivi est fusionnée à la lecture ; les publications ordinaires peuvent être pré-calculées.",
        },
      ],
    },
  ],
};
