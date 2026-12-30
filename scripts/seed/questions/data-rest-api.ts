import type { InterviewCategory } from '@core/models/interview.models';

export const restApiCategory: InterviewCategory = {
  id: 'rest-api',
  title: 'APIs & Web',
  color: 'background: var(--mat-sys-tertiary); color: var(--mat-sys-on-tertiary)',
  description: 'HTTP, ressources, contrats, pagination, concurrence et temps réel',
  i18n: {
    en: {
      title: 'APIs & Web',
      description: 'HTTP, resources, contracts, pagination, concurrency and real time',
    },
  },
  sections: [
    {
      id: 'api-http-rest',
      title: 'HTTP et fondamentaux REST',
      i18n: { en: { title: 'HTTP and REST fundamentals' } },
      questions: [
        {
          id: 'api-v3-network',
          question: 'Que se passe-t-il quand un navigateur appelle une URL HTTPS ?',
          i18n: {
            en: {
              question: 'What happens when a browser calls an HTTPS URL?',
            },
          },
          answer:
            "Le navigateur résout le nom (DNS), établit ou réutilise la connexion, négocie TLS et HTTP, puis échange requête et réponse. HTTP/2 multiplexe des flux sur TCP ; HTTP/3 s'appuie sur QUIC. Cache, service worker et réutilisation peuvent éviter une partie du chemin.",
          example:
            'Un premier appel peut payer DNS/TLS ; une navigation suivante peut utiliser une connexion chaude.',
          deepDive:
            "## Du nom de domaine au premier octet\n\nLe navigateur peut d'abord vérifier ses caches (DNS, ressources, service worker). Si la connexion n'est pas réutilisable, il doit résoudre le nom du serveur puis établir le transport et négocier HTTP/TLS. HTTP/1.1 et HTTP/2 HTTPS utilisent généralement TCP avec TLS ; HTTP/2 multiplexe plusieurs flux, mais une perte TCP peut retarder la progression de tous les flux de cette connexion. HTTP/3 utilise QUIC, qui réduit certains blocages entre flux mais reste soumis à la congestion et aux pertes.\n\nLa requête transporte méthode, cible, headers et éventuellement corps. Un reverse proxy peut terminer TLS et transmettre à un service, lequel valide, traite puis génère une réponse. Le navigateur interprète statut et headers de cache, lit le contenu ; une redirection peut ajouter des étapes.\n\nPour diagnostiquer une application lente, mesurez DNS, connexion, TLS, TTFB et téléchargement avec un waterfall. Comparez une première visite et une connexion réutilisée. TTFB inclut du réseau et des files d'attente, pas uniquement l'exécution du contrôleur ; une géographie différente peut changer le résultat.\n\n[Référence](https://www.rfc-editor.org/rfc/rfc9114.html)",
        },
        {
          id: 'api-v3-resource',
          question: "Comment modéliser les ressources d'une API REST et choisir leurs URLs ?",
          i18n: {
            en: {
              question: 'How do you model REST resources and choose URLs?',
            },
          },
          answer:
            'REST organise les échanges autour de ressources et de représentations, avec interface uniforme et requêtes sans état de session imposé par le protocole. Une URL identifie une ressource ; les méthodes HTTP expriment l’opération. Modélisez une demande d’annulation comme une ressource si elle possède son propre cycle de vie.',
          example:
            "POST /orders crée, GET /orders/42 lit, POST /orders/42/cancellations exprime une demande d'annulation.",
          deepDive:
            "## Concevoir un contrat qui exprime les intentions métier\n\n`GET /orders/42` récupère une représentation de la commande ; `POST /orders` soumet une intention de création. Pour une annulation, `POST /orders/42/cancellations` peut créer une demande explicite avec son propre état. Le service reste responsable de la transition permise (une commande livrée ne s'annule pas forcément). Une méthode sûre de lecture ne doit pas effectuer une action métier dangereuse.\n\nREST ne se résume pas à nommer des URLs : l'interface uniforme, les représentations, l'absence de dépendance à un état caché de session dans les requêtes et les règles de cache font partie du raisonnement architectural. Des opérations complexes peuvent offrir des ressources de processus plutôt qu'une multiplication de verbes ; une API HTTP JSON n'est pas automatiquement REST.\n\nDéfinissez contrats de succès/erreur, identifiants, permissions et compatibilité avant le code. En entretien, expliquez comment un client apprend que l'annulation est en attente ou terminée, comment il réessaie sans duplication et comment un état incompatible est retourné. Testez le changement d'état, pas seulement la forme de l'URL.\n\n[Référence](https://www.rfc-editor.org/rfc/rfc9110.html)",
        },
        {
          id: 'api-2',
          question:
            "Quelle est la sémantique des méthodes HTTP et que signifie l'idempotence en pratique ?",
          i18n: {
            en: {
              question:
                'What is the semantics of HTTP methods and what does idempotency mean in practice?',
            },
          },
          answer:
            'Une méthode HTTP est sûre (safe) si le client ne demande pas de mutation : GET, HEAD, OPTIONS ou TRACE. Elle est idempotente si répéter la même requête a le même effet voulu que l’exécuter une fois. PUT et DELETE sont idempotentes, sans être sûres ; POST/PATCH ne le sont pas automatiquement. Les logs peuvent changer.',
          code: 'POST /v1/payments HTTP/1.1\nHost: api.example.test\nIdempotency-Key: 9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d\nContent-Type: application/json\nContent-Length: 39\n\n{"orderId":"ord_42","amountCents":4900}',
          language: 'http',
          deepDive:
            "## Méthodes sûres, idempotentes et effets secondaires\n\nUne méthode sûre signifie que le client ne demande pas une mutation métier : un GET peut écrire un log, mais ne doit pas annuler une commande. HEAD demande les métadonnées que GET fournirait sans le contenu de la réponse. OPTIONS permet de découvrir les options de communication ; le protocole définit également TRACE comme sûre, indépendamment de sa disponibilité sur un serveur.\n\nL'idempotence concerne l'effet demandé et non le fait d'obtenir chaque fois le même statut ou le même corps. Deux DELETE successifs peuvent renvoyer 204 puis 404 : l'état final (ressource absente) est identique. Une requête PUT fixant un état peut être idempotente selon la sémantique de la méthode ; une opération qui ajoute une ligne via POST ne l'est pas automatiquement. PATCH peut être conçu de façon idempotente, par exemple fixer un champ à une valeur donnée, mais l'ajout à un tableau peut au contraire être répété.\n\nNe déduisez pas d'un timeout que l'écriture n'a pas eu lieu. Une opération POST peut définir un contrat d'idempotence avec une clé stable : le serveur doit implémenter cette garantie, le header seul ne la fournit pas. Testez la répétition des requêtes, l'état final, et non uniquement l'égalité des réponses HTTP.\n\n[Référence](https://www.rfc-editor.org/rfc/rfc9110.html)",
          example:
            'POST /payments avec Idempotency-Key peut permettre un retry de la même intention, sans double débit si le serveur implémente correctement le contrat.',
        },
        {
          id: 'api-v8-representation',
          question:
            'Quelle différence entre Content-Type, Accept, Content-Encoding et le statut 415 ou 406 ?',
          i18n: {
            en: {
              question:
                'What is the difference between Content-Type, Accept, Content-Encoding, and statuses 415 or 406?',
            },
          },
          answer:
            'Content-Type décrit le format du contenu envoyé ; Accept exprime les préférences de représentation en réponse ; Content-Encoding indique une transformation comme gzip. 415 indique un format de requête non pris en charge, 406 l’absence d’une représentation acceptable lorsque le serveur applique strictement la négociation.',
          example:
            'POST /orders envoie du JSON, tandis que GET /reports/42 peut demander du PDF avec Accept: application/pdf.',
          code: 'GET /reports/42 HTTP/1.1\nHost: api.example.test\nAccept: application/json\nAccept-Encoding: gzip\n\nHTTP/1.1 200 OK\nContent-Type: application/json\nContent-Encoding: gzip\nVary: Accept, Accept-Encoding\nConnection: close\n\n[corps compressé, omis ici]',
          language: 'http',
          deepDive:
            "## Négocier une représentation, pas une permission\n\nLe format reçu et celui attendu en réponse peuvent être différents. Un POST avec un corps JSON doit transmettre le Content-Type adéquat ; le serveur peut renvoyer 415 si ce format est refusé, même si le JSON est syntaxiquement valide. Accept peut indiquer plusieurs représentations ordonnées par poids q. Si aucune n'est acceptable, le serveur peut renvoyer 406 ou ignorer la préférence selon les règles HTTP et le contrat annoncé.\n\nLa compression concerne l'encodage de la représentation, par exemple Content-Encoding: gzip ; elle ne modifie pas la signification de son type. Pour un rapport disponible en JSON et CSV, un cache partagé doit tenir compte de la dimension de négociation (Vary: Accept si la réponse en dépend). Et une réponse d'erreur peut avoir son propre type, par exemple application/problem+json.\n\nVérifiez les formats réellement pris en charge et les limites de taille ; une extension de fichier ou un MIME fourni par l'utilisateur n'est pas une preuve du contenu. Testez un type supporté, une requête avec type inattendu, plusieurs valeurs Accept et une réponse compressée. Évitez d'imposer au client de deviner le format à partir du statut.\n\n[Référence](https://www.rfc-editor.org/rfc/rfc9110.html)",
        },
        {
          id: 'api-3',
          question:
            'Quels codes de statut HTTP choisir dans une API REST et comment formater les erreurs ?',
          i18n: {
            en: {
              question:
                'Which HTTP status codes should a REST API return and how should errors be formatted?',
            },
          },
          answer:
            '200 = succès, 201 = création, 202 = accepté mais pas terminé, 204 = aucun contenu. 400/422 = entrée invalide selon contrat ; 401 = authentification manquante/invalide avec challenge ; 403 = refus ; 409 = conflit. 502 = réponse amont invalide, 503 = indisponibilité, 504 = délai amont dépassé. Pour l’erreur, utilisez Problem Details (RFC 9457).',
          deepDive:
            "## Le statut oriente la réaction du client\n\n201 signale une ressource créée, avec Location quand c'est approprié ; 202 indique une acceptation, pas l'achèvement, donc prévoyez un moyen de suivre le processus. 204 implique l'absence de corps. 401 signifie qu'une authentification valide est nécessaire et s'accompagne d'un challenge approprié ; 403 refuse la permission. 404 peut aussi masquer une ressource selon la politique. 409 indique un conflit d'état, 412 une précondition non satisfaite. Un 503 temporaire peut fournir Retry-After ; les 502/504 décrivent des problèmes de passerelle.\n\nUn document Problem Details (RFC 9457) apporte un format standard : `type`, `title`, `status`, `detail`, `instance` selon disponibilité, plus des extensions contrôlées. `type` permet au client de distinguer une erreur métier stable sans analyser un message traduit. Le corps ne doit pas exposer de secrets ni de stack trace.\n\nCas : une demande valide mais une place déjà réservée → 409, une version If-Match obsolète → 412. Testez les statuts, le Content-Type, l'absence de corps pour 204 et les champs attendus plutôt que renvoyer toujours 200 avec un champ `error`.\n\n[Référence](https://www.rfc-editor.org/rfc/rfc9457.html)",
          example:
            'POST /orders retourne 201 avec Location: /orders/42. Si une création concurrente viole la même référence unique, 409 avec un document application/problem+json identifiant le conflit.',
        },
        {
          id: 'api-1',
          question:
            'Comment concevoir le cache HTTP côté client et CDN (Cache-Control, ETag, 304) ?',
          i18n: {
            en: {
              question:
                'How does HTTP caching work across browsers and CDNs (Cache-Control, ETag, 304)?',
            },
          },
          answer:
            'Cache-Control définit les règles de stockage et de réutilisation. no-cache autorise le stockage mais exige une validation avant réutilisation ; no-store demande de ne pas stocker. If-None-Match avec un ETag valide peut produire 304 pour GET/HEAD. If-Match protège une mutation et peut échouer avec 412.',
          deepDive:
            "## Fraîcheur et revalidation\n\n`Cache-Control: max-age=60` permet une réutilisation fraîche selon les règles de cache. `no-cache` autorise généralement le stockage mais exige une validation avant réutilisation ; `no-store` demande de ne pas stocker la réponse. `private` interdit le stockage par un cache partagé, pas nécessairement par le navigateur privé. Une réponse liée au compte ne doit pas être mise en cache publiquement sans stratégie consciente de son périmètre et de l'autorisation.\n\nAprès expiration, un navigateur peut envoyer `If-None-Match: \"v5\"`. Si la représentation correspond toujours, GET/HEAD obtiennent 304 sans contenu complet et le cache réutilise la représentation existante. Sinon 200 et le nouveau corps. `Vary: Accept-Language` distingue les variantes de langue ; une clé de cache qui oublie une dimension de réponse peut servir une mauvaise variante. Vérifiez aussi l'accès avec Authorization et cookies.\n\nPour une mutation conditionnelle via If-Match, utilisez un validateur fort et vérifiez-le atomiquement. C'est un mécanisme d'intégrité concurrente distinct de la simple réutilisation en cache. Mesurez hit ratio, latence, fraîcheur et comportements lors d'une publication.\n\n[Référence](https://www.rfc-editor.org/rfc/rfc9111.html)",
          example:
            'GET /catalog avec Cache-Control: public, max-age=60 reste frais 60 secondes selon les règles de cache ; ensuite If-None-Match: "v7" peut recevoir 304 si la représentation n’a pas changé.',
        },
      ],
    },
    {
      id: 'api-design-evolution',
      title: 'Contrats, lecture et modification',
      i18n: { en: { title: 'Contracts, reads and writes' } },
      questions: [
        {
          id: 'api-v8-patch',
          question: 'Quand choisir PUT, PATCH ou POST pour modifier une ressource ?',
          i18n: {
            en: { question: 'When should you choose PUT, PATCH, or POST to change a resource?' },
          },
          answer:
            'PUT exprime le remplacement de l’état de la ressource cible par la représentation fournie ; PATCH décrit une modification partielle selon un format convenu, et POST soumet une intention à traiter. PATCH n’est pas nécessairement idempotent ; utilisez une précondition si la modification dépend d’une version.',
          example:
            'JSON Merge Patch distingue propriété omise (inchangée) et null (suppression), tandis que JSON Patch définit une suite d’opérations explicites.',
          code: 'PATCH /profiles/42 HTTP/1.1\nHost: api.example.test\nContent-Type: application/merge-patch+json\nIf-Match: "v7"\nContent-Length: 21\n\n{"city":"Casablanca"}',
          language: 'http',
          deepDive:
            "## La différence change réellement ce que le serveur écrit\n\nAvec PUT, si l'API permet un remplacement d'adresse, le client transmet la représentation complète attendue. D'autres champs définis comme propriétés serveur ne sont pas forcément contrôlables par ce client ; documentez les champs éditables. Un PATCH accepte un document de modification et le serveur doit appliquer l'ensemble atomiquement, pas seulement les premières opérations valides.\n\nJSON Merge Patch (application/merge-patch+json, RFC 7396) interprète généralement null comme suppression d'un membre et ne modifie pas un membre omis ; les tableaux sont remplacés dans leur ensemble. Ce format est mal adapté lorsqu'il faut distinguer suppression de membre et affectation d'une valeur JSON null. JSON Patch (RFC 6902) permet des opérations avec chemins explicites, notamment add, remove, replace et test. Ajouter un élément à la fin d'un tableau peut produire un doublon lors d'un retry.\n\nAvant d'écrire, contrôlez les champs modifiables, la validité finale et l'autorisation. Utilisez If-Match lorsque le client édite depuis une version donnée. Écrivez des tests sur valeur omise, null, modification concurrente et champ interdit ; une mise à jour partielle ne doit pas écraser un champ absent par une valeur par défaut.\n\n[Référence](https://www.rfc-editor.org/rfc/rfc5789.html)",
        },
        {
          id: 'api-6',
          question:
            'Comment concevoir la pagination, le filtrage et le tri sur un endpoint de collection ?',
          i18n: {
            en: {
              question:
                'How should you design pagination, filtering, and sorting on a collection endpoint?',
            },
          },
          answer:
            'Bornez limit, validez filtres et clés de tri, et utilisez un ordre stable avec tie-breaker. Pour des flux profonds, un curseur opaque encode la position de reprise selon un contrat versionné ; OFFSET peut suffire à de petites listes administratives.',
          code: 'GET /v1/orders?status=PAID&sort=-createdAt&limit=2 HTTP/1.1\nHost: api.example.test\n\nHTTP/1.1 200 OK\nContent-Type: application/json\n\n{"items":[{"id":42,"createdAt":"2026-12-30T00:00:00Z"},{"id":41,"createdAt":"2026-12-30T00:00:00Z"}],"nextCursor":"eyJjcmVhdGVkQXQiOiIyMDI2LTEyLTMwVDAwOjAwOjAwWiIsImlkIjo0MX0","hasMore":true}',
          language: 'http',
          deepDive:
            "## Contrat de collection et coût réel\n\nUn endpoint de liste doit borner `limit`, accepter seulement des clés de tri et filtres autorisés et choisir par défaut un ordre stable. `GET /orders?limit=20&sort=-createdAt` peut utiliser id comme départage interne. Pour reprendre après une page, le curseur encode la position exacte et les dimensions de filtre/tri ; le client le transmet opaque. N'acceptez pas un ordre injecté directement dans SQL ni un tenant arbitraire depuis les paramètres.\n\nOffset facilite l'accès à une page arbitraire dans une petite liste. Un curseur sur la clé (created_at,id) évite de reparcourir un long préfixe pour un fil profond. Les changements de données entre appels doivent être définis : instantané strict ou ordre de flux vivant. Le total exact peut être coûteux ; `hasMore` suffit souvent.\n\nBase64URL n'est qu'un encodage, pas une signature. Validez le format, la version, le périmètre, les limites et le contrat du curseur ; signez-le si l'intégrité est nécessaire. Testez les ex æquo, le changement de filtre, le curseur périmé, les insertions, la suppression et les autorisations sur chaque page.\n\n[Référence](https://www.rfc-editor.org/rfc/rfc9110.html)",
          example:
            'Le serveur trie par createdAt DESC, id DESC. Les commandes 42 et 41 ont une date identique ; le curseur encode la date et l’ID 41 pour reprendre strictement après cette paire, avec les mêmes filtres.',
        },
        {
          id: 'api-v3-concurrency',
          question: 'Comment éviter les mises à jour perdues entre deux clients HTTP ?',
          i18n: {
            en: {
              question: 'How do you avoid lost HTTP updates between two clients?',
            },
          },
          answer:
            "Renvoyez une version ou un ETag fort lors de la lecture. Le client transmet If-Match pour une mutation dépendant de cette version ; le serveur compare atomiquement avant d'écrire. Une précondition périmée retourne 412.",
          example:
            'Alice et Bob lisent ETag: "v1". Alice envoie If-Match: "v1" et obtient la nouvelle version "v2". Bob envoie encore "v1" : la mise à jour est refusée par 412, et il peut recharger la ressource.',
          deepDive:
            '## La précondition doit atteindre le stockage\n\nA et B lisent le même profil avec `ETag: "v4"`. A envoie `If-Match: "v4"` et enregistre la version v5. B tente ensuite sa modification avec v4 ; le serveur retourne 412 (s\'il ne constate pas que l\'effet demandé est déjà accompli selon les cas permis). Une réponse de précondition doit être documentée pour que l\'UI recharge la version actuelle et permette de fusionner ou abandonner l\'édition.\n\nLe validateur If-Match utilise la comparaison forte : un ETag faible `W/"v4"` ne convient pas à cette comparaison. Une vérification en mémoire suivie d\'un UPDATE non conditionnel est vulnérable à une course. Portez la condition dans la même opération atomique, par exemple `UPDATE ... WHERE id=$1 AND version=$2`. Zéro ligne modifiée peut aussi signifier ressource absente/inaccessible ; traitez ce cas selon le contrat sans divulguer une ressource étrangère.\n\nÉcrivez un test avec deux clients et une réponse de version confirmée. Ne réessayez pas automatiquement un formulaire complet contre la nouvelle version si cela écrase les intentions de l\'autre utilisateur.\n\n[Référence](https://www.rfc-editor.org/rfc/rfc9110.html)',
        },
        {
          id: 'api-10',
          question:
            "Comment garantir qu'une documentation OpenAPI reste fidèle au code en production ?",
          i18n: {
            en: {
              question: 'How do you keep OpenAPI documentation aligned with production code?',
            },
          },
          answer:
            "Contract-first définit OpenAPI avant implémentation et peut générer des interfaces/clients. Code-first produit un schéma à partir des annotations et du code. Les deux nécessitent des tests de conformité et de compatibilité pour éviter une documentation qui diverge de l'exécution.",
          deepDive:
            "## Un schéma est un contrat vérifiable\n\nOpenAPI décrit chemins, opérations, paramètres, corps, schémas, états de réponse et mécanismes de sécurité. En contract-first, on définit et discute ce contrat avant le code et peut générer des clients/interfaces. En code-first, on dérive le document des métadonnées et implémentations. Les deux approches peuvent diverger : un validateur réel peut refuser un champ pourtant annoncé comme optionnel, un middleware peut transformer le statut prévu.\n\nFaites vivre le document versionné près du code. Un diff détecte les changements potentiellement incompatibles et des tests vérifient les vraies réponses HTTP (statut, JSON, Content-Type, champs requis et erreurs). Une déclaration de sécurité OpenAPI ne remplace pas l'autorisation effectivement exécutée. Ne confondez pas schéma de représentation et entité de persistance.\n\n**Cas :** la documentation annonce une date ISO avec timezone, mais l'API renvoie une chaîne locale sans offset. La génération du SDK peut réussir et produire des interprétations différentes. Corrigez le contrat ou l'implémentation, couvrez une date concrète dans les tests et communiquez le changement aux consommateurs.\n\n[Référence](https://spec.openapis.org/oas/latest.html)",
          example:
            'Une PR retire un champ lu par un client : un diff OpenAPI ou un test de contrat doit détecter la rupture.',
        },
        {
          id: 'api-5',
          question:
            'Comment faire évoluer une API REST en production sans casser les clients existants ?',
          i18n: {
            en: {
              question:
                'How do you evolve a production REST API without breaking existing clients?',
            },
          },
          answer:
            "Préférez les changements compatibles : champs optionnels, contrat d'erreurs stable et migrations progressives. Pour une rupture nécessaire, versionnez selon les consommateurs (URL ou media type) avec annonce de dépréciation et date de retrait. Testez la compatibilité des clients existants.",
          deepDive:
            "## Faire évoluer producteurs et consommateurs séparément\n\nAjouter un champ facultatif dans une réponse est souvent compatible mais un consommateur strict peut rejeter les propriétés inconnues. Retirer un champ, modifier une unité, renommer une valeur d'enum ou resserrer une validation peut casser un client sans modifier la signature apparente. Comparez les représentations et comportements observables, pas seulement les routes.\n\nDéployez une évolution additive, acceptez anciennes et nouvelles formes pendant une fenêtre de transition et instrumentez l'adoption. Une rupture nécessaire appelle une version ou un contrat de migration : documentez le changement, date/condition de retrait, clients touchés et stratégie de données. Le versionnage par URL ou média type est un choix ; multiplier les versions sans raison augmente la maintenance.\n\nUtilisez un diff OpenAPI et des tests de compatibilité des consommateurs, puis des appels de bout en bout avec versions anciennes/nouvelles. Supprimez une compatibilité seulement quand les clients concernés ont migré. Une base de données et une API ont des délais de déploiement distincts ; gardez les écritures et lectures compatibles durant l'expansion/contraction.\n\n[Référence](https://spec.openapis.org/oas/latest.html)",
          example:
            'Ajouter un champ facultatif est souvent compatible mais peut poser problème à un client qui rejette les champs inconnus.',
        },
        {
          id: 'api-v8-batch',
          question: 'Quand proposer une API batch plutôt que plusieurs appels unitaires ?',
          i18n: {
            en: {
              question:
                'When should you offer a batch API instead of multiple single-item requests?',
            },
          },
          answer:
            'Un batch peut réduire les allers-retours et fournir une sémantique atomique si le métier l’exige. Définissez explicitement tout-ou-rien ou résultats par élément, bornes de taille, autorisation de chaque objet et stratégie de reprise. Une requête batch n’est pas automatiquement plus rapide.',
          example:
            'Un écran de gestion peut soumettre dix identifiants à une action de classement ; le serveur renvoie les résultats individuels si les opérations sont indépendantes.',
          deepDive:
            "## Définir l'unité de travail avant de regrouper les appels\n\nRegrouper dix changements peut diminuer la latence réseau, mais le serveur doit distinguer mise à jour de dix ressources indépendantes et décision indivisible sur un groupe. Si une contrainte exige tout-ou-rien, un seul échec doit annuler les écritures concernées et une transaction doit matérialiser le contrat. Dans un batch de tâches indépendantes, il peut être acceptable d'obtenir deux erreurs et huit succès ; chaque résultat doit alors être corrélable à son identifiant d'entrée.\n\nExposer un document JSON avec un tableau d'objets ne dispense pas de vérifier la permission de chaque élément. Bornez le nombre et la taille d'éléments ; préférez une opération asynchrone si un batch légitime dépasse le budget de la requête. Le statut de la réponse décrit la requête globale ; un 200 de traitement complet peut inclure explicitement des erreurs individuelles selon le contrat, mais ne doit pas cacher un échec global.\n\nPour un retry, distinguez un batch entier indivisible des éléments déjà confirmés. Une clé globale ou des identifiants par item sont des choix applicatifs selon la granularité des effets. Mesurez le coût de traitement et testez une liste vide, un doublon d'identifiant, une permission retirée et un échec au milieu. Définissez les schémas d'entrée et sortie dans OpenAPI.\n\n[Référence](https://spec.openapis.org/oas/latest.html)",
        },
      ],
    },
    {
      id: 'api-reliability',
      title: 'Fiabilité et diagnostic',
      i18n: { en: { title: 'Reliability and troubleshooting' } },
      questions: [
        {
          id: 'api-v4-error-contract',
          question:
            'Une création de commande expire côté client : comment distinguer un échec d’une création déjà réussie ?',
          i18n: {
            en: {
              question:
                'A create-order request times out: how do you distinguish failure from an already successful creation?',
            },
          },
          answer:
            'Un timeout signifie que la réponse manque, pas que le serveur a annulé l’opération. Réutilisez la même clé d’idempotence pour la même intention selon le contrat ou interrogez un statut fiable. Le serveur enregistre durablement la clé et la réponse associée ; un nouveau contenu avec cette clé doit être refusé.',
          example:
            'Le client transmet orderRef=abc. Le serveur valide puis la réponse se perd. Une nouvelle tentative identique retrouve la commande déjà créée.',
          deepDive:
            "## Reprendre une intention, pas réexécuter aveuglément une création\n\nUn client envoie une commande et perd la connexion juste avant la réponse. Trois états sont possibles : la demande n'est jamais arrivée, la demande est encore en cours ou la commande a déjà été validée. Aucune erreur de transport ne permet à elle seule de les distinguer. Créez l'identité de l'intention avant le premier appel ; conservez-la jusqu'à confirmation et réutilisez-la lors d'un retry explicitement prévu par le contrat de l'API.\n\nCôté serveur, associez cette identité au principal, à l'opération et à la représentation normalisée du contenu selon des règles stables. Une contrainte unique et une transaction doivent empêcher une deuxième création pour une même intention. Si cette clé existe avec un autre contenu, refusez le conflit. Si la première opération est en cours, retournez un état consultable plutôt que déclencher un deuxième traitement. Si elle est terminée, retrouvez le résultat confirmé. Ce mécanisme n'est pas une garantie native de POST : documentez portée et rétention.\n\nLe test essentiel injecte une panne après commit mais avant livraison de réponse, puis répète avec la même clé. Une seule commande doit subsister. Vérifiez aussi l'envoi simultané de deux tentatives, la clé expirée et la réutilisation avec un autre contenu. L'interface doit montrer un résultat inconnu tant que la lecture ou la reprise ne l'a pas confirmé.\n\n[Référence](https://www.rfc-editor.org/rfc/rfc9110.html)",
        },
        {
          id: 'api-v8-rate-limit',
          question: 'Comment gérer la limitation de débit, les délais et les retries d’une API ?',
          i18n: { en: { question: 'How do you handle API rate limits, deadlines, and retries?' } },
          answer:
            'Bornez le temps total et le nombre de tentatives ; distinguez limite de débit (429) et indisponibilité temporaire (503). Respectez Retry-After lorsqu’il est présent, appliquez un délai progressif avec jitter et ne rejouez que les requêtes dont le contrat autorise la reprise.',
          example:
            'Un client recevant 429 avec Retry-After: 10 attend au moins dix secondes avant une nouvelle tentative si son budget de temps le permet.',
          code: 'HTTP/1.1 429 Too Many Requests\nRetry-After: 10\nContent-Type: application/problem+json\nConnection: close\n\n{"type":"about:blank","title":"Too Many Requests","status":429}',
          language: 'http',
          deepDive:
            "## Empêcher les retries de provoquer une nouvelle surcharge\n\nUne limite peut dépendre du compte, de la clé ou de l'opération, et doit être appliquée à une frontière fiable. RFC 6585 définit 429 et permet Retry-After pour indiquer un délai. Cette valeur peut être un nombre de secondes ou une date HTTP selon RFC 9110. Un service indisponible pour maintenance peut également envoyer 503 avec Retry-After. Le client doit éviter de retenter immédiatement une erreur permanente de validation ou de permission.\n\nPour un GET, un délai progressif borné avec jitter réduit la synchronisation des clients après une panne. Une tentative n'est pas gratuite : évitez les retries simultanés dans chaque couche et fixez un budget global. Une mutation POST nécessite un contrat sûr de reprise ; un timeout ne révèle pas si le commit a eu lieu.\n\nCôté serveur, bornez aussi la concurrence, la taille des requêtes et les files, car une limite de débit ne borne pas nécessairement les requêtes en cours. Si un client n'a plus de budget, exposez un état d'erreur clair et une prochaine action utile. Testez la présence/absence de Retry-After, les erreurs 4xx permanentes, la coupure après commit, ainsi que de nombreux clients en panne simultanément. Ne confondez pas rate limiting et autorisation.\n\n[Référence](https://www.rfc-editor.org/rfc/rfc6585.html)",
        },
        {
          id: 'api-v8-proxy',
          question:
            'Quel rôle jouent proxy, reverse proxy et passerelle API dans un échange HTTP ?',
          i18n: {
            en: {
              question:
                'What roles do proxies, reverse proxies, and API gateways play in an HTTP exchange?',
            },
          },
          answer:
            'Un proxy transmet pour le client ; un reverse proxy reçoit côté serveur et peut distribuer les requêtes vers des services ; une passerelle API ajoute souvent des politiques de bordure. Cache, terminaison TLS et routage ne dispensent pas chaque service de vérifier ses autorisations métier.',
          example:
            'Le navigateur appelle api.example.test ; la passerelle route /orders au service commandes et transmet un identifiant de corrélation.',
          deepDive:
            "## Placer chaque responsabilité à la bonne frontière\n\nHTTP peut traverser des intermédiaires. Un reverse proxy peut terminer TLS, choisir un upstream et appliquer des limites de taille ou de délai. Une passerelle peut vérifier des informations d'authentification et propager une identité authentifiée selon un contrat sécurisé entre services. Elle ne doit pas être le seul lieu de décision d'autorisation sur un objet métier, car les contrôles dépendent souvent des données du service.\n\nLes champs Forwarded ou X-Forwarded-* ne prouvent pas qu'une connexion est passée par l'infrastructure approuvée : un client peut en envoyer. L'intermédiaire doit contrôler ces informations et le service ne faire confiance qu'au chemin attesté. Le schéma et l'hôte publics utilisés pour les liens doivent être validés. Un proxy ne doit pas conserver une réponse privée dans un cache partagé comme si elle était publique.\n\nLorsqu'un appel échoue, 502 peut signaler une réponse amont invalide ; 504 correspond à un délai d'attente de réponse en tant que passerelle. Ces cas ne disent pas si la mutation métier a eu lieu. Corrélez les logs avec la trace du service, testez l'accès direct interdit, les en-têtes falsifiés, l'indisponibilité amont et les réécritures des chemins. Ne multipliez pas les passerelles sans besoin de frontière réel.\n\n[Référence](https://www.rfc-editor.org/rfc/rfc9110.html)",
        },
        {
          id: 'api-v4-browser-trace',
          question:
            'Un appel fonctionne avec curl mais échoue dans le navigateur : où cherchez-vous la cause ?',
          i18n: {
            en: {
              question: 'An API call works with curl but fails in a browser: where do you look?',
            },
          },
          answer:
            'Consultez Network et Console : URL, DNS/TLS, statut, éventuel preflight OPTIONS, origine, credentials, Content-Type et réponse. curl ne reproduit pas les règles CORS du navigateur. Vérifiez séparément le serveur et le comportement de la page.',
          example:
            'Un GET de même endpoint passe en curl mais le navigateur bloque la lecture de la réponse ; contrôlez Access-Control-Allow-Origin et le contrat de credentials.',
          deepDive:
            "## Isoler le problème sur le trajet navigateur → serveur\n\nUn navigateur affiche une erreur sur l'appel /orders tandis qu'un curl fonctionne. Dans Network, vérifiez l'URL et origine exactes, la méthode, les headers (sans révéler les secrets), le cache et le statut. Si l'appel cross-origin utilise Authorization ou un Content-Type non simple, cherchez la requête OPTIONS préalable et sa réponse CORS. Une erreur CORS peut masquer une réponse serveur que curl n'interprète pas comme un navigateur.\n\nEnsuite, identifiez l'erreur DNS/TLS/connexion, le temps TTFB et la durée de réception. Un 401 indique qu'il faut vérifier le token et son audience ; un 403 oriente vers les permissions ; 502 ou 504 vers le chemin passerelle. Corrélez un identifiant de requête à la trace backend : ne lancez pas une modification au hasard de CORS ou des timeouts.\n\nTestez une requête simple et une preflight depuis l'origine autorisée, une origine interdite et une réponse d'erreur. Le frontend doit distinguer erreur de réseau et état métier lorsque les informations nécessaires sont accessibles. Ne désactivez pas les protections du navigateur pour faire passer un test.\n\n[Référence](https://fetch.spec.whatwg.org/#http-cors-protocol)",
        },
      ],
    },
    {
      id: 'api-comms',
      title: 'Opérations et échanges asynchrones',
      i18n: { en: { title: 'Asynchronous operations and communication' } },
      questions: [
        {
          id: 'api-v8-async',
          question:
            'Comment concevoir une API pour une opération longue sans bloquer la requête HTTP ?',
          i18n: {
            en: {
              question:
                'How do you design an API for a long-running operation without blocking the HTTP request?',
            },
          },
          answer:
            'Acceptez la demande avec 202 uniquement après un point de confirmation fiable. Retournez une référence d’opération avec un état consultable ; documentez ses états terminaux, erreurs, délais et conditions d’annulation. Le statut 202 ne garantit pas la réussite finale.',
          example:
            'POST /exports crée une opération : GET /operations/export-42 renvoie RUNNING puis SUCCEEDED avec un lien de téléchargement.',
          code: 'HTTP/1.1 202 Accepted\nContent-Type: application/json\nLocation: /operations/export-42\nConnection: close\n\n{"id":"export-42","state":"PENDING","statusUrl":"/operations/export-42"}',
          language: 'http',
          deepDive:
            "## Faire la différence entre accepté et terminé\n\nUn export volumineux peut dépasser le budget de temps de la passerelle. Si le serveur a enregistré la demande de manière durable, il peut répondre 202 avec une représentation indiquant comment suivre l'opération. Si la demande n'a pas été acceptée durablement, ne présentez pas un résultat positif. Le moniteur peut exposer PENDING, RUNNING, SUCCEEDED et FAILED ; ces noms sont un contrat applicatif, pas des états imposés par HTTP.\n\nLe client peut interroger une URL de suivi avec un rythme borné, ou recevoir une notification puis vérifier le résultat. Pour une demande que l'utilisateur peut répéter après coupure, utilisez une identité stable de l'intention comme clé de déduplication, sinon deux exports ou deux traitements pourraient être générés. Les droits sur le suivi et le téléchargement doivent être vérifiés même si l'URL est connue.\n\nDéfinissez aussi ce que signifie annuler : une opération déjà terminée ne peut pas être défaite par la seule suppression de son moniteur. Testez une interruption du worker après acceptation, une opération en échec, un double envoi et une tentative de lecture par un autre compte. Les données d'erreur doivent rester publiques et exploitables par le client.\n\n[Référence](https://www.rfc-editor.org/rfc/rfc9110.html)",
        },
        {
          id: 'api-13',
          question: 'Comment concevoir des webhooks fiables (signatures, retries, ordre) ?',
          i18n: {
            en: {
              question: 'How do you design reliable webhooks (signatures, retries, ordering)?',
            },
          },
          answer:
            'Pour fiabiliser un webhook, l’émetteur fournit un ID stable et signe le message brut avec un horodatage selon un protocole partagé. Le récepteur valide signature et fraîcheur, puis enregistre durablement l’événement avec un identifiant unique dans le périmètre de l’émetteur avant de renvoyer 2xx. Duplications et désordre restent possibles.',
          deepDive:
            "## Réception durable, authentifiée et idempotente\n\nUn webhook retry peut être livré deux fois ou dans un ordre inattendu. Le fournisseur envoie un identifiant stable et une signature calculée sur les octets convenus, incluant un timestamp si le protocole le prévoit. Ne re-sérialisez pas le JSON avant de vérifier une signature sur le corps brut. Vérifiez la signature selon la documentation du fournisseur, la fraîcheur, le périmètre, les secrets en rotation et la comparaison sûre des digests ; ne devinez pas le format.\n\nDans la transaction de réception, créez un enregistrement d'événement avec contrainte unique (fournisseur/compte/id) et transmettez-le à un traitement durable. Répondez 2xx seulement après le point de confirmation prévu. Un traitement asynchrone peut ensuite appliquer la transition une seule fois après déduplication et vérification de l'état métier. Une ancienne mise à jour ne doit pas écraser un événement plus récent.\n\nTestez un événement dupliqué, signature invalide, timestamp trop ancien et interruption après commit avant réponse. Le retry doit retrouver l'enregistrement. Les délais de retry et le format des signatures sont propres au fournisseur : l'HTTP standard ne définit pas un protocole universel de webhook.\n\n[Référence](https://www.rfc-editor.org/rfc/rfc9110.html)",
          example:
            "Le prestataire renvoie un événement après timeout ; une contrainte d'unicité sur l'ID scoped empêche une seconde application.",
        },
        {
          id: 'api-14',
          question: 'Quand choisir WebSockets, Server-Sent Events (SSE) ou Long Polling ?',
          i18n: {
            en: {
              question:
                'When should you choose WebSockets, Server-Sent Events (SSE), or Long Polling?',
            },
          },
          answer:
            'SSE diffuse du serveur au client sur HTTP ; WebSocket est bidirectionnel ; long polling répète des requêtes longues. Choisissez selon les besoins de sens des échanges, fréquence, reprise et infrastructure. Un chat peut utiliser SSE pour recevoir et POST pour écrire.',
          deepDive:
            "## Choisir la direction des échanges\n\nSSE utilise un flux HTTP `text/event-stream` (server→client), avec des champs tels que `id`, `event` et `data` ; EventSource peut reconnecter en présentant Last-Event-ID. Cette valeur est seulement un curseur : le serveur doit conserver suffisamment d'historique ou proposer une resynchronisation. Le client peut toujours envoyer ses commandes via POST. Le long polling maintient une requête ouverte jusqu'à un résultat ou un délai, puis répète ; il est simple mais entraîne des ouvertures/réponses supplémentaires. WebSocket fournit un canal duplex, dont la logique de reprise n'est pas automatique.\n\nPour une notification d'état occasionnelle, SSE et HTTP writes suffisent souvent. Pour une collaboration à forte fréquence bidirectionnelle, WebSocket peut être adapté. Dans tous les cas, définissez autorisation à la reconnexion, ping/heartbeats selon transport, timeouts du proxy, limite de connexions et traitement des files si le consommateur est lent. Ne promettez pas une livraison exactement une fois simplement à cause d'une connexion persistante.\n\nTestez démarrage à partir d'un curseur, coupure, reprise, doublons et connexion avec permission retirée. Pour un chat, l'ordre doit être fourni par le serveur avec des IDs/ordres durables.\n\n[Référence](https://html.spec.whatwg.org/multipage/server-sent-events.html)",
          example:
            'Un flux de notifications peut utiliser SSE ; une collaboration interactive à haute fréquence peut justifier WebSocket.',
        },
        {
          id: 'api-12',
          question: "Comment choisir entre REST, GraphQL et gRPC selon le cas d'usage ?",
          i18n: {
            en: {
              question: 'How do you choose between REST, GraphQL, and gRPC for a given use case?',
            },
          },
          answer:
            "REST s'appuie souvent sur HTTP et des ressources ; GraphQL laisse le client sélectionner des champs ; gRPC propose des contrats Protobuf et streaming via son transport. Comparez clients, frontières réseau, cache, migration et complexité opérationnelle.",
          deepDive:
            "## L'interface dépend du contrat des consommateurs\n\nREST sur HTTP est simple à inspecter et bien adapté à des ressources/évolutions compatibles avec les sémantiques d'HTTP. GraphQL permet de sélectionner un graphe de champs et d'éviter certains sur-fetches ; le serveur doit limiter profondeur/coût et résoudre les autorisations par objet/champ. Des resolvers naïfs peuvent provoquer un N+1, corrigé selon les accès par regroupement et batch. Une requête GraphQL de lecture via POST ne bénéficie pas de toutes les conventions de cache d'une lecture GET sans stratégie adaptée.\n\nAvec gRPC, des contrats protobuf et des appels typés peuvent être intéressants entre services contrôlés ; des modes de streaming et le transport HTTP/2 sont disponibles selon le client. Les navigateurs utilisent souvent gRPC-Web ou un gateway, aux capacités différentes du natif. Vérifiez leur infrastructure et la compatibilité des champs protobuf.\n\nNe choisissez pas GraphQL « pour toute API » ni gRPC « parce que plus rapide ». Comparez public/privé, besoin de sélection de données, latence mesurée, pagination, outillage, observabilité, migrations et coût d'exploitation. Un CRUD simple peut rester HTTP/JSON ; combinez seulement si les frontières le justifient.\n\n[Référence](https://www.rfc-editor.org/rfc/rfc9110.html)",
          example:
            'Une API publique CRUD utilise REST ; un graphe complexe de lecture peut justifier GraphQL ; une communication interne typée peut utiliser gRPC.',
        },
      ],
    },
  ],
};
