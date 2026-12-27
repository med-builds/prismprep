import type { InterviewCategory } from '@core/models/interview.models';

export const cloudCategory: InterviewCategory = {
  "id": "cloud",
  "title": "Cloud",
  "color": "background: var(--color-info); color: white",
  "description": "AWS, Azure, concepts cloud, serverless",
  "sections": [
    {
      "id": "cloud-fondamentaux",
      "title": "Fondamentaux Cloud",
      "questions": [
        {
          "id": "cloud-1",
          "question": "Qui gère quoi dans un service IaaS, PaaS ou SaaS ?",
          "answer": "Dans un IaaS, le fournisseur expose notamment des ressources de calcul, réseau et stockage ; le client gère généralement le système invité et son application. Le PaaS gère davantage de la plateforme d’exécution. Le SaaS fournit une application consommable dont le client configure l’usage et les accès.",
          "deepDive": "Les frontières exactes dépendent du service et du contrat, notamment pour sauvegardes, mises à jour et sécurité. Choisir un service plus géré diminue certaines tâches d’exploitation mais impose des contraintes. L’identité, la classification des données et les permissions restent à examiner dans chaque modèle.\n\nSource : [Documentation de référence](https://csrc.nist.gov/pubs/sp/800/145/final)"
        },
        {
          "id": "cloud-2",
          "question": "Quels services AWS associer à une application web classique et pourquoi ?",
          "answer": "Je pars des besoins : EC2 pour des VM, ECS ou EKS pour des conteneurs gérés, Lambda pour certaines fonctions événementielles, RDS pour une base relationnelle gérée, S3 pour le stockage objet. VPC définit l’isolation réseau, IAM les permissions et CloudWatch la télémétrie selon la solution.",
          "deepDive": "Je ne sélectionne pas tous ces services par défaut. Une petite API peut se contenter d’un service de calcul et d’une base gérée. Le volume, les contraintes de réseau, les sauvegardes, le niveau de disponibilité et le coût réel orientent le choix. S3 n’est pas un système de fichiers POSIX généraliste.\n\nSource : [Documentation de référence](https://docs.aws.amazon.com/whitepapers/latest/aws-overview/amazon-web-services-cloud-platform.html)"
        },
        {
          "id": "cloud-3",
          "question": "Comment répartir une application pour résister à la perte d’une zone de disponibilité ?",
          "answer": "Une région AWS est une zone géographique qui contient plusieurs Availability Zones. Chaque zone constitue un domaine d’infrastructure séparé au sein de cette région. Je répartis les instances et les dépendances compatibles entre plusieurs zones et vérifie que le routage et la base supportent la perte d’une zone.",
          "deepDive": "Une réplication multi-AZ ne couvre pas automatiquement une panne régionale. Pour un besoin multi-région, je définis séparément les délais de restauration et les pertes de données acceptables, puis teste la bascule. Les emplacements disponibles diffèrent selon les services.\n\nSource : [Documentation de référence](https://docs.aws.amazon.com/global-infrastructure/latest/regions/aws-regions-availability-zones.html)"
        },
        {
          "id": "cloud-4",
          "question": "Comment choisir une métrique pour dimensionner automatiquement un service ?",
          "answer": "L’autoscaling ajuste la capacité selon une politique et des limites définies. Je choisis un signal corrélé à la saturation : CPU pour un traitement CPU-bound, requêtes par instance pour une API, profondeur ou âge de file pour des workers. Je mesure le délai nécessaire pour rendre une nouvelle instance prête.",
          "deepDive": "Je fixe un minimum, un maximum et des garde-fous pour éviter les oscillations et la facture inattendue. Ajouter des instances ne résout pas une base saturée ou un verrou partagé. Je protège aussi le service par des files bornées, des quotas ou un contrôle d’admission.\n\nSource : [Documentation de référence](https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html)",
          "example": "Si chaque worker traite durablement 10 tâches par seconde et que la file reçoit 35 tâches par seconde, quatre workers constituent un minimum théorique ; il faut mesurer la marge et le temps de démarrage."
        },
        {
          "id": "cloud-5",
          "question": "Quand choisir CloudFormation plutôt que Terraform pour une infrastructure AWS ?",
          "answer": "CloudFormation gère des stacks déclarées avec des ressources AWS et utilise les mécanismes natifs de la plateforme. Terraform utilise des providers et un état pour planifier les changements, et peut intégrer plusieurs fournisseurs dans une configuration. Le périmètre, les compétences de l’équipe et les intégrations existantes guident mon choix.",
          "deepDive": "Les deux demandent une gestion rigoureuse des changements ; je n’utilise pas deux moteurs pour piloter la même ressource sans stratégie de propriété. Terraform permet d’examiner un plan et CloudFormation des change sets. Je compare la couverture réelle des ressources et la facilité de migration.\n\nSource : [Documentation de référence](https://developer.hashicorp.com/terraform/intro/vs/cloudformation)"
        }
      ]
    },
    {
      "id": "cloud-serverless",
      "title": "Exécution, diffusion et sécurité",
      "questions": [
        {
          "id": "cloud-6",
          "question": "Quel type de traitement bénéficie d’une architecture serverless ?",
          "answer": "Le serverless déplace vers le fournisseur une partie importante de la gestion de capacité et d’exécution. Une fonction déclenchée par un événement est utile pour des traitements irréguliers, comme une miniature après upload. Elle peut être facturée selon les invocations et ressources consommées suivant le service.",
          "deepDive": "Serverless ne signifie pas absence de serveurs ou de limites. Je vérifie temps d’exécution, taille des événements, concurrence, réseau et garanties de livraison. Un consommateur doit gérer les éventuels doublons. Une charge constante peut avoir un coût différent d’un service à capacité réservée.\n\nSource : [Documentation de référence](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html)"
        },
        {
          "id": "cloud-7",
          "question": "Pourquoi la première invocation d’une fonction peut-elle être plus lente ?",
          "answer": "Un cold start peut nécessiter la création d’un environnement d’exécution, le chargement du runtime, des dépendances et l’initialisation de l’application avant son handler. Lorsqu’un environnement est réutilisé, ce travail n’est pas toujours nécessaire. La fréquence dépend notamment de la charge, du runtime et de la configuration.",
          "deepDive": "Je mesure les durées d’initialisation et la latence utilisateur séparément. Réduire l’initialisation ou la taille des dépendances peut aider ; une capacité préinitialisée, si elle est disponible, a un coût et ne supprime pas tous les risques. Je ne suppose pas une durée fixe de cold start.\n\nSource : [Documentation de référence](https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtime-environment.html)",
          "example": "Deux invocations identiques peuvent avoir des latences différentes si l’une doit initialiser l’environnement et l’autre réutilise un processus disponible. Comparer les mesures, pas une durée supposée."
        },
        {
          "id": "cloud-8",
          "question": "Comment choisir entre fonctions serverless et conteneurs pour une API ?",
          "answer": "Pour une activité événementielle ou irrégulière, je considère une fonction gérée si les limites du service conviennent. Pour un processus long, une connexion persistante ou des besoins personnalisés d’exécution, un service conteneurisé peut être mieux adapté. Le choix dépend des contraintes plutôt que d’une opposition entre technologies.",
          "deepDive": "Certaines plateformes serverless exécutent directement des images de conteneurs. La différence pertinente est le modèle d’exécution : durée, concurrence, démarrage, persistance et facturation. Je compare les coûts sur une charge représentative et les besoins opérationnels réels.\n\nSource : [Documentation de référence](https://docs.aws.amazon.com/decision-guides/latest/decision-guides/fargate-or-lambda.html)"
        },
        {
          "id": "cloud-9",
          "question": "Comment accélérer la livraison d’images avec un CDN sans exposer du contenu privé ?",
          "answer": "Un CDN sert des contenus depuis des points de présence proches des utilisateurs. Pour les images publiques versionnées, je définis des règles de cache adaptées et laisse les URL changer quand le contenu évolue. Pour les objets privés, je contrôle l’accès à l’origine et applique le mécanisme d’autorisation du CDN.",
          "deepDive": "La clé de cache doit tenir compte des dimensions nécessaires, par exemple certaines variantes de représentation. Une réponse personnalisée mise en cache sous une clé partagée peut divulguer des données. Invalidation, expiration, revalidation et contrôle d’accès résolvent des problèmes différents.\n\nSource : [Documentation de référence](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html)"
        },
        {
          "id": "cloud-10",
          "question": "Quels choix rendent une application réellement adaptée à un environnement cloud ?",
          "answer": "Une application cloud-native peut être déployée et exploitée de façon reproductible, observée et adaptée aux pannes ou variations de charge. Je rends configuration et dépendances explicites, sépare les ressources persistantes du cycle de vie des instances et automatise la livraison. L’architecture doit rester adaptée à la taille du produit.",
          "deepDive": "Le cloud-native n’exige ni Kubernetes ni découpage systématique en microservices. Un monolithe stateless avec une base gérée peut être un choix efficace. J’introduis des composants distribués lorsque le besoin de disponibilité, d’échelle ou d’autonomie justifie leur complexité.\n\nSource : [Documentation de référence](https://github.com/cncf/toc/blob/main/DEFINITION.md)"
        },
        {
          "id": "cloud-11",
          "question": "Comment donner à une application AWS accès à un seul bucket sans clé permanente ?",
          "answer": "IAM permet de définir des identités, rôles et politiques d’autorisation. Pour une application exécutée sur AWS, je privilégie un rôle adapté à sa plateforme avec des identifiants temporaires. Je limite les actions et les ressources au bucket et aux objets nécessaires, selon le besoin de lecture ou d’écriture.",
          "deepDive": "L’authentification établit l’identité ; les politiques d’autorisation déterminent les actions. Un refus explicite prévaut sur une permission selon l’évaluation IAM. Je vérifie les politiques d’identité et de ressource ainsi que les éventuelles limites d’organisation ou de session avant d’élargir les droits.\n\nSource : [Documentation de référence](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html)"
        },
        {
          "id": "cloud-12",
          "question": "Quels services Azure choisir pour héberger une API et une base relationnelle ?",
          "answer": "Je considère App Service pour une application web gérée, Azure Container Apps pour des conteneurs selon le modèle d’exécution souhaité, ou des VM si le système doit être contrôlé. Azure SQL Database est une option pour SQL Server géré ; Azure Database for PostgreSQL convient à une application PostgreSQL. Blob Storage couvre le stockage objet.",
          "deepDive": "Les identités managées aident à accéder aux services compatibles sans secret d’application permanent ; Azure Monitor centralise des signaux selon la configuration. Je vérifie la compatibilité du moteur de base, les régions et les exigences réseau avant de comparer coûts et exploitation.\n\nSource : [Documentation de référence](https://learn.microsoft.com/en-us/azure/architecture/guide/technology-choices/compute-decision-tree)"
        }
      ]
    }
  ]
};
