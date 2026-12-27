import type { InterviewCategory } from '@core/models/interview.models';

export const performanceCategory: InterviewCategory = {
  "id": "performance",
  "title": "Performance",
  "color": "background: var(--color-info); color: white",
  "description": "Optimisation, cache, scalabilité",
  "sections": [
    {
      "id": "perf-backend",
      "title": "Backend",
      "questions": [
        {
          "id": "perf-1",
          "question": "Comment investiguer une augmentation du p95 d’une application Java ?",
          "answer": "Je caractérise la régression avec une charge comparable : percentile de latence, taux d’erreur, CPU, allocation, GC, threads et appels aux dépendances. Je corrèle les changements récents et collecte un profil ou un enregistrement JFR pendant le problème. Je corrige le goulot observé puis remesure.",
          "deepDive": "Augmenter le heap ou les threads au hasard peut déplacer le problème. Une application peut attendre des connexions SQL alors que le CPU reste faible. J’utilise un environnement et une durée de collecte adaptés, et vérifie l’effet sur le débit, la mémoire et les latences extrêmes.\n\nSource : [Documentation de référence](https://docs.oracle.com/en/java/javase/25/troubleshoot/troubleshoot-performance-issues-using-jfr.html)"
        },
        {
          "id": "perf-2",
          "question": "Quand rendre un traitement asynchrone améliore-t-il l’expérience sans accélérer son exécution ?",
          "answer": "Un traitement qui n’a pas besoin de terminer dans la requête peut être délégué à un worker, avec un état consultable et un identifiant de suivi. Le client est libéré plus tôt, mais le travail total n’est pas nécessairement moins coûteux. Je conserve un chemin synchrone quand le résultat doit être immédiatement connu.",
          "deepDive": "Une file absorbe des pics limités mais ne crée pas de capacité. Je borne le backlog, définis les retries, les erreurs finales, l’idempotence et les garanties de durabilité. Un pool non borné ou une file qui croît indéfiniment peut transformer une lenteur locale en indisponibilité.\n\nSource : [Documentation de référence](https://learn.microsoft.com/en-us/azure/architecture/patterns/asynchronous-request-reply)"
        },
        {
          "id": "perf-3",
          "question": "Comment distinguer un problème CPU d’une attente d’E/S avec un profil ?",
          "answer": "Si le CPU est saturé, un profil d’exécution peut identifier les méthodes qui consomment du temps processeur. Si la latence monte alors que le CPU reste faible, je cherche plutôt les attentes de socket, les verrous, les limites de pools ou les pauses. La télémétrie indique quand profiler ; le profil aide à expliquer pourquoi.",
          "deepDive": "Un échantillonnage CPU seul ne mesure pas correctement tout le temps d’attente. Je compare les événements et les piles correspondant au signal étudié, sur une durée représentative. Les outils peuvent introduire une surcharge ; j’évite les diagnostics prohibitifs sur une production déjà saturée.\n\nSource : [Documentation de référence](https://docs.oracle.com/en/java/javase/25/troubleshoot/diagnostic-tools.html)"
        }
      ]
    },
    {
      "id": "perf-infra",
      "title": "Diagnostic du cache et du trafic",
      "questions": [
        {
          "id": "perf-4",
          "question": "Comment diagnostiquer un cache Redis qui aggrave la charge de la base ?",
          "answer": "Je compare le taux de hits, les expirations, les évictions, la latence Redis et le trafic SQL. Des expirations simultanées ou une clé très demandée peuvent provoquer un afflux soudain de recalculs. Je vérifie que le TTL correspond à la fraîcheur attendue puis limite les recalculs et répartis les expirations si approprié.",
          "deepDive": "Un cache n’est utile que si le coût évité dépasse son coût de maintien. Je distingue une éviction due à maxmemory d’une expiration normale. Je prévois le comportement en cas de panne Redis afin de ne pas transférer une charge illimitée à la base. Une invalidation doit respecter les règles métier.\n\nSource : [Documentation de référence](https://redis.io/docs/latest/develop/reference/eviction/)",
          "example": "Dix réplicas qui recalculent simultanément une clé expirée peuvent provoquer dix requêtes coûteuses à la base. Une coordination adaptée au besoin de fraîcheur peut réduire ce pic."
        },
        {
          "id": "perf-5",
          "question": "Pourquoi la latence augmente-t-elle alors que le load balancer répartit les requêtes ?",
          "answer": "Je vérifie le nombre de cibles réellement saines, la distribution de trafic, les connexions actives et les latences par instance. Une instance lente ou une affinité de session peut concentrer la charge. Le répartiteur ne corrige pas un goulot partagé, comme un pool de connexions ou la base de données.",
          "deepDive": "Je distingue les erreurs générées par le répartiteur de celles renvoyées par les cibles, puis examine les délais de connexion et de réponse. Une cible retirée pour une sonde incorrecte peut surcharger les autres. Je corrige d’abord la cause de saturation plutôt que d’ajouter un algorithme de répartition plus complexe.\n\nSource : [Documentation de référence](https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-cloudwatch-metrics.html)"
        }
      ]
    },
    {
      "id": "perf-frontend",
      "title": "Frontend",
      "questions": [
        {
          "id": "perf-6",
          "question": "Comment mesurer la performance perçue d’une page web ?",
          "answer": "Les Core Web Vitals mesurent des aspects complémentaires : LCP pour l’affichage du contenu principal, INP pour la réactivité aux interactions et CLS pour la stabilité visuelle. Je mesure en conditions réelles au 75e percentile, séparément selon les appareils, puis utilise les outils de laboratoire pour reproduire les problèmes.",
          "deepDive": "Les seuils de bonne expérience documentés sont LCP au plus 2,5 s, INP au plus 200 ms et CLS au plus 0,1. Ils ne mesurent pas toute l’expérience. J’examine aussi l’accessibilité, les erreurs, le réseau et les parcours métier, plutôt que de viser uniquement un score synthétique.\n\nSource : [Documentation de référence](https://web.dev/articles/vitals)",
          "example": "Une page avec LCP 2,2 s, INP 260 ms et CLS 0,05 au 75e percentile satisfait les seuils LCP et CLS, mais présente une réactivité à améliorer."
        },
        {
          "id": "perf-7",
          "question": "Quand charger une image immédiatement ou en lazy loading ?",
          "answer": "Je rends l’image principale découvrable dans le HTML initial, réserve ses dimensions et évite le lazy loading si elle contribue au LCP. Pour les images hors écran, loading=\"lazy\" peut reporter le téléchargement. Des images responsives via srcset et sizes réduisent le transfert inutile selon l’affichage.",
          "deepDive": "Fetchpriority=\"high\" donne un indice de priorité au navigateur ; il ne garantit pas un ordre strict et doit rester réservé aux ressources importantes. Trop de preloads ou priorités élevées se concurrencent. Je confirme l’effet dans le waterfall réseau et sur les métriques réelles.\n\nSource : [Documentation de référence](https://web.dev/articles/optimize-lcp/)",
          "example": "Fragment HTML illustratif : la première image est visible immédiatement, la seconde se trouve plus bas. Les dimensions réservent la place ; les chemins supposent des images existantes.",
          "code": "<img src=\"/hero.webp\" width=\"640\" height=\"360\"\n     alt=\"Vue de la montagne\" fetchpriority=\"high\">\n<img src=\"/gallery.webp\" width=\"320\" height=\"180\"\n     alt=\"Sentier forestier\" loading=\"lazy\">",
          "language": "html"
        }
      ]
    }
  ]
};
