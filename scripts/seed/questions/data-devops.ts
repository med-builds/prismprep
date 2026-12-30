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
          code: "# Vérifier quel processus écoute sur le port 8080 et l'arrêter proprement\nss -tulpn | grep 8080\nkill -TERM <pid>",
          language: 'bash',
          deepDive:
            "Vérifiez PID et propriétaire avant d'envoyer un signal, privilégiez le gestionnaire de services. Un processus en attente noyau non interruptible peut ne pas disparaître immédiatement.",
          example:
            'chmod 600 protège une clé privée ; un service recevant SIGTERM termine les requêtes en cours selon son délai.',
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
            "Comparez charge CPU et I/O wait, espace et inodes, ports locaux et connectivité. Une commande de diagnostic n'est pas une preuve de cause sans contexte.",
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
            'Testez chemin avec espaces, variable absente et commande retournant un code non nul attendu. Évitez de lancer des suppressions sans vérification du chemin.',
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
            'Évitez de copier les secrets du build, épinglez des images de confiance et votre version de runtime. Ne passez -DskipTests que si la même révision a déjà franchi une CI bloquante. Vérifiez le contenu et l’utilisateur de l’image finale.',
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
            'EXPOSE documente un port mais ne le publie pas. Évitez de mettre les credentials dans les layers et limitez les ports exposés.',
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
            "Pod est l'unité d'exécution ; Deployment gère les réplicas et rollouts ; Service fournit un accès réseau stable ; Ingress/Gateway nécessite un contrôleur approprié pour router. Le scheduler utilise requests pour le placement. Limits CPU et mémoire bornent les usages selon les mécanismes du noyau.",
          deepDive:
            'CPU limit peut provoquer throttling ; une limite mémoire peut mener à OOMKilled. Startup probe protège les démarrages lents avant les autres probes.',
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
            'Vérifiez la période de démarrage, OOMKilled, image et montages sans imprimer les secrets. Corrigez la cause et surveillez rollouts.',
        },
        {
          id: 'dv-6',
          question:
            'Comment choisir entre Rolling Update, Blue/Green et Canary pour déployer sans interruption ?',
          i18n: {
            en: {
              question:
                'How do you choose between Rolling Update, Blue/Green, and Canary deployments?',
            },
          },
          answer:
            'Rolling Update remplace progressivement les réplicas ; Blue/Green sépare deux environnements et bascule le trafic ; Canary expose un sous-ensemble puis élargit selon les mesures. Le choix dépend de capacité, risque, compatibilité DB et possibilité de restauration.',
          deepDive:
            "Prévoyez des critères d'arrêt et rollback, des migrations expand/contract et vérifiez que le rollback applicatif demeure compatible avec le schéma.",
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
            'Pratiquez le plan en staging avec migrations expand/contract. Un retour à la version précédente ne restaure pas automatiquement les données ni les effets déjà produits.',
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
            "Séparez build et promotion. Une régression doit empêcher la promotion et générer un diagnostic ; ne reconstruisez pas un artefact différent selon l'environnement.",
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
            "IaC décrit les ressources et permet de planifier les modifications versionnées. L'état Terraform/OpenTofu associe la configuration aux ressources réelles ; un backend distant avec contrôles d'accès, chiffrement et verrouillage selon le backend réduit les risques de conflits. La dérive manuelle reste possible.",
          deepDive:
            'Ne versionnez pas un state contenant des secrets dans Git. Séparez les périmètres et environnements, utilisez des permissions limitées et des identités courtes pour les pipelines.',
          example:
            'Deux changements réseau concurrents sont évités par verrouillage du state ; la CI présente le plan avant apply.',
        },
        {
          id: 'cloud-8',
          question:
            'Comment arbitrer entre Serverless (Functions/Cloud Run) et conteneurs managés / Kubernetes ?',
          i18n: {
            en: {
              question:
                'How do you choose between Serverless (Functions/Cloud Run) and managed containers or Kubernetes?',
            },
          },
          answer:
            "Les services managés peuvent réduire la gestion des nœuds et s'adresser au trafic élastique. Le scale-to-zero peut avoir des démarrages à froid et limites de durée ; des conteneurs permanents offrent souvent une latence plus prévisible mais un coût fixe. Comparez capacités réseau et prix pour la charge réelle.",
          deepDive:
            'Cloud Run et certaines plateformes serverless supportent des connexions persistantes sous contraintes. Mesurez cold start, simultanéité, coûts et exploitation au lieu de choisir un produit par défaut.',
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
            "L'échantillonnage et la propagation peuvent laisser des trous. Évitez les secrets et la cardinalité non bornée des métriques ; alertez sur les SLO et symptômes actionnables.",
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
            'Une relance peut masquer un test instable. Collectez les logs utiles, corrigez la cause et ajoutez une vérification qui échoue avant le correctif. N’imprimez pas les secrets du pipeline.',
        },
      ],
    },
  ],
};
