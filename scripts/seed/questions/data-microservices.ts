import type { InterviewCategory } from '@core/models/interview.models';

export const microservicesCategory: InterviewCategory = {
  "id": "microservices",
  "title": "Microservices",
  "color": "background: var(--color-info); color: white",
  "description": "Architecture, patterns, résilience",
  "sections": [
    {
      "id": "ms-base",
      "title": "Fondamentaux",
      "questions": [
        {
          "id": "ms-1",
          "question": "Qu’est-ce qui caractérise un microservice indépendamment de sa taille ?",
          "answer": "Un microservice encapsule une capacité métier avec un contrat explicite et peut être développé, déployé et exploité de manière suffisamment indépendante. Il communique avec d’autres services par des interfaces réseau ou événements. La taille en lignes de code n’est pas son critère principal. Je cherche une frontière qui réduit la coordination, plutôt qu’un service par table ou entité.",
          "deepDive": "Un découpage en processus qui partagent un schéma, doivent toujours être déployés ensemble et appellent mutuellement leurs règles internes peut créer un monolithe distribué. Une bonne frontière respecte les responsabilités, les données et l’équipe qui les maintient. Les services impliquent des coûts de compatibilité, de latence et d’exploitation.\n\nSource : [Documentation de référence](https://martinfowler.com/articles/microservices.html)"
        },
        {
          "id": "ms-2",
          "question": "Quels compromis faut-il comparer entre monolithe modulaire et microservices ?",
          "answer": "Un monolithe modulaire peut offrir des transactions locales, des appels simples et un déploiement facile. Les microservices peuvent permettre des déploiements et une évolution indépendants, mais ajoutent latence réseau, pannes partielles, gestion de contrats et observabilité distribuée. Je compare les contraintes réelles de l’équipe, la charge et les dépendances de données plutôt que supposer qu’un microservice est toujours plus moderne.",
          "deepDive": "Une application avec une petite équipe et des invariants forts bénéficie souvent d’un processus unique. Si une capacité doit évoluer sous des contraintes très différentes et possède une frontière autonome, la séparation peut être rentable. Les coûts supplémentaires doivent être évalués même si les serveurs sont peu coûteux.\n\nSource : [Documentation de référence](https://martinfowler.com/articles/microservice-trade-offs.html)"
        },
        {
          "id": "ms-3",
          "question": "Quels signaux justifient l’extraction d’un module en microservice ?",
          "answer": "Je cherche un problème observé : déploiements bloqués par des dépendances organisationnelles, capacité à dimensionner indépendamment, besoins d’isolation ou évolution autonome. J’évalue d’abord si la modularisation du monolithe suffit. Si l’extraction apporte un avantage mesurable, je définis un contrat, la propriété des données et une stratégie de migration graduelle avec retour arrière.",
          "deepDive": "Un module de recherche soumis à une charge spécifique peut être un bon candidat si son contrat de lecture et sa synchronisation sont clairs. Un module dont toutes les opérations requièrent une transaction avec plusieurs autres modules est moins autonome. La migration devrait mesurer délai de livraison, latence, incidents et coût total.\n\nSource : [Documentation de référence](https://martinfowler.com/bliki/MonolithFirst.html)"
        }
      ]
    },
    {
      "id": "ms-comm",
      "title": "Communication",
      "questions": [
        {
          "id": "ms-4",
          "question": "Quand utiliser une communication synchrone ou asynchrone entre services ?",
          "answer": "Un appel synchrone convient lorsque l’appelant a besoin d’un résultat immédiat pour poursuivre, au coût d’une dépendance temporelle et d’une latence supplémentaires. Un message asynchrone découple le rythme des services mais nécessite de définir livraison, ordre, répétitions et suivi du résultat. Je choisis selon le besoin métier, pas selon un protocole à la mode.",
          "deepDive": "Un paiement autorisé pendant le checkout peut nécessiter une réponse avant confirmation ; envoyer un email de confirmation peut être asynchrone. Les appels synchrones nécessitent délais et gestion de panne. Les consommateurs de messages doivent souvent tolérer les doublons et traiter les erreurs persistantes sans bloquer les autres messages.\n\nSource : [Documentation de référence](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/event-driven)"
        },
        {
          "id": "ms-5",
          "question": "Quel rôle donner à une API Gateway sans y déplacer le métier ?",
          "answer": "Une API Gateway offre un point d’entrée pour acheminer les requêtes vers les services, appliquer certaines politiques transversales et éventuellement agréger des réponses. Elle peut simplifier les clients et centraliser des fonctions d’infrastructure. Les services restent responsables des autorisations métier et invariants de leurs données. La passerelle ne doit pas devenir un service géant qui orchestre toute la logique métier.",
          "deepDive": "La gateway peut valider un access token selon le modèle d’architecture et imposer des limites d’entrée. Le service cible doit néanmoins protéger les ressources qu’il possède, y compris face aux appels internes autorisés. La passerelle devient un composant critique : dimensionnez-la et définissez son comportement quand un service est indisponible.\n\nSource : [Documentation de référence](https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-routing)"
        },
        {
          "id": "ms-6",
          "question": "Comment un service découvre-t-il les instances disponibles d’un autre service ?",
          "answer": "La découverte de services associe une identité logique à des endpoints disponibles, car les adresses des instances changent pendant les déploiements et le scaling. Elle peut être assurée par un registre, DNS et load balancer, ou une plateforme d’orchestration. Le client ou un proxy peut résoudre puis sélectionner un endpoint. Je réutilise les mécanismes natifs de la plateforme avant d’ajouter un registre spécifique.",
          "deepDive": "Dans Kubernetes, un Service fournit une adresse stable vers un ensemble de Pods sélectionnés ; le DNS permet de le retrouver. La découverte ne suffit pas à garantir qu’une requête réussira : santé, propagation des changements, délais et sécurité des connexions restent nécessaires. Les instances doivent être retirées progressivement du trafic lors d’un arrêt.\n\nSource : [Documentation de référence](https://kubernetes.io/docs/concepts/services-networking/service/)"
        }
      ]
    },
    {
      "id": "ms-res",
      "title": "Résilience, données et migration",
      "questions": [
        {
          "id": "ms-7",
          "question": "Quand un circuit breaker est-il préférable à des retries répétés ?",
          "answer": "Le circuit breaker observe des échecs ou lenteurs et peut suspendre temporairement les appels vers une dépendance en difficulté. En état ouvert, il refuse rapidement les appels; en état semi-ouvert, il teste prudemment la reprise. Il protège la capacité de l’appelant et évite d’ajouter de la charge à une dépendance saturée. Un timeout borne la durée d’un appel, un retry tente une répétition contrôlée : ces mécanismes sont complémentaires.",
          "deepDive": "Définissez les erreurs qui comptent, les seuils, la fenêtre et le comportement de récupération. Un fallback ne doit pas transformer un échec de paiement en succès apparent. La configuration est propre à la dépendance et à ses objectifs de service ; mesurez les transitions et évitez des probes synchronisées qui produisent un pic de trafic.\n\nSource : [Documentation de référence](https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker)"
        },
        {
          "id": "ms-8",
          "question": "Comment empêcher une panne distante de se propager à toute une chaîne de services ?",
          "answer": "Je commence par des budgets de temps explicites, des limites de concurrence et des appels dont les échecs sont clairement visibles. Les retries doivent être bornés, adaptés aux opérations idempotentes et espacés par backoff et jitter. Une isolation de capacité ou un circuit breaker évite de saturer les autres activités. Le service dégradé annonce honnêtement ce qui n’a pas abouti.",
          "deepDive": "Si chaque couche répète trois fois un appel, la charge peut se multiplier au fil de la chaîne. Définissez où le retry est effectué et propagez l’échéance restante. Une file bornée et un refus contrôlé peuvent protéger une ressource. Mesurez le taux d’erreur, la latence de queue et la saturation pour vérifier le bénéfice.\n\nSource : [Documentation de référence](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/)"
        },
        {
          "id": "ms-9",
          "question": "Comment garantir un invariant lorsqu’une opération concerne plusieurs services ?",
          "answer": "Une transaction locale ne couvre pas automatiquement plusieurs services. Certaines architectures utilisent une coordination transactionnelle distribuée, avec des coûts de disponibilité et de couplage. D’autres utilisent des transactions locales, messages fiables et compensations selon l’invariant. Je choisis la frontière de cohérence nécessaire avant de découper les données et je distingue les opérations qui peuvent être temporairement incohérentes de celles qui doivent rester atomiques.",
          "deepDive": "Une réserve de stock avec un paiement distant exige des états explicites, par exemple réservé et confirmé, et des règles de reprise. Un outbox transactionnel peut rendre durable un événement créé avec une écriture locale ; il ne garantit pas que tous les consommateurs agissent une seule fois. Une règle qui exige l’atomicité stricte peut justifier une propriété commune des données.\n\nVoir aussi : [Transactional outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html).\n\nSource : [Documentation de référence](https://learn.microsoft.com/en-us/azure/architecture/patterns/saga)"
        },
        {
          "id": "ms-10",
          "question": "Quand le CQRS apporte-t-il un bénéfice réel ?",
          "answer": "CQRS sépare les modèles de commande et de lecture pour répondre à des besoins différents. Cela peut aller de méthodes et modèles distincts dans un même service à des projections mises à jour séparément. Event sourcing et bases distinctes ne sont pas obligatoires. Je l’utilise lorsque les modèles, contraintes ou charges des deux côtés divergent réellement, pas pour tout CRUD.",
          "deepDive": "Une vue d’activité agrégée peut nécessiter une projection différente du modèle qui applique les transactions. Si elle est asynchrone, le client doit comprendre sa fraîcheur et le système doit pouvoir la reconstruire ou la resynchroniser. Un simple repository de lecture optimisé est parfois suffisant.\n\nSource : [Documentation de référence](https://learn.microsoft.com/en-us/azure/architecture/patterns/cqrs)"
        },
        {
          "id": "ms-11",
          "question": "Comment concevoir une Saga réexécutable malgré les pannes ?",
          "answer": "Une saga coordonne plusieurs transactions locales qui progressent selon un état, et applique si nécessaire des compensations métier pour les étapes déjà réalisées. La coordination peut être centralisée par un orchestrateur ou répartie entre événements. Chaque étape et compensation doit gérer les retries et les doublons. Une compensation n’est pas simplement un rollback de base distribuée.",
          "deepDive": "Après un paiement réussi et un échec de préparation de commande, une action de remboursement peut être nécessaire, pas une annulation SQL. Le remboursement peut lui-même échouer ou être retardé. Persistez l’état de la saga et les actions nécessaires afin de reprendre après une panne ; donnez à l’utilisateur un statut non ambigu.\n\nSource : [Documentation de référence](https://learn.microsoft.com/en-us/azure/architecture/patterns/saga)"
        },
        {
          "id": "ms-12",
          "question": "Comment utiliser le pattern Strangler Fig pour une migration progressive ?",
          "answer": "Strangler Fig remplace graduellement des portions d’un système existant par de nouveaux composants tout en continuant à servir les utilisateurs. Un point de routage redirige progressivement certaines capacités vers la nouvelle implémentation. La méthode réduit le risque d’un remplacement unique à condition de gérer les contrats, la propriété des données et un mécanisme de retour arrière.",
          "deepDive": "Commencez par une capacité dont les dépendances sont comprises et les résultats observables. Définissez ce qui constitue une réussite, puis déplacez le trafic et la responsabilité des écritures par étapes. Une double écriture naïve peut créer des divergences ; la synchronisation et la réconciliation doivent avoir un contrat explicite.\n\nSource : [Documentation de référence](https://learn.microsoft.com/en-us/azure/architecture/patterns/strangler-fig)"
        },
        {
          "id": "ms-13",
          "question": "Pourquoi un service devrait-il posséder ses données ?",
          "answer": "La propriété des données permet à un service de changer son modèle interne sans obliger les autres à dépendre directement de ses tables. Les autres services passent par ses contrats ou utilisent des projections adaptées. Cela évite un couplage fort au schéma, mais rend nécessaires des décisions explicites pour les requêtes transversales et la cohérence. Des schémas isolés dans une même base physique peuvent parfois suffire à la frontière.",
          "deepDive": "Le nombre de serveurs de base n’est pas le principe essentiel ; c’est l’autorité d’écriture et le contrôle d’accès. Une base partagée avec des tables modifiables par tous les services compromet cette indépendance. Les lectures transversales peuvent utiliser des événements, des APIs ou des vues de lecture selon leurs exigences ; éviter de copier inutilement toutes les données.\n\nSource : [Documentation de référence](https://learn.microsoft.com/en-us/azure/architecture/microservices/design/data-considerations)"
        }
      ]
    }
  ]
};
