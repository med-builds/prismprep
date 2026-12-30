import type { InterviewCategory } from '@core/models/interview.models';

export const devopsCategory: InterviewCategory = {
  id: 'devops',
  title: 'DevOps, Cloud & Linux',
  color: 'background: var(--mat-sys-secondary); color: var(--mat-sys-on-secondary)',
  description: 'Linux, conteneurs, Kubernetes, CI/CD, IaC, Cloud et observabilité',
  i18n: {
    en: {
      title: 'DevOps, Cloud & Linux',
      description: 'Linux, containers, Kubernetes, CI/CD, IaC, cloud and observability',
    },
  },
  sections: [
    {
      id: 'dv-linux',
      title: 'Linux, réseau et diagnostic',
      i18n: { en: { title: 'Linux, networking and troubleshooting' } },
      questions: [
        {
          id: 'linux-2',
          question: 'Comment fonctionnent les permissions et signaux de processus sous Linux ?',
          i18n: {
            en: {
              question: 'How do Linux file permissions and process signals work?',
            },
          },
          answer:
            "Les permissions lecture, écriture, exécution s'appliquent au propriétaire, groupe et autres ; pour un répertoire, x autorise la traversée. SIGTERM demande l'arrêt et peut être traité ; SIGKILL ne peut pas être intercepté et ne permet pas de nettoyage applicatif.",
          code: "# Sur un environnement de test : vérifier le processus qui écoute sur 8080.\nss -ltnp 'sport = :8080'\n# Après vérification du PID et autorisation d'arrêt :\n# kill -TERM <pid>",
          language: 'bash',
          deepDive:
            "## Permissions, identité et arrêt d'un service\n\nLes bits r/w/x existent pour propriétaire, groupe et autres. Sur un fichier, r/w/x concernent lecture/écriture/exécution ; sur un répertoire, x autorise la traversée des entrées connues et r leur liste. `chmod 600` donne lecture et écriture au propriétaire d'un fichier, aucune aux autres ; l'identité effective du processus et les permissions des répertoires parents restent pertinentes. Évitez `chmod 777` pour résoudre un problème sans comprendre le propriétaire, le groupe ou les ACL éventuelles.\n\nUn SIGTERM demande l'arrêt et l'application peut déclencher son nettoyage (fermer les connexions, terminer les demandes en cours selon un délai). SIGKILL ne peut pas être intercepté et ne donne pas cette chance ; un processus en attente noyau peut ne pas disparaître immédiatement. Avant un signal, vérifiez l'identité et le PID pour éviter de toucher un autre service ; préférez le mécanisme de service/orchestrateur lorsqu'il est prévu.\n\n**Cas :** un service déployé ne lit pas un fichier de configuration. Examinez propriétaire, groupe, permissions du chemin et utilisateur du service ; corrigez la permission minimale nécessaire. Ne confondez pas une erreur applicative avec absence de privilèges root.\n\n[Référence](https://man7.org/linux/man-pages/man2/kill.2.html)",
          example:
            'chmod 600 retire les accès de groupe et des autres sur une clé privée. Pour un arrêt normal, SIGTERM laisse au processus la possibilité de gérer sa fermeture ; SIGKILL l’interrompt sans possibilité de gestion du signal.',
        },
        {
          id: 'linux-6',
          question:
            'Quelles commandes Linux utilisez-vous en priorité pour diagnostiquer un serveur lent ou un problème réseau ?',
          i18n: {
            en: {
              question:
                'Which Linux commands do you reach for first when troubleshooting a slow server or network issue?',
            },
          },
          answer:
            'Déterminez si le problème concerne CPU, mémoire, disque ou réseau. Utilisez top/vmstat, free, df -h/-i, ss, dig et curl avec leurs résultats ; iostat et pidstat si disponibles. Pour un service, consultez les événements et logs avant toute modification.',
          code: "# Top 5 des endpoints en erreur HTTP 5xx dans un log JSON nginx/app\njq -r 'select(.status >= 500 and .status < 600) | .path' app.log | sort | uniq -c | sort -rn | head -5",
          language: 'bash',
          deepDive:
            "## Une investigation qui suit les symptômes\n\nPour un serveur lent, commencez par déterminer si le symptôme vient de CPU, mémoire, I/O ou réseau. `top`/`vmstat` montrent notamment charge et attentes ; `free` distingue mémoire et cache récupérable ; `df -h` et `df -i` vérifient espace et inodes. `ss -ltn` identifie les ports TCP à l'écoute. `dig` vérifie la résolution et `curl` le trajet HTTP. Les métriques et commandes n'indiquent une cause qu'avec le contexte.\n\nUn service inaccessible peut avoir une résolution DNS correcte mais aucune écoute sur le port, ou une écoute normale et une erreur TLS/HTTP. Comparez une requête locale et une requête via réseau autorisé, puis vérifiez les logs/événements du service. Un CPU bas avec p99 élevé peut révéler attentes I/O, verrous ou pool saturé plutôt qu'un CPU trop faible.\n\nÉvitez redémarrer ou tuer des processus au hasard. Faites un relevé avant le changement, corrélez timestamps et mesurez à nouveau après une correction. Sur une machine conteneurisée, inspectez aussi ses quotas : les ressources de l'hôte ne sont pas forcément toutes disponibles au processus.\n\n[Référence](https://www.man7.org/linux/man-pages/man8/ss.8.html)",
          example:
            'Un site inaccessible : DNS, connexion au port, TLS, statut HTTP, puis logs du service, dans cet ordre si les indices le suggèrent.',
        },
        {
          id: 'dv-v8-network',
          question:
            'Comment distinguer une panne DNS, TCP, TLS et HTTP lors d’un appel à un service ?',
          i18n: {
            en: {
              question:
                'How do you distinguish DNS, TCP, TLS and HTTP failures when calling a service?',
            },
          },
          answer:
            'Vérifiez la résolution du nom, l’accessibilité du port, la négociation TLS et la réponse HTTP dans cet ordre. Exécutez les tests depuis un environnement comparable au client en panne. Un code HTTP signifie qu’un interlocuteur HTTP a répondu, pas que la requête a atteint l’application finale.',
          example:
            'Un curl retourne une erreur de résolution : vérifiez DNS et réseau avant de modifier l’application.',
          deepDive:
            "## Décomposer un trajet réseau\n\nLa résolution DNS convertit un nom en adresse à partir d'une configuration et d'un cache dépendant de l'environnement. Quand le nom est résolu, testez l'établissement de la connexion avec le port attendu. Un refus TCP évoque notamment l'absence d'écoute ou une politique de rejet, un délai peut signaler un trajet bloqué ou une machine indisponible. Le cas précis dépend du réseau ; une réussite depuis le poste du développeur ne valide pas le réseau du conteneur.\n\nAprès connexion, une négociation TLS peut échouer à cause du certificat, du nom, des versions ou de la confiance. Ne désactivez pas les contrôles de certificat pour masquer ce problème. Enfin, HTTP permet d'observer la réponse : un 503 peut provenir du reverse proxy, qui n'a pas trouvé de backend disponible, et non du code du contrôleur.\n\n**Diagnostic reproductible :** vérifiez DNS depuis le client réel, tracez les temps de connexion et TLS (cumulés depuis le début de la demande dans curl), identifiez l'en-tête ou la trace indiquant le point de réponse. Comparez avec un hôte sain dans le même réseau. Utilisez une requête sans effet métier ni secrets et conservez les résultats par étape. La première étape instable guide le correctif.\n\n[Référence](https://curl.se/docs/manpage.html)",
          code: "getent hosts example.com\ncurl --connect-timeout 3 --max-time 10 \\\n  -sS -o /dev/null \\\n  -w 'HTTP=%{http_code} DNS=%{time_namelookup}s Connect=%{time_connect}s TLSReady=%{time_appconnect}s\n' \\\n  https://example.com/",
          language: 'bash',
        },
        {
          id: 'dv-v8-disk',
          question:
            'Pourquoi une application peut-elle obtenir « No space left on device » alors que du stockage semble libre ?',
          i18n: {
            en: {
              question:
                'Why might an application get “No space left on device” even though storage appears available?',
            },
          },
          answer:
            'Vérifiez le système de fichiers du chemin utilisé, blocs libres, inodes et quotas. Un fichier supprimé mais encore ouvert continue d’occuper du stockage. Des montages différents ou une couche de conteneur peuvent rendre la mesure globale trompeuse.',
          example:
            'Le volume des logs est plein en inodes à cause de nombreux fichiers minuscules ; df -h seul ne met pas la cause en évidence.',
          deepDive:
            "## Mesurer le système de fichiers réellement utilisé\n\nUne application écrit dans un chemin, pas dans une capacité totale agrégée. Identifiez le montage contenant ce chemin avec df. Les blocs disponibles ne déterminent pas à eux seuls si un nouveau fichier peut être créé : certains systèmes de fichiers ont un nombre fini d'inodes et un quota utilisateur peut interdire l'écriture alors que de l'espace existe ailleurs.\n\nLa différence entre du et df oriente plusieurs hypothèses. du parcourt les noms accessibles et estime l'espace consommé par les fichiers visibles ; df interroge les statistiques d'allocation du système de fichiers. Un processus qui garde un descripteur ouvert sur un fichier supprimé peut empêcher la récupération de ses blocs. L'inspection des fichiers ouverts avec un outil approprié permet de confirmer cette hypothèse, avec les droits nécessaires.\n\n**Intervention :** identifiez d'abord la source des écritures, la rétention et les montages. Ne supprimez pas au hasard les données d'une base ni les fichiers en cours d'usage. Configurez la rotation et les limites dans le composant responsable des écritures et vérifiez que l'application libère les fichiers ou rouvre correctement les logs. Contrôlez ensuite l'espace du même montage.\n\n[Référence](https://www.gnu.org/software/coreutils/manual/coreutils.pdf#page=163)",
          code: 'df -h /tmp\ndf -i /tmp\ndu -sh /tmp 2>/dev/null',
          language: 'bash',
        },
        {
          id: 'linux-7',
          question:
            "Quelles bonnes pratiques rendent un script Bash de CI/CD ou d'exploitation sûr ?",
          i18n: {
            en: {
              question: 'What practices make a CI/CD or operations Bash script safe?',
            },
          },
          answer:
            'set -euo pipefail peut aider à détecter certains échecs de scripts, mais errexit a des exceptions dans des conditions et pipelines. Quotez les expansions, contrôlez explicitement les erreurs critiques, utilisez mktemp/trap et ShellCheck. Choisissez un autre langage si le traitement devient difficile à vérifier.',
          code: '#!/usr/bin/env bash\nset -euo pipefail\n\ntmp="$(mktemp -d)"\ntrap \'rm -rf "$tmp"\' EXIT',
          language: 'bash',
          deepDive:
            "## Rendre les erreurs explicites dans un script\n\n`set -u` signale certaines variables non définies ; `pipefail` permet à l'échec d'une étape de pipeline d'influencer son statut. `set -e` possède des exceptions (conditions, listes et contextes d'exécution) : ne le considérez pas comme un mécanisme universel de traitement d'erreurs. Quotez les expansions (`\"$path\"`), vérifiez arguments et statut des opérations importantes, utilisez une fonction dédiée pour une erreur explicite plutôt qu'une ligne obscure.\n\nUn fichier temporaire créé avec `mktemp` et nettoyé par `trap` réduit les collisions. Avant une opération de suppression, vérifiez le chemin, son périmètre et les cas vides ; n'utilisez pas une expansion non validée. Un backup annoncé réussi parce qu'une commande du pipeline a fini ne prouve pas qu'il est restaurable. Vérifiez le contenu et faites un test de restauration.\n\nTestez chemin avec espace, entrée manquante, commande retournant un code non nul attendu et interruption. ShellCheck peut signaler des pièges ; un traitement complexe de données ou de concurrence peut être plus fiable dans un langage et une bibliothèque adaptés.\n\n[Référence](https://www.gnu.org/software/bash/manual/bash.html)",
          example:
            "Si un backup échoue au milieu d'un pipeline, pipefail aide à rendre l'erreur visible ; vérifiez aussi le contenu et l'issue de l'archive.",
        },
      ],
    },
    {
      id: 'dv-containers-k8s',
      title: 'Images et conteneurs',
      i18n: { en: { title: 'Images and containers' } },
      questions: [
        {
          id: 'dv-2',
          question:
            'Comment fonctionnent les conteneurs Docker par rapport aux machines virtuelles et comment optimiser un Dockerfile ?',
          i18n: {
            en: {
              question:
                'How do Docker containers differ from VMs and how do you optimize a Dockerfile?',
            },
          },
          answer:
            "Un conteneur Linux partage le noyau de l'hôte (ou d'une VM Linux sur certaines plateformes) et utilise namespaces/cgroups pour isolation et ressources ; une VM dispose d'un noyau invité. Un multi-stage build sépare compilation et runtime pour réduire les outils et fichiers embarqués.",
          code: '# Projet Maven et nom du JAR contrôlé.\nFROM eclipse-temurin:25-jdk AS build\nWORKDIR /app\nCOPY . .\nRUN ./mvnw -B package && cp target/app.jar /tmp/app.jar\n\nFROM eclipse-temurin:25-jre\nWORKDIR /app\nCOPY --from=build /tmp/app.jar /app/app.jar\nUSER 10001\nENTRYPOINT ["java", "-jar", "/app/app.jar"]',
          language: 'dockerfile',
          deepDive:
            "## Isolation de processus et construction de l'image\n\nUn conteneur Linux partage le noyau de l'hôte (parfois lui-même dans une VM) ; namespaces et cgroups isolent et limitent des ressources, sans former une frontière identique à une machine virtuelle. Une VM possède son propre noyau invité. Un conteneur est l'instance d'exécution d'une image ; l'image est composée de couches et ne doit pas embarquer de credentials de build.\n\nDans un multi-stage build, une étape JDK compile l'application et une étape runtime copie l'artefact uniquement, avec une identité non root adaptée. Évitez des dépendances de compilation inutiles dans l'image finale. Épinglez une base selon la politique de maintenance et utilisez des secrets dédiés du builder plutôt que `COPY` ou ARG pour des secrets. `-DskipTests` n'est raisonnable que si le même contenu révisé a déjà passé un gate CI approprié.\n\nTestez l'image finale (pas uniquement le JAR) : démarrage, permissions, health check, dépendances runtime, arrêt propre et taille. Une image petite ne prouve pas qu'elle est sûre ou fonctionnelle. Une modification de base nécessite des tests et un suivi des correctifs.\n\n[Référence](https://docs.docker.com/build/building/multi-stage/)",
          example:
            'Construire un JAR Spring Boot exécutable avec un JDK, puis copier le seul artefact requis dans une image runtime avec utilisateur non-root.',
        },
        {
          id: 'dv-v3-containers',
          question: 'Comment gérer les données, le réseau et la configuration de conteneurs ?',
          i18n: {
            en: {
              question: 'How do you manage container data, networking and configuration?',
            },
          },
          answer:
            "Le système de fichiers du conteneur peut être éphémère. Un volume fournit un stockage persistant ; un réseau permet les communications selon ses règles. Configuration et secrets sont injectés à l'exécution plutôt que figés dans l'image.",
          example:
            "Un service API contacte PostgreSQL sur un réseau privé ; la base utilise un volume, l'API reste sans état local durable.",
          deepDive:
            "## L'image n'est pas le stockage durable\n\nLe système de fichiers privé d'un conteneur peut être perdu quand il est remplacé. Un volume fournit un stockage au cycle de vie distinct ; une base de données a aussi besoin d'une stratégie de sauvegarde cohérente, car le volume seul ne garantit pas une restauration. Une API sans état durable local peut être répliquée plus simplement. Les données de configuration variant par environnement doivent être fournies à l'exécution selon un contrat, sans reconstruire un artefact contenant des secrets.\n\nUn réseau Docker permet aux conteneurs autorisés de communiquer par leurs noms/adresses selon sa configuration. `EXPOSE` documente un port mais ne le publie pas à lui seul ; l'exposition externe est une décision de déploiement. Limitez les ports au besoin réel ; une base peut rester sur un réseau privé. Les secrets ne doivent pas apparaître dans les couches d'image, arguments de build, logs ou artefacts publics.\n\nTestez recréation de l'API, persistance de la base, restauration indépendante, résolution du nom service et arrêt propre. Distinguez perte d'une instance et perte de la donnée persistante, et documentez la procédure de récupération.\n\n[Référence](https://docs.docker.com/engine/storage/volumes/)",
        },
        {
          id: 'dv-v8-container-runtime',
          question: 'Comment limiter les privilèges d’un conteneur en production ?',
          i18n: {
            en: {
              question: 'How do you constrain a container’s privileges in production?',
            },
          },
          answer:
            'Exécutez l’application sous une identité non-root si elle le permet, avec capacités et montages minimaux, image vérifiée et racine en lecture seule si possible. Ne montez pas le socket Docker ni des répertoires hôte sensibles. Un conteneur partage le noyau de l’hôte : isolation et mises à jour restent nécessaires.',
          example:
            'Une API écoute sur le port 8080 sans root et écrit ses fichiers temporaires dans un volume prévu.',
          deepDive:
            "## Réduire ce qu'un processus compromis peut faire\n\nUne image est la base du système de fichiers du conteneur, mais la configuration d'exécution détermine aussi son identité, les capacités disponibles et ses montages. Un processus applicatif n'a généralement pas besoin des capacités réseau ou système qui permettent d'administrer l'hôte. Évitez le mode privileged et n'accordez qu'une permission dont le besoin est démontré. L'accès au socket du moteur de conteneurs peut donner des pouvoirs très larges ; ne l'ajoutez pas par commodité.\n\nUne racine en lecture seule peut empêcher certaines écritures non prévues, mais le programme a parfois besoin de stocker des fichiers temporaires ou des données sur un volume explicitement prévu. L'image et les dépendances doivent rester mises à jour. La séparation user-space et les politiques du runtime ne constituent pas une machine virtuelle indépendante ; le noyau reste une frontière de sécurité partagée.\n\n**Test :** construisez une image et lancez-la sous l'identité prévue en environnement de test. Vérifiez démarrage, création de fichiers autorisés, refus d'écriture hors zone et absence de capabilities ou montages superflus. Ne désactivez pas les protections globalement si une dépendance requiert une permission : identifiez le besoin concret.\n\n[Référence](https://docs.docker.com/engine/security/)",
        },
      ],
    },
    {
      id: 'dv-kubernetes',
      title: 'Kubernetes et exploitation',
      i18n: { en: { title: 'Kubernetes and operations' } },
      questions: [
        {
          id: 'dv-4',
          question:
            "Quels sont les objets clés de Kubernetes (Pod, Deployment, Service, Ingress) et comment assure-t-il l'auto-réparation ?",
          i18n: {
            en: {
              question:
                'What are the core Kubernetes objects (Pod, Deployment, Service, Ingress) and how does self-healing work?',
            },
          },
          answer:
            'Pod = unité d’exécution ; Deployment décrit des réplicas et un état désiré, que les contrôleurs réconcilient. Service = accès réseau stable vers un ensemble de Pods. Ingress et Gateway API définissent le routage via des contrôleurs adaptés. Le scheduler place les Pods selon requests ; les limits et probes bornent ressources et influencent redémarrage/trafic.',
          deepDive:
            "## Le contrôleur maintient un état désiré\n\nUn Pod contient un ou plusieurs conteneurs étroitement liés qui partagent certaines ressources réseau/stockage. Un Deployment maintient des réplicas via ReplicaSets et orchestre des mises à jour ; un Service expose des endpoints stables selon le mécanisme choisi. Ingress/Gateway exige une implémentation de contrôleur appropriée pour réaliser le routage. Le scheduler place les pods selon requests/contraintes, tandis que des limits peuvent entraîner throttling CPU ou un arrêt lié à la mémoire.\n\nUne startup probe protège un démarrage long avant les autres probes. Liveness détecte un processus à redémarrer ; readiness contrôle l'aptitude à recevoir du trafic. Une dépendance momentanément indisponible ne doit pas nécessairement provoquer une boucle de redémarrage de tous les pods. Vérifiez le port et le chemin réellement sondés et la capacité du service à traiter une demande.\n\nTestez suppression d'un pod géré, un conteneur qui échoue, un pod non prêt et un déploiement avec ancienne/nouvelle version. Kubernetes recrée ce qui est désiré mais ne corrige pas un bug, des credentials invalides, une migration incompatible ni la perte de données sans stratégie dédiée.\n\n[Référence](https://kubernetes.io/docs/concepts/workloads/pods/probes/)",
          example:
            'Si un Pod devient non prêt, les endpoints du Service sont mis à jour ; un échec liveness peut redémarrer son conteneur.',
        },
        {
          id: 'dv-v8-k8s-config',
          question: 'Quand utiliser ConfigMap, Secret ou un gestionnaire externe dans Kubernetes ?',
          i18n: {
            en: {
              question:
                'When should you use a ConfigMap, a Secret or an external secret manager in Kubernetes?',
            },
          },
          answer:
            'ConfigMap publie de la configuration non sensible ; Secret isole les données confidentielles avec des règles d’accès dédiées mais son codage base64 ne les chiffre pas. Un gestionnaire externe facilite rotation et identités courtes. Les mises à jour doivent être réellement lues par les workloads.',
          example:
            'L’URL d’un service est une ConfigMap, son credential est fourni par un Secret ou un fournisseur externe.',
          deepDive:
            "## Distinguer configuration et données confidentielles\n\nUne ConfigMap peut fournir des variables d'environnement ou des fichiers à un conteneur. Un Secret est une ressource distincte et doit être protégé par RBAC, règles administratives et protection au repos du stockage du cluster. Le contenu encodé en base64 dans un manifeste n'est pas un secret masqué. Les utilisateurs capables de créer des Pods dans un namespace peuvent parfois accéder indirectement aux Secrets de ce namespace : les règles doivent couvrir cet accès indirect.\n\nUne valeur injectée comme variable d'environnement au démarrage ne change pas dans un processus déjà lancé. Pour certains montages de volumes, Kubernetes propage les nouvelles valeurs après un délai, mais un montage subPath ne reçoit pas ces mises à jour automatiques. Même si un fichier change, le processus doit savoir le relire. Un gestionnaire externe peut éviter des credentials statiques lorsque l'application sait s'authentifier avec une identité de workload.\n\n**Cas :** vous changez un timeout et renouvelez un credential. Vérifiez que les Pods consomment la version attendue, que les anciennes connexions sont traitées et que l'ancien credential est révoqué au moment adapté. Ne testez pas en imprimant la valeur d'un Secret dans les logs.\n\n[Référence](https://kubernetes.io/docs/concepts/configuration/secret/)",
        },
        {
          id: 'dv-v8-k8s-resources',
          question:
            'Comment définir requests et limits CPU/mémoire et choisir une métrique de scaling dans Kubernetes ?',
          i18n: {
            en: {
              question:
                'How do you define CPU/memory requests and limits and select a Kubernetes scaling metric?',
            },
          },
          answer:
            'Les requests servent notamment au placement, les limits bornent l’usage selon la ressource. Le CPU peut être bridé, la mémoire peut entraîner un OOM kill. Ajustez sur mesures réelles ; un HPA peut utiliser CPU ou une métrique plus liée à la demande et ne crée pas de capacité nœud à lui seul.',
          example:
            'Une file d’attente produit un backlog malgré CPU faible : son âge ou sa taille peut mieux guider le nombre de workers.',
          deepDive:
            "## Réserver et limiter ne sont pas synonymes\n\nDemander 250m de CPU signifie un quart de CPU en unités Kubernetes ; une limite peut déclencher du throttling quand le conteneur atteint le plafond. La mémoire est une ressource différente : dépasser certaines limites peut déclencher un arrêt pour manque de mémoire. Le scheduler vérifie les requests vis-à-vis des ressources disponibles et des contraintes de placement ; des valeurs irréalistes peuvent provoquer une surallocation ou laisser des Pods en Pending.\n\nPour dimensionner, observez le trafic, les pics mémoire, le throttling et les erreurs. Un runtime JVM a des besoins hors heap, donc un Xmx égal à toute la limite de mémoire laisse trop peu de marge pour les autres usages. Un HPA qui mesure un taux d'utilisation CPU relatif aux requests dépend du réglage de ces requests et de la disponibilité des métriques. Il ne supprime pas le besoin d'un cluster ou service capable de placer les Pods demandés.\n\n**Test :** jouez une montée de charge compatible avec un environnement de test, mesurez temps de réaction du scaling et saturation. Comparez la métrique choisie avec l'impact utilisateur. Une base de données saturée peut empirer sous davantage de clients ; vérifiez le débit global avant de simplement augmenter les réplicas.\n\n[Référence](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/)",
          code: 'resources:\n  requests:\n    cpu: 250m\n    memory: 256Mi\n  limits:\n    memory: 512Mi\n# Exemple illustratif à dimensionner selon les mesures.',
          language: 'yaml',
        },
        {
          id: 'dv-v8-k8s-storage',
          question:
            'Que deviennent les données d’un Pod supprimé et à quoi servent PV, PVC et StatefulSet ?',
          i18n: {
            en: {
              question:
                'What happens to data when a Pod is deleted, and what are PV, PVC and StatefulSet for?',
            },
          },
          answer:
            'La couche d’écriture et les volumes éphémères ne garantissent pas la persistance après suppression du Pod. Un PVC demande un volume, un PV représente la ressource de stockage, souvent provisionnée par StorageClass. StatefulSet fournit identité stable et gestion ordonnée, sans garantir réplication ni sauvegarde des données.',
          example:
            'Le redéploiement d’une API stateless est interchangeable ; un serveur de données requiert un stockage durable et un plan de reprise.',
          deepDive:
            "## Un Pod n'est pas un disque durable\n\nLa couche de fichiers écrite par un conteneur n'est pas la place d'un état à conserver lors de sa recréation. Un volume emptyDir survit aux redémarrages de conteneurs du même Pod mais disparaît avec la suppression de ce Pod. Un PersistentVolumeClaim demande un stockage selon taille, mode d'accès et éventuellement classe ; un PersistentVolume représente une capacité liée à un backend réel. La classe de stockage et la reclaim policy déterminent des comportements importants au provisionnement et à la suppression.\n\nPour une application avec réplicas interchangeables, un stockage externe commun est souvent préférable. Un StatefulSet aide lorsque les instances ont besoin d'une identité stable et de leur propre volume. Il n'ajoute pas automatiquement un protocole de consensus, de réplication ou de haute disponibilité pour la base qu'on y lance. Les modes d'accès du stockage et sa topologie peuvent limiter le placement.\n\n**Vérification :** en test, écrivez un enregistrement, recréez le Pod et assurez-vous qu'il est relu depuis le volume attendu. Inspectez séparément la politique de suppression du PVC, et restaurez une sauvegarde vers une instance isolée. La présence d'un PVC Bound n'est pas une preuve que les données seront récupérables après une défaillance du stockage.\n\n[Référence](https://kubernetes.io/docs/concepts/storage/persistent-volumes/)",
        },
        {
          id: 'dv-v3-pod-debug',
          question: 'Comment diagnostiquer un Pod Kubernetes en CrashLoopBackOff ou non prêt ?',
          i18n: {
            en: {
              question: 'How do you diagnose a Kubernetes Pod in CrashLoopBackOff or not ready?',
            },
          },
          answer:
            'Consultez events/describe, logs courants et précédents, état du conteneur, probes, ressources et configuration. CrashLoopBackOff indique des redémarrages répétés avec attente, pas la cause. Non prêt peut être une dépendance ou une probe erronée.',
          example:
            'Un mauvais secret entraîne des échecs au démarrage ; les logs précédents indiquent le refus de connexion.',
          code: 'kubectl describe pod app-pod\nkubectl logs app-pod --previous\nkubectl get events --sort-by=.metadata.creationTimestamp',
          language: 'bash',
          deepDive:
            "## Déterminer la phase qui échoue\n\nCrashLoopBackOff décrit une attente entre redémarrages répétés, pas la cause du crash. Un Pod peut également rester Pending (placement/ressources/montage) ou Running mais non prêt (probe ou dépendance). Inspectez `kubectl describe pod` et les events, états des conteneurs, reason/exit code, logs actuels et `kubectl logs ... --previous` si un conteneur précédent a existé. Un OOMKilled oriente vers la mémoire ; une image non accessible vers ses références/permissions ; un échec au démarrage vers configuration et logs.\n\nVérifiez requests/limits, délai de startup, endpoints du service et dépendances autorisées. Le bon diagnostic d'une probe est de comparer ce qu'elle demande au contrat réel de l'application, pas de désactiver toutes les probes pour afficher Running. N'imprimez pas de secrets dans les logs ni ne modifiez une production à l'aveugle.\n\nReproduisez si possible dans un environnement contrôlé, corrigez le manifeste ou la cause applicative et surveillez `rollout status`, readiness et métriques utilisateur. Un redémarrage qui semble passer n'est pas une preuve si le bug revient sous charge.\n\n[Référence](https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/)",
        },
        {
          id: 'dv-v8-k8s-drain',
          question:
            'Comment un service Kubernetes termine-t-il les requêtes en cours lors d’un arrêt ?',
          i18n: {
            en: {
              question: 'How does a Kubernetes service drain in-flight requests during shutdown?',
            },
          },
          answer:
            'La suppression du Pod lance sa terminaison et l’évolution de ses endpoints ; le runtime envoie en général SIGTERM puis SIGKILL à l’échéance. L’application doit cesser d’accepter de nouvelles tâches, terminer le travail dans le délai configuré et fermer ses ressources. Prévoyez la propagation réseau et les retries sûrs.',
          example:
            'Une API active arrête les nouvelles connexions et termine le traitement court avant la fin de terminationGracePeriodSeconds.',
          deepDive:
            "## Arrêter sans perdre inutilement le travail en cours\n\nLors de la suppression d'un Pod, Kubernetes enclenche une procédure de terminaison. Le retrait de la capacité de service et les changements d'endpoints se propagent, sans garantie qu'aucune nouvelle requête n'arrive pendant cette transition. Le runtime tente normalement un arrêt gracieux du processus puis le force si la période de grâce expire. Un hook preStop, lorsqu'il est utilisé, consomme aussi une partie de ce délai.\n\nLe serveur doit gérer le signal, refuser ou rediriger les nouvelles tâches selon son contrat, drainer les requêtes déjà acceptées et fermer ses ressources. Assurez-vous que la commande du conteneur transmet le signal à l'application ; un wrapper shell peut modifier le comportement. Configurez un délai cohérent avec la durée bornée des requêtes et la stratégie de déploiement. Le délai seul ne rend pas un effet métier sûr : une opération durable et une réponse perdue peuvent nécessiter une stratégie d'idempotence.\n\n**Test :** faites une requête de test à durée connue, lancez un arrêt normal et mesurez le résultat avant/après. Vérifiez également une requête qui dépasse la période prévue et que les endpoints ne continuent pas de diriger du trafic vers une application morte.\n\n[Référence](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/)",
        },
      ],
    },
    {
      id: 'dv-delivery',
      title: 'CI/CD et déploiement',
      i18n: { en: { title: 'CI/CD and deployment' } },
      questions: [
        {
          id: 'dv-v3-ci',
          question:
            'Quelle différence entre intégration continue, livraison continue et déploiement continu ?',
          i18n: {
            en: {
              question:
                'What is the difference between CI, continuous delivery and continuous deployment?',
            },
          },
          answer:
            'CI intègre fréquemment avec vérifications automatiques. Continuous delivery produit un artefact déployable et validé, pouvant être mis en production à la demande ; continuous deployment automatise aussi le passage en production après les gates selon la politique.',
          example:
            'Build et tests sur PR ; artefact immuable scanné, puis promotion du même artefact en staging et production.',
          deepDive:
            "## Séparer vérification, production et promotion\n\nL'intégration continue combine régulièrement les changements avec checks automatisés. La livraison continue maintient un artefact prêt à être déployé, avec mise en production à la demande ; le déploiement continu automatise aussi la promotion selon les gates. Un workflow doit distinguer build, tests, création d'un artefact, éventuellement scan, puis promotion du même artefact (identifié par SHA/digest) vers les environnements.\n\nÉvitez de reconstruire un code différent pour staging et prod simplement pour changer une URL : injectez la configuration au déploiement. Un environnement de test peut déceler un problème de dépendance ou de contrat, mais le succès d'un build ne prouve pas que le domaine de production sert ce build. Vérifiez la version observée, la santé réelle et les actions principales après rollout.\n\nPour un échec, stoppez les promotions, conservez logs/artefacts utiles et recherchez le premier défaut. Un rollback doit utiliser un artefact compatible avec le schéma et les configurations existants. Limitez l'accès aux credentials ; les branches non fiables ne doivent pas recevoir des secrets de production.\n\n[Référence](https://docs.github.com/en/actions/concepts/workflows-and-actions/workflow-artifacts)",
        },
        {
          id: 'dv-v8-artifact-cache',
          question:
            'Quelle différence entre cache de CI, artefact de build et image de conteneur publiée ?',
          i18n: {
            en: {
              question:
                'What is the difference between a CI cache, a build artifact and a published container image?',
            },
          },
          answer:
            'Le cache accélère le travail et peut être régénéré ; l’artefact est un résultat identifié d’une exécution ; l’image publiée identifiée par digest constitue un paquet déployable. Une pipeline doit pouvoir fonctionner sans cache et promouvoir la même version validée, sans reconstruire un binaire différent.',
          example:
            'Les dépendances téléchargées sont mises en cache ; le JAR testé est conservé comme artefact associé au commit.',
          deepDive:
            "## Identifier ce que l'on déploie\n\nUn cache de dépendances évite leur téléchargement répété. Sa clé peut refléter le système, la version des outils et le lockfile. Un cache absent ou évincé ne doit pas empêcher d'obtenir un résultat correct : les dépendances doivent être résolues à partir de sources autorisées. Une installation propre reste un test utile. Ne placez pas de secrets dans le cache et ne traitez pas du contenu provenant de workflows peu fiables comme un résultat de production.\n\nUn artefact contient un résultat précis d'un job : rapport, paquet ou binaire. Il peut être téléchargé par une autre étape de la même chaîne de livraison. Pour une image, un tag lisible peut pointer vers une version différente au fil du temps, tandis que le digest identifie le contenu. Déployez une référence issue du build validé et conservez la correspondance avec le commit, les tests et les métadonnées pertinentes.\n\n**Scénario :** le cache est désactivé et le job met plus de temps, mais ses tests réussissent. La promotion récupère exactement l'artefact de ce job, au lieu de relancer un build sur la branche qui a évolué depuis. Vérifiez ce digest effectivement servi en production.\n\n[Référence](https://docs.github.com/en/actions/concepts/workflows-and-actions/dependency-caching)",
        },
        {
          id: 'dv-v8-ci-identity',
          question:
            'Comment déployer vers le cloud depuis une CI sans conserver une clé cloud durable dans le dépôt ?',
          i18n: {
            en: {
              question:
                'How do you deploy to the cloud from CI without keeping a long-lived cloud key in the repository?',
            },
          },
          answer:
            'Établissez une relation de confiance OIDC entre fournisseur CI et fournisseur cloud. Un job autorisé reçoit une preuve d’identité puis un credential temporaire pour un rôle limité. Restreignez la confiance au dépôt, workflow/contexte et environnement attendus ; protégez la promotion et les permissions du pipeline.',
          example:
            'Seul le job de livraison depuis l’environnement production obtient un rôle court permettant de publier un artefact.',
          deepDive:
            "## Le pipeline possède une identité vérifiable\n\nUne CI n'a pas nécessairement besoin d'un access key statique. Avec une fédération OIDC correctement configurée, elle reçoit un jeton signé contenant des claims décrivant le job. Le service cloud vérifie issuer, audience et conditions de confiance sur le contexte autorisé avant d'émettre un credential temporaire. Dans GitHub Actions, le job doit notamment avoir la permission d'obtenir un jeton OIDC, mais cette permission n'accorde pas à elle seule un accès cloud.\n\nLe rôle cloud attribue les permissions d'action sur les ressources ciblées. Séparez staging et production, limitez les étapes qui ont besoin du rôle et protégez le workflow et l'environnement d'où le déploiement est issu. Un workflow de PR non fiable ne doit pas obtenir une autorisation de déploiement du seul fait qu'il s'exécute dans le dépôt. Contrôlez les actions tierces et les références qu'elles exécutent.\n\n**Vérification :** un job légitime peut effectuer l'opération de publication prévue. Un job d'une branche ou d'un environnement différent reçoit un refus de la confiance ou du rôle, et la preuve n'est pas conservée dans un artefact. Vérifiez aussi qu'un credential lancé expire comme prévu sans avoir besoin de nettoyer une clé statique.\n\n[Référence](https://docs.github.com/en/actions/concepts/security/openid-connect)",
        },
        {
          id: 'dv-v4-ci-failure',
          question:
            'La CI réussit localement mais échoue sur le runner : comment reproduire le problème ?',
          i18n: {
            en: {
              question:
                'CI passes locally but fails on the runner: how do you reproduce the problem?',
            },
          },
          answer:
            'Identifiez la première étape réellement en échec, la révision, image runner, version outils et variables non sensibles. Reproduisez avec le même lockfile et une installation propre. Comparez caches, dépendances natives, fuseau, ordre des tests et accès contrôlés.',
          example:
            'Un build utilise Node local plus récent que le runner : fixez une version prise en charge et réexécutez le job à partir du même commit.',
          deepDive:
            "## Diagnostiquer le premier échec observable\n\nVérifiez le SHA, la branche, le workflow et le job associés. Une erreur de téléchargement de dépendance, de runner ou de quota avant la compilation n'est pas un défaut source ; une compilation TypeScript ou un test rouge exige une autre correction. Lisez le premier échec précis (ne vous arrêtez pas au résumé générique). Comparez version de runtime, lockfile, commandes et variables nécessaires, sans afficher leurs valeurs secrètes.\n\nReproduisez la commande du job dans un environnement comparable avec les mêmes versions et dépendances figées. Si un test échoue, réduisez le scénario puis corrigez la règle ou le test erroné, pas simplement le workflow en ignorant le check. Si le runner ne démarre pas, inspectez la configuration et disponibilité plutôt que modifier le code au hasard. Un cache invalidé peut masquer ou révéler un problème de dépendance.\n\nAprès correction, relancez les gates pertinents et vérifiez que l'artefact est associé au bon SHA. Si les logs sont inaccessibles, dites clairement ce qui n'a pas pu être vérifié et recherchez une alternative reproductible ; ne déclarez pas la CI verte.\n\n[Référence](https://docs.github.com/en/actions/how-tos/troubleshoot-workflows)",
        },
        {
          id: 'dv-6',
          question:
            'Comment choisir entre Rolling Update, Blue/Green et Canary pour limiter les interruptions et le risque ?',
          i18n: {
            en: {
              question:
                'How do you choose between Rolling, Blue/Green and Canary deployments to reduce disruption and risk?',
            },
          },
          answer:
            'Rolling Update remplace progressivement les réplicas ; Blue/Green conserve deux environnements et bascule le trafic ; Canary expose le changement à un sous-ensemble puis l’étend selon des métriques. Aucune stratégie ne garantit seule zéro interruption : readiness, schéma compatible, capacité disponible et plan de retour restent nécessaires.',
          deepDive:
            "## Déploiement progressif et compatibilité des versions\n\nRolling Update remplace progressivement les réplicas ; les paramètres maxSurge/maxUnavailable, readiness et drainage déterminent la capacité restante. Blue/Green garde deux environnements et bascule une route/alias, avec coût de capacité et gestion de données. Canary dirige une petite proportion de trafic vers une nouvelle version au moyen d'un mécanisme de routage approprié, puis élargit selon des critères de succès. Une simple différence de nombre de pods ne garantit pas un pourcentage précis de trafic.\n\nDans un déploiement progressif, deux versions peuvent lire/écrire la même DB. Une migration qui retire immédiatement un champ utilisé par l'ancienne version casse la compatibilité. Utilisez expand/contract, vérifiez requêtes en cours et possibilité de restauration applicative. Le rollback du Deployment ne remonte pas automatiquement une base de données ni un effet externe.\n\nFixez critères de stop (taux d'erreur, latence, parcours critique, saturation), période d'observation et procédure de retour. Testez version ancienne/nouvelle, pod non prêt et trafic au changement. Aucun nom de stratégie ne garantit à lui seul zéro interruption.\n\n[Référence](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)",
          example:
            "Déployer un changement de recherche à une petite part du trafic, comparer les erreurs et la latence avant d'élargir.",
        },
        {
          id: 'dv-v4-rollout-recovery',
          question:
            'Un nouveau déploiement rend l’API indisponible : comment restaurer le service en sécurité ?',
          i18n: {
            en: {
              question:
                'A new deployment makes an API unavailable: how do you safely restore service?',
            },
          },
          answer:
            'Confirmez l’impact utilisateur et la révision fautive par métriques et événements. Arrêtez la promotion. Revenez à un artefact connu compatible avec le schéma et vérifiez readiness, erreurs et latence. Conservez les éléments de diagnostic et préparez un correctif séparé.',
          example:
            'Sur Kubernetes, inspectez rollout status et les ReplicaSets avant d’envisager rollout undo. Un schéma incompatible peut rendre le rollback applicatif impossible.',
          deepDive:
            "## Revenir à un service réellement fonctionnel\n\nSi un rollout augmente les 500 ou dégrade la latence, identifiez le changement actif, le périmètre de trafic et la santé des versions. Stoppez l'élargissement, comparez traces/erreurs avec une baseline et vérifiez readiness, DB et fournisseurs externes. Le rollback applicatif peut restaurer un ancien ReplicaSet/artefact, mais une migration destructive ou des données modifiées requièrent un plan distinct. Vérifiez que le schéma reste compatible avant de rétablir aveuglément une ancienne version.\n\nUn retour de l'endpoint de santé ne suffit pas : testez les parcours utilisateurs concernés, le trafic, les erreurs, le backlog et l'absence de doublons. Sur un canary, revenez au routage précédent selon le mécanisme utilisé ; en blue/green, assurez-vous que l'ancien environnement est prêt et possède les bons paramètres. Ne supprimez pas les preuves nécessaires au diagnostic.\n\nUne fois stabilisé, isolez la cause, ajoutez test de régression et critères de déploiement puis republiez un artefact vérifié. Documentez le temps de détection, mitigation et retour réel à l'état attendu ainsi que les effets irréversibles à réconcilier.\n\n[Référence](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)",
        },
      ],
    },
    {
      id: 'dv-cloud-iac-obs',
      title: 'Cloud, IaC et fiabilité',
      i18n: { en: { title: 'Cloud, IaC and reliability' } },
      questions: [
        {
          id: 'cloud-8',
          question:
            'Comment choisir entre fonctions, conteneurs serverless (ex. Cloud Run) et Kubernetes managé ?',
          i18n: {
            en: {
              question:
                'How do you choose between functions, serverless containers (e.g. Cloud Run), and managed Kubernetes?',
            },
          },
          answer:
            'Les fonctions et conteneurs serverless délèguent la gestion des nœuds avec élasticité, contraintes propres aux offres et possibles démarrages à froid en scale-to-zero. Kubernetes managé laisse davantage de contrôle sur placement, ressources et intégrations, avec plus d’exploitation. Comparez durée des requêtes, charge réelle, réseau et mode de facturation.',
          deepDive:
            "## Arbitrer capacité, latence et exploitation\n\nUne fonction ou un conteneur serverless géré délègue une partie de l'exploitation des nœuds et peut évoluer selon la charge. Le scale-to-zero réduit certaines ressources en absence de trafic, mais un premier appel peut subir un cold start et les offres imposent des limites de durée, réseau ou ressources. Les conteneurs managés tels que Cloud Run supportent plusieurs modes de trafic et concurrence configurables ; certains flux persistants sont possibles sous contraintes, donc « serverless ne supporte pas WebSocket » est trop général.\n\nUn service permanent peut offrir une latence plus prévisible et une capacité minimale au prix de ressources réservées. Kubernetes permet davantage de contrôle sur scheduling, réseau et workloads, mais implique gestion de cluster ou service managé, mises à jour, politiques et observabilité. Pour un worker intermittent, un service à la demande peut être adapté ; pour des flux longs ou des besoins réseau spécifiques, vérifiez contrat et limites plutôt que choisir par marque.\n\nMesurez p95/p99, cold starts, concurrence, coût réel incluant stockage/réseau et effort opérationnel. Testez trafic de pointe et panne. Retenez la solution la plus simple compatible avec les besoins, et non l'offre affichant un coût minimum théorique.\n\n[Référence](https://docs.cloud.google.com/run/docs/about-instance-autoscaling)",
          example:
            "Une tâche intermittente peut utiliser un service à la demande ; un flux persistant a besoin d'une offre et d'une configuration compatibles.",
        },
        {
          id: 'dv-8',
          question:
            "Qu'apporte l'Infrastructure as Code (Terraform / OpenTofu) et comment gérer l'état (state) en équipe ?",
          i18n: {
            en: {
              question:
                'What benefits does Infrastructure as Code (Terraform/OpenTofu) bring and how do you manage state in a team?',
            },
          },
          answer:
            'IaC décrit et versionne les ressources. Terraform/OpenTofu utilisent un état pour associer les objets configurés aux ressources réelles. Un backend distant avec accès restreint, chiffrement et verrouillage lorsqu’il est pris en charge protège l’état partagé ; il n’empêche pas les changements manuels ni les conflits entre états indépendants.',
          deepDive:
            "## Configuration déclarative, état et concurrence\n\nTerraform/OpenTofu compare la configuration souhaitée, l'état enregistré et les ressources observées pour proposer un plan. Le state associe des objets réels aux ressources déclarées ; il peut contenir des valeurs sensibles même si leur affichage est masqué. Le stockage distant avec accès restreint, chiffrement et verrouillage selon le backend permet le travail en équipe ; un verrou empêche certaines mises à jour concurrentes mais ne remplace pas l'autorisation ni les sauvegardes.\n\nDeux changements sur la même infrastructure peuvent produire plans incompatibles si appliqués sans coordination. Vérifiez le plan, son contexte et le périmètre d'environnement avant application ; une revue de plan ancien n'autorise pas une modification différente après dérive. Séparez états par responsabilité/environnement lorsque pertinent et utilisez des identités courtes avec privilèges limités dans le pipeline. Ne publiez pas le state dans Git.\n\nUn changement manuel crée potentiellement une dérive : inspectez le prochain plan puis décidez explicitement de rendre la configuration conforme ou restaurer l'état voulu. Testez restauration de state et procédures de reprise ; le verrou ne doit pas être forcé si une autre opération est encore active.\n\n[Référence](https://developer.hashicorp.com/terraform/language/state/locking)",
          example:
            'Le verrou du backend empêche deux apply concurrents sur le même état. Il ne protège pas deux configurations distinctes qui pilotent la même ressource : attribuez un propriétaire unique et vérifiez le plan.',
        },
        {
          id: 'dv-9',
          question:
            "Comment articulez-vous Logs structurés, Métriques et Traces distribuées (les 3 piliers de l'observabilité) ?",
          i18n: {
            en: {
              question:
                'How do structured Logs, Metrics, and Distributed Traces complement each other?',
            },
          },
          answer:
            "Les métriques agrègent les mesures pour suivre latence, trafic, erreurs et saturation. Les logs structurés donnent le contexte d'un événement. Les traces relient les spans à travers services par propagation de contexte. Les trois signaux se complètent.",
          deepDive:
            "## Relier un symptôme utilisateur à une cause\n\nLes métriques agrègent des valeurs (débit, erreurs, latence, saturation) pour suivre une tendance. Les traces relient des spans le long d'une requête avec propagation de contexte ; les logs structurés fournissent les événements détaillés et contexte. Une alerte p99 de paiement peut conduire à des traces lentes, puis à un span JDBC ou HTTP et aux logs corrélés. Une trace seule peut manquer des événements si la propagation/échantillonnage est incomplet.\n\nChoisissez des labels métriques bornés (route modèle, statut) plutôt que `userId` ou URL brute de millions d'utilisateurs. Les données sensibles et secrets ne doivent pas partir dans la télémétrie, y compris les headers. Définissez SLI/SLO et alertes sur symptômes actionnables ; un taux CPU élevé sans impact ni saturation n'est pas nécessairement une panne. Échantillonnez selon budget et besoins de diagnostic.\n\nTestez qu'une requête traversant deux services conserve son contexte et qu'une erreur cohérente peut être retrouvée sans accéder à des informations privées inutiles. Vérifiez que la télémétrie continue à fonctionner pendant une panne, sans être un point bloquant du parcours principal.\n\n[Référence](https://opentelemetry.io/docs/concepts/signals/)",
          example:
            'Une alerte de latence conduit à une trace lente puis aux logs corrélés et au plan SQL concerné.',
        },
        {
          id: 'dv-v8-alerting',
          question:
            'Une API respecte encore son SLO mensuel mais son taux d’erreur monte : comment déclencher une alerte utile ?',
          i18n: {
            en: {
              question:
                'An API still meets its monthly SLO but its error rate is rising: how can you trigger an actionable alert?',
            },
          },
          answer:
            'Calculez la vitesse de consommation du budget d’erreur (burn rate) : taux d’échecs observé divisé par le taux toléré. Combinez plusieurs fenêtres et seuils pour détecter les pannes rapides comme les dérives durables. Réservez les alertes d’astreinte aux situations qui demandent une intervention immédiate.',
          example:
            'Avec un SLO de succès de 99,9 %, 1 % d’échecs donne une vitesse de consommation de 10 fois le budget normal. Comparez ce taux sur une fenêtre longue et une courte avant de déclencher une alerte.',
          deepDive:
            '## Une alerte doit déclencher une action\n\nUn seuil fixe sur la CPU n’indique pas forcément un problème pour l’utilisateur. Pour un SLO de 99,9 % de requêtes réussies, la fraction d’échecs tolérée est 0,001 ; si la fraction observée vaut 0,01, le burn rate vaut 10. Une mesure courte peut fluctuer fortement, surtout pour un service peu sollicité. Une mesure longue représente mieux la consommation prolongée mais peut retarder la détection ou continuer à signaler une panne déjà résolue.\n\nCombinez deux fenêtres : une suffisamment longue pour que la consommation soit significative, une courte pour vérifier que le problème se poursuit. Dans une politique à plusieurs niveaux, une consommation très rapide déclenche l’astreinte, tandis qu’une dérive lente peut créer un ticket. Les seuils doivent dépendre du SLO, de la fenêtre et du trafic réel. N’appliquez pas mécaniquement une valeur conçue pour une application à fort débit à une tâche peu fréquente.\n\nReliez chaque alerte à un tableau de bord, un responsable et une procédure. Testez la règle avec une période sans trafic, une pointe brève, une panne durable et un retour à la normale. Vérifiez que la métrique mesure bien les requêtes éligibles et que les erreurs avant l’application ne sont pas invisibles.\n\n[Référence](https://sre.google/workbook/alerting-on-slos/)',
        },
        {
          id: 'dv-v8-postmortem',
          question:
            'Après un incident de production, comment conduire un post-mortem qui améliore réellement la fiabilité ?',
          i18n: {
            en: {
              question:
                'After a production incident, how do you run a postmortem that actually improves reliability?',
            },
          },
          answer:
            'Reconstituez les faits, l’impact utilisateur, la détection, les décisions et les facteurs contributifs, sans chercher un coupable. Proposez des actions vérifiables qui réduisent le risque ou accélèrent la détection et la reprise. Attribuez un responsable et une échéance, puis vérifiez la réalisation et l’efficacité.',
          example:
            'Une limite de connexions mal dimensionnée a amplifié un ralentissement. L’équipe ajoute un test de saturation, une alerte sur l’attente du pool et un runbook de mitigation, avec responsables et suivi.',
          deepDive:
            '## Passer de la chronologie à des actions vérifiables\n\nUne fois le service stabilisé, rassemblez les traces, métriques, événements de déploiement et décisions réellement observés. Distinguez l’heure de début de l’impact, celle de détection, celle de mitigation et celle de retour à un parcours utilisateur fonctionnel. Documentez la durée et le périmètre connus ; indiquez explicitement ce que vous ne savez pas. Une hypothèse plausible peut orienter une investigation mais n’est pas encore une cause établie.\n\nÉvitez de conclure par « erreur humaine ». Demandez pourquoi une action semblait raisonnable avec les informations disponibles et quels garde-fous manquaient. En cas de saturation, par exemple, le timeout d’un appel aval, les tentatives répétées et la taille d’une file peuvent se renforcer. Il peut y avoir plusieurs facteurs contributifs.\n\nClassez les actions selon leur effet : empêcher une classe d’incidents, détecter plus tôt, limiter l’impact ou restaurer plus vite. Remplacer une recommandation vague comme « surveiller davantage » par une alerte testable avec un seuil fondé sur le service. Affectez les actions à des responsables, planifiez leur validation et examinez les retards. Le document seul ne réduit aucun risque si les correctifs ne sont pas réalisés.\n\n[Référence](https://sre.google/sre-book/postmortem-culture/)',
        },
      ],
    },
  ],
};
