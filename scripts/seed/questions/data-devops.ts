import type { InterviewCategory } from '@core/models/interview.models';

export const devopsCategory: InterviewCategory = {
  "id": "devops",
  "title": "DevOps",
  "color": "background: var(--color-text-muted); color: white",
  "description": "Docker, CI/CD, Kubernetes, IaC",
  "sections": [
    {
      "id": "dv-conteneurs",
      "title": "Conteneurisation",
      "questions": [
        {
          "id": "dv-1",
          "question": "Comment transformer une application en image Docker reproductible ?",
          "answer": "Un Dockerfile décrit la construction d’une image contenant le code, les dépendances et les métadonnées nécessaires au lancement. Je sépare la construction de l’exécution avec des stages lorsque cela réduit la taille finale. Le conteneur est une instance de l’image, à laquelle on fournit configuration et volumes si nécessaire.",
          "deepDive": "Je privilégie une image de base vérifiée, une version identifiée précisément, un utilisateur non privilégié lorsque possible et un fichier .dockerignore adapté. Les secrets ne doivent pas être incorporés aux couches ; les mécanismes de secrets de build et d’exécution répondent à des besoins différents.\n\nSource : [Documentation de référence](https://docs.docker.com/build/building/multi-stage/)",
          "example": "Exemple : le premier stage compile un JAR avec un JDK ; le second copie uniquement le JAR et utilise un runtime adapté. Le build complet n’est pas embarqué dans l’image finale."
        },
        {
          "id": "dv-2",
          "question": "Quelle isolation apporte un conteneur par rapport à une machine virtuelle ?",
          "answer": "Sur Linux, un conteneur utilise des mécanismes du noyau hôte, notamment namespaces et cgroups, pour isoler des processus et contrôler leurs ressources. Une machine virtuelle fournit un système invité avec son propre noyau via un hyperviseur. Les conteneurs conviennent aux applications portables ; les VM permettent notamment des noyaux différents.",
          "deepDive": "Un conteneur n’est pas une frontière de sécurité équivalente dans toutes les configurations. Les capacités, montages et privilèges affectent cette isolation. Sur macOS ou Windows, Docker Desktop peut exécuter les conteneurs Linux dans un environnement Linux virtualisé.\n\nSource : [Documentation de référence](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/)"
        },
        {
          "id": "dv-3",
          "question": "Comment démarrer ensemble une API et sa base de données avec Compose ?",
          "answer": "Un fichier Compose décrit les services, leurs images, leurs réseaux et leurs volumes. L’API trouve généralement la base par son nom de service sur le réseau Compose. Je configure un volume pour les données et un contrôle de santé permettant de savoir quand la base accepte les connexions.",
          "deepDive": "Depends_on avec service_healthy peut attendre le résultat du healthcheck au démarrage, mais ne garantit pas que la base reste disponible. L’application doit gérer les pannes et reconnexions. Compose convient bien à l’intégration locale ; je n’expose pas inutilement le port de la base à l’hôte.\n\nSource : [Documentation de référence](https://docs.docker.com/compose/how-tos/startup-order/)",
          "example": "Si la base PostgreSQL du service db n’est pas encore prête, le healthcheck doit réussir avant le démarrage conditionnel du service api. Une panne ultérieure nécessite toujours une gestion côté application."
        },
        {
          "id": "dv-4",
          "question": "Comment Kubernetes maintient-il trois réplicas d’une API disponibles ?",
          "answer": "Un Deployment déclare l’état souhaité, notamment une image et un nombre de réplicas de Pods. Le contrôleur cherche à maintenir cet état malgré les suppressions ou pannes. Un Service fournit une adresse stable pour les Pods sélectionnés. Les readiness probes déterminent quand un Pod peut recevoir du trafic normal.",
          "deepDive": "La liveness probe peut déclencher un redémarrage lorsqu’un état irrécupérable est détecté ; la startup probe protège les démarrages longs. Trois réplicas ne garantissent pas la haute disponibilité s’ils partagent une même cause de panne. Je vérifie les ressources, la répartition et les dépendances.\n\nSource : [Documentation de référence](https://kubernetes.io/docs/concepts/workloads/pods/probes/)"
        }
      ]
    },
    {
      "id": "dv-pipeline",
      "title": "CI/CD & Déploiement",
      "questions": [
        {
          "id": "dv-5",
          "question": "Quels contrôles faut-il automatiser avant de livrer un changement ?",
          "answer": "Une CI valide chaque changement par des vérifications reproductibles : compilation, tests, analyse statique et contrôles adaptés à la sécurité. La livraison continue maintient un artefact déployable après validation ; le déploiement continu automatise également la mise en production des changements qui passent les contrôles.",
          "deepDive": "Je construis une fois un artefact identifié, puis le promeus entre environnements au lieu de reconstruire du code différent. Les secrets restent hors du dépôt. Les échecs sont visibles et le pipeline doit empêcher la promotion d’un artefact qui échoue aux contrôles requis.\n\nSource : [Documentation de référence](https://dora.dev/capabilities/continuous-delivery/)"
        },
        {
          "id": "dv-6",
          "question": "Comment choisir entre un rolling update, un canary et un blue-green ?",
          "answer": "Un rolling update remplace progressivement les instances. Un canary expose d’abord une petite part du trafic à la nouvelle version pour observer les résultats. Le blue-green conserve deux environnements et bascule le trafic vers le nouveau lorsqu’il est prêt. Je choisis selon le risque, les ressources et la facilité de retour arrière.",
          "deepDive": "Le retour à une ancienne image ne restaure pas une base de données modifiée de façon incompatible. Je prévois des migrations compatibles avec les versions coexistantes, des critères d’arrêt mesurables et une durée d’observation suffisante. Aucun mode de déploiement ne garantit à lui seul l’absence d’interruption.\n\nSource : [Documentation de référence](https://kubernetes.io/docs/concepts/workloads/management/)",
          "example": "Exemple indicatif : envoyer 5 % du trafic vers la nouvelle version, comparer son taux d’erreur et sa latence à la version stable, puis poursuivre ou arrêter selon les seuils définis."
        },
        {
          "id": "dv-7",
          "question": "Comment GitOps détecte-t-il et corrige-t-il un écart entre configuration et production ?",
          "answer": "GitOps décrit l’état souhaité de manière déclarative, versionnée et immuable. Un agent récupère la configuration approuvée puis compare l’état réel aux déclarations et tente de les réconcilier. La revue du changement et la réconciliation automatisée permettent de retracer ce qui doit être déployé.",
          "deepDive": "Une correction manuelle peut être remplacée par la réconciliation. Je documente les exceptions d’urgence et les réintègre ensuite dans l’état déclaré. GitOps ne signifie pas stocker des secrets en clair dans Git ; les accès et le mécanisme de gestion des secrets font partie du système.\n\nSource : [Documentation de référence](https://opengitops.dev/)"
        }
      ]
    },
    {
      "id": "dv-infra",
      "title": "Infrastructure & Observabilité",
      "questions": [
        {
          "id": "dv-8",
          "question": "Comment éviter qu’une modification d’infrastructure ne détruise une ressource importante ?",
          "answer": "Avec l’Infrastructure as Code, les ressources sont décrites dans un fichier versionné. Avant application, je génère un plan de changement, examine les créations, mises à jour, remplacements et suppressions, puis fais approuver les opérations sensibles. L’état et l’accès au moteur sont protégés.",
          "deepDive": "Un renommage de ressource dans la configuration peut être interprété comme une suppression et une création si le moteur ne connaît pas le déplacement. Je vérifie les références d’état et les mécanismes de migration d’identifiants. Un plan ancien doit être régénéré lorsque l’état réel a changé.\n\nSource : [Documentation de référence](https://developer.hashicorp.com/terraform/cli/commands/plan)"
        },
        {
          "id": "dv-9",
          "question": "Quels signaux permettent de détecter un incident avant de lire les logs ?",
          "answer": "Je surveille le trafic, la latence, le taux d’erreur et la saturation des ressources autour d’objectifs de service. Les métriques donnent une vue agrégée ; les logs structurés décrivent les événements et leur contexte. Les alertes doivent cibler un impact ou un risque actionnable plutôt que tous les seuils techniques.",
          "deepDive": "Une moyenne de latence peut cacher des requêtes très lentes ; j’observe aussi des quantiles ou histogrammes adaptés. Je relie les événements à un identifiant de requête, limite la cardinalité des métriques et évite les données sensibles dans les logs. Les traces complètent l’analyse interservices.\n\nSource : [Documentation de référence](https://sre.google/sre-book/monitoring-distributed-systems/)"
        },
        {
          "id": "dv-10",
          "question": "Comment suivre une requête lente traversant plusieurs services ?",
          "answer": "Le tracing distribué représente une requête par une trace composée de spans décrivant les opérations, leurs durées et leurs relations. Un contexte propagé entre services permet de reconstituer le chemin et de localiser une attente. J’instrumente les appels réseau, la base et les opérations significatives.",
          "deepDive": "Le standard W3C Trace Context définit notamment traceparent ; OpenTelemetry fournit des API et SDK pour générer et exporter la télémétrie. L’échantillonnage limite le coût mais peut manquer des incidents rares. Je contrôle les attributs pour éviter de collecter des informations personnelles ou des secrets.\n\nSource : [Documentation de référence](https://opentelemetry.io/docs/concepts/signals/traces/)",
          "example": "Une trace de 900 ms peut montrer 750 ms dans un appel SQL. Les spans parents et enfants pouvant se chevaucher, on n’additionne pas systématiquement toutes leurs durées."
        }
      ]
    }
  ]
};
