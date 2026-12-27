import type { InterviewCategory } from '@core/models/interview.models';

export const devopsCategory: InterviewCategory = {
  id: 'devops',
  title: 'DevOps, Cloud & Linux',
  color: 'background: var(--mat-sys-secondary); color: var(--mat-sys-on-secondary)',
  description: 'Docker, Kubernetes, CI/CD, IaC, observabilité, Cloud et Linux',
  i18n: {
    en: {
      title: 'DevOps, Cloud & Linux',
      description: 'Docker, Kubernetes, CI/CD, IaC, observability, Cloud architecture, and Linux',
    },
  },
  sections: [
    {
      id: 'dv-containers-k8s',
      title: 'Conteneurs & Kubernetes',
      i18n: { en: { title: 'Containers & Kubernetes' } },
      questions: [
        {
          id: 'dv-2',
          question: 'Comment fonctionnent les conteneurs Docker par rapport aux machines virtuelles et comment optimiser un Dockerfile ?',
          i18n: { en: { question: 'How do Docker containers differ from VMs and how do you optimize a Dockerfile?' } },
          answer:
            'Une VM virtualise le matériel complet avec un système d\'exploitation invité entier (démarrage en dizaines de secondes, plusieurs Go). Un **conteneur** partage le noyau Linux de l\'hôte et isole ses processus via les **namespaces** (PID, réseau, fichiers) et limite ses ressources via les **cgroups** (démarrage en millisecondes).\n\nPour un Dockerfile propre en production : utilisez un **multi-stage build** (compiler dans une image SDK, copier uniquement le binaire/dist dans une image `distroless` ou `alpine`), ordonnez les couches des moins fréquemment modifiées (`package.json`) vers le code source pour maximiser le cache, et exécutez le conteneur sous un **utilisateur non-root**.',
          code: `FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM gcr.io/distroless/nodejs22-debian12
USER nonroot
COPY --from=build /app/dist /app/dist
CMD ["/app/dist/server.js"]`,
          language: 'dockerfile',
          deepDive: `# Sécurité et taille d'image

Ajoutez un \`.dockerignore\` excluant \`.git\`, \`node_modules\` et \`.env\`, figez les tags d'images (idéalement par digest SHA256) et scannez les images en CI avec Trivy ou Grype avant push.`,
        },
        {
          id: 'dv-4',
          question: 'Quels sont les objets clés de Kubernetes (Pod, Deployment, Service, Ingress) et comment assure-t-il l\'auto-réparation ?',
          i18n: { en: { question: 'What are the core Kubernetes objects (Pod, Deployment, Service, Ingress) and how does self-healing work?' } },
          answer:
            'Kubernetes maintient en continu l\'état réel du cluster aligné sur l\'état désiré déclaré en YAML :\n\n- **Pod** : plus petite unité déployable (1 ou plusieurs conteneurs partageant réseau et volumes), éphémère.\n- **Deployment** : gère un `ReplicaSet`, les mises à jour progressives (*rolling updates*) et le rollback.\n- **Service** : adresse IP/DNS interne stable qui équilibre la charge vers les Pods sains sélectionnés par labels.\n- **Ingress / Gateway API** : expose le trafic HTTP/HTTPS externe (TLS, routage par hôte/chemin).\n\nDéfinissez toujours des `requests` et `limits` CPU/mémoire ainsi que des probes `liveness`/`readiness` pour que le scheduler place et redémarre les Pods correctement.',
          deepDive: `# \`requests\` vs \`limits\` et OOMKilled

- **\`requests\`** : ressources garanties utilisées par le scheduler pour placer le Pod.
- **\`limits\`** : plafond dur. Dépasser la limite CPU provoque du *throttling* ; dépasser la limite mémoire tue immédiatement le conteneur (\`OOMKilled\`, exit code 137).`,
        },
        {
          id: 'dv-6',
          question: 'Comment choisir entre Rolling Update, Blue/Green et Canary pour déployer sans interruption ?',
          i18n: { en: { question: 'How do you choose between Rolling Update, Blue/Green, and Canary deployments?' } },
          answer:
            '- **Rolling Update** : remplace progressivement les instances une par une. Peu coûteux en infrastructure, mais deux versions cohabitent brièvement (les migrations SQL doivent donc être **rétrocompatibles**).\n- **Blue/Green** : maintient deux environnements identiques et bascule 100 % du trafic au load balancer ; rollback quasi instantané, mais double temporairement le coût infra.\n- **Canary** : expose la nouvelle version à 1–5 % du trafic réel en surveillant latence et taux d\'erreur avant de généraliser ; le plus sûr pour les services critiques.\n\nCouplez cela à des **Feature Flags** pour découpler le *déploiement technique* de l\'*activation produit*.',
          deepDive: `# Migrations de base de données sans coupure (Expand & Contract)

Pour renommer ou supprimer une colonne sans downtime :
1. **Expand** : ajoutez la nouvelle colonne nullable et écrivez dans les deux colonnes.
2. **Backfill** : migrez les anciennes lignes par lots.
3. **Switch** : passez les lectures sur la nouvelle colonne.
4. **Contract** : supprimez l'ancienne colonne dans un déploiement ultérieur.`,
        },
      ],
    },
    {
      id: 'dv-cloud-iac-obs',
      title: 'Cloud, CI/CD, IaC & Observabilité',
      i18n: { en: { title: 'Cloud, CI/CD, IaC & Observability' } },
      questions: [
        {
          id: 'dv-8',
          question: 'Qu\'apporte l\'Infrastructure as Code (Terraform / OpenTofu) et comment gérer l\'état (state) en équipe ?',
          i18n: { en: { question: 'What benefits does Infrastructure as Code (Terraform/OpenTofu) bring and how do you manage state in a team?' } },
          answer:
            'L\'**IaC** décrit l\'infrastructure (réseau, bases, IAM, clusters) dans des fichiers déclaratifs versionnés dans Git, revus en Pull Request et reproductibles entre dev, staging et production — éliminant la dérive manuelle (*configuration drift*).\n\nEn équipe, ne stockez jamais `terraform.tfstate` sur un poste local : placez-le dans un **backend distant chiffré** (ex. S3 + verrouillage d\'état) afin d\'éviter deux `apply` concurrents, et découpez le state par environnement et domaine (réseau vs applicatif) pour limiter le rayon d\'impact (*blast radius*).',
          deepDive: `# Sécurité IAM et principe du moindre privilège

En AWS/GCP/Azure, n'utilisez jamais de clés d'accès statiques longue durée dans la CI : utilisez **OIDC (Workload Identity Federation)** pour obtenir des jetons temporaires scopés exactement aux ressources du pipeline.`,
        },
        {
          id: 'cloud-8',
          question: 'Comment arbitrer entre Serverless (Functions/Cloud Run) et conteneurs managés / Kubernetes ?',
          i18n: { en: { question: 'How do you choose between Serverless (Functions/Cloud Run) and managed containers or Kubernetes?' } },
          answer:
            '- **Serverless / Scale-to-zero (Lambda, Cloud Run)** : facturation à l\'usage, zéro gestion de nœuds, autoscaling instantané. Excellent pour les workloads événementiels (webhooks, traitement d\'images, tâches planifiées) ou à trafic sporadique. Contraintes : *cold starts*, durée maximale d\'exécution, et facture parfois plus élevée à trafic constant élevé.\n- **Conteneurs permanents (ECS, GKE/Kubernetes)** : prévisibilité de latence (pas de cold start), contrôle fin du réseau, connexions persistantes (WebSockets) et meilleur coût à charge soutenue.\n\nÉvitez de déployer un cluster Kubernetes auto-géré pour une équipe de 4 personnes : un PaaS conteneurisé managé (Cloud Run, ECS Fargate) offre 90 % des bénéfices pour une fraction de la charge opérationnelle.',
          deepDive: `# Réduire les Cold Starts en Serverless

Si une fonction critique subit des cold starts : réduisez la taille du bundle, évitez d'initialiser de lourds ORM à froid, réutilisez les clients HTTP/DB en dehors du handler, ou configurez 1 instance minimale chaude (*min instances* / *provisioned concurrency*).`,
        },
        {
          id: 'dv-9',
          question: 'Comment articulez-vous Logs structurés, Métriques et Traces distribuées (les 3 piliers de l\'observabilité) ?',
          i18n: { en: { question: 'How do structured Logs, Metrics, and Distributed Traces complement each other?' } },
          answer:
            '- **Métriques** (Prometheus, Datadog) : agrégats numériques légers dans le temps pour l\'alerting et les dashboards — suivez les **Golden Signals** (Latence p95/p99, Trafic, Taux d\'erreurs, Saturation).\n- **Logs structurés (JSON)** : contexte détaillé d\'un événement précis (avec `trace_id`, `request_id`, jamais de PII ni de tokens).\n- **Traces distribuées (OpenTelemetry)** : reconstituent le trajet complet d\'une requête à travers API Gateway, microservices et requêtes SQL pour localiser instantanément quel maillon explique une latence p99.\n\n**Workflow incident** : une alerte sur métrique prévient, la trace pointe le service/span lent, les logs corrélés par `trace_id` révèlent la cause exacte.',
          deepDive: `# Alerting utile (éviter l'alert fatigue)

Alertez sur les **symptômes visibles par l'utilisateur** (SLO / taux de 5xx / latence p99 dégradée) plutôt que sur des causes bruyantes (CPU à 80 % pendant un batch nocturne). Chaque alerte qui réveille quelqu'un doit être actionnable.`,
        },
      ],
    },
    {
      id: 'dv-linux',
      title: 'Linux & Diagnostic Système',
      i18n: { en: { title: 'Linux & System Troubleshooting' } },
      questions: [
        {
          id: 'linux-2',
          question: 'Comment fonctionnent les permissions Linux (chmod, chown) et les processus/signaux (SIGTERM vs SIGKILL) ?',
          i18n: { en: { question: 'How do Linux file permissions and process signals (SIGTERM vs SIGKILL) work?' } },
          answer:
            'Chaque fichier définit des droits lecture (`r=4`), écriture (`w=2`) et exécution (`x=1`) pour trois groupes : propriétaire, groupe, autres (`chmod 600 ~/.ssh/id_ed25519` pour une clé privée, `755` pour un exécutable).\n\nCôté processus, **`SIGTERM` (15)** demande un arrêt propre : l\'application intercepte le signal, cesse d\'accepter de nouvelles requêtes, termine celles en cours et ferme proprement ses connexions base de données (*graceful shutdown*). **`SIGKILL` (9)** tue le processus immédiatement au niveau noyau sans nettoyage — à n\'utiliser qu\'en dernier recours.',
          code: `# Vérifier quel processus écoute sur le port 8080 et l'arrêter proprement
ss -tulpn | grep 8080
kill -TERM <pid>`,
          language: 'bash',
          deepDive: `# Graceful shutdown dans Docker / Kubernetes

Si votre conteneur lance l'application via un shell (\`CMD "node server.js"\`), \`/bin/sh\` reçoit \`SIGTERM\` en PID 1 et ne le transmet pas toujours à l'enfant, provoquant un \`SIGKILL\` brutal après 30 s. Utilisez toujours la forme exec JSON (\`CMD ["node", "server.js"]\`).`,
        },
        {
          id: 'linux-6',
          question: 'Quelles commandes Linux utilisez-vous en priorité pour diagnostiquer un serveur lent ou un problème réseau ?',
          i18n: { en: { question: 'Which Linux commands do you reach for first when troubleshooting a slow server or network issue?' } },
          answer:
            '- **CPU / RAM / Charge** : `htop` (ou `top`), `free -h`, `vmstat 1`.\n- **Disque plein ou I/O saturé** : `df -h` (espace), `df -i` (inodes épuisés — panne classique !), `du -sh * | sort -h`.\n- **Réseau & ports** : `ss -tulpn` (ports ouverts), `curl -vI` (DNS, TLS, headers HTTP), `dig` (résolution DNS), `nc -zv host port` (connectivité TCP).\n- **Services & logs** : `journalctl -u mon-service -n 100 --no-pager` et `grep`/`rg`/`jq` pour filtrer rapidement les logs JSON.',
          code: `# Top 5 des endpoints en erreur 500 dans un log JSON nginx/app
jq -r 'select(.status >= 500) | .path' app.log | sort | uniq -c | sort -rn | head -5`,
          language: 'bash',
          deepDive: `# Pipeline Unix pour l'analyse de logs

Combiner \`grep\` / \`jq\`, \`sort\`, \`uniq -c\` et \`head\` permet d'isoler un pic d'erreurs ou une IP fautive en quelques secondes directement depuis un terminal SSH sans outil externe.`,
        },
        {
          id: 'linux-7',
          question: 'Quelles bonnes pratiques rendent un script Bash de CI/CD ou d\'exploitation sûr ?',
          i18n: { en: { question: 'What practices make a CI/CD or operations Bash script safe?' } },
          answer:
            'Commencez toujours par **`set -euo pipefail`** : `-e` arrête le script dès qu\'une commande échoue, `-u` interdit les variables non définies (évitant `rm -rf "$DIR/"` qui deviendrait `rm -rf /`), et `-o pipefail` propage les erreurs au milieu d\'un pipe.\n\nMettez **toutes les variables entre guillemets doubles** (`"$file"`), nettoyez les fichiers temporaires via `trap \'rm -rf "$tmp"\' EXIT`, passez vos scripts à **ShellCheck**, et basculez vers Python/Node dès que la logique dépasse ~50 lignes ou manipule du JSON complexe.',
          code: `#!/usr/bin/env bash
set -euo pipefail

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT`,
          language: 'bash',
          deepDive: `# Pourquoi \`set -e\` seul ne suffit pas

Sans \`set -o pipefail\`, une commande \`pg_dump db | gzip > backup.sql.gz\` renvoie \`0\` (succès) même si \`pg_dump\` échoue, produisant silencieusement une sauvegarde vide !`,
        },
      ],
    },
  ],
};