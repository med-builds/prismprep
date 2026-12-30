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
      title: 'Linux & Diagnostic Système',
      i18n: {
        en: {
          title: 'Linux & System Troubleshooting',
        },
      },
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
      title: 'Conteneurs, Kubernetes & Déploiement',
      i18n: {
        en: {
          title: 'Containers, Kubernetes & Deployment',
        },
      },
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
      title: 'Cloud, CI/CD, IaC & Observabilité',
      i18n: {
        en: {
          title: 'Cloud, CI/CD, IaC & Observability',
        },
      },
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
      ],
    },
  ],
};
