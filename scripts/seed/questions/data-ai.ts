import type { InterviewCategory } from '@core/models/interview.models';

export const aiCategory: InterviewCategory = {
  "id": "ai",
  "title": "IA & Outils IA",
  "color": "background: #7C3AED; color: white",
  "description": "Usage de l'IA au quotidien, prompting, outils, éthique et productivité",
  "sections": [
    {
      "id": "ai-usage",
      "title": "Choisir et encadrer les usages",
      "questions": [
        {
          "id": "ai-1",
          "question": "À quel moment du développement utiliser un assistant IA sans perdre la maîtrise du code ?",
          "answer": "Un assistant peut accélérer l’exploration d’une base de code, proposer des cas de test ou expliquer un message d’erreur. Je lui fournis le contexte autorisé puis vérifie ses propositions avec le dépôt, les tests et la documentation. Le développeur demeure responsable du changement final et de son fonctionnement.",
          "deepDive": "En entretien, décrivez uniquement les usages que vous pratiquez réellement. Si vous n’utilisez pas encore ces outils, expliquez comment vous expérimenteriez sur une tâche peu risquée. L’intérêt se mesure à la qualité du résultat, pas au volume de code généré.\n\nSource : [Documentation de référence](https://docs.github.com/en/copilot/responsible-use/chat)"
        },
        {
          "id": "ai-2",
          "question": "Comment choisir un outil IA pour une équipe de développement ?",
          "answer": "Je distingue la complétion dans l’éditeur, les assistants capables d’expliquer le code et les agents qui proposent des changements sur plusieurs fichiers. J’évalue leur intégration au dépôt, leur accès aux données, les permissions, la qualité des réponses et le coût total. Les besoins d’une équipe peuvent justifier plusieurs outils ou aucun.",
          "deepDive": "Les fonctionnalités varient selon la version et la politique d’organisation. Avant de choisir, vérifiez la rétention des données, l’usage éventuel pour l’entraînement, les réglages d’accès et les licences. Testez des tâches représentatives avec les outils autorisés au lieu de suivre un classement générique.\n\nSource : [Documentation de référence](https://docs.github.com/en/copilot/get-started/about-github-copilot)"
        },
        {
          "id": "ai-3",
          "question": "Comment formuler une demande à un modèle pour obtenir une réponse vérifiable ?",
          "answer": "Je précise l’objectif, le contexte pertinent, les contraintes et ce qui constitue un résultat acceptable. Pour un changement de code, je donne les versions, fichiers concernés et cas de test attendus. Lorsque la réponse doit être consommée par un programme, je définis un contrat de sortie valide et le vérifie côté application.",
          "deepDive": "Un exemple d’entrée et de sortie peut aider selon le modèle et la tâche, mais ne garantit pas la conformité. Des instructions courtes et non contradictoires facilitent l’évaluation. Je compare différentes formulations sur un ensemble d’exemples représentatifs plutôt que d’optimiser un seul cas au hasard.\n\nSource : [Documentation de référence](https://developers.openai.com/api/docs/guides/model-optimization)",
          "example": "Demande illustrative : « Pour Python 3.13, écris une fonction qui accepte un entier positif et retourne son carré. Précise le comportement pour un entier négatif et fournis un test pour chaque cas. Ne modifie aucun autre fichier. »"
        },
        {
          "id": "ai-4",
          "question": "Quelles tâches peut-on déléguer à un agent de code et lesquelles exigent une validation ?",
          "answer": "Je délègue d’abord les tâches limitées et vérifiables : proposer des tests, repérer des usages ou préparer une modification. Pour les permissions, migrations, changements de contrat ou déploiements, je conserve un contrôle explicite des effets. L’agent travaille avec le minimum d’accès nécessaire et les changements sont revus avant leur promotion.",
          "deepDive": "Les commandes déterministes, comme un formatteur ou un renommage sûr de l’IDE, peuvent être plus simples qu’un modèle. Un assistant ne doit pas pouvoir modifier seul les règles qui le contrôlent. Je borne également le temps, le nombre d’actions et les ressources pour éviter les exécutions imprévues.\n\nSource : [Documentation de référence](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/)"
        },
        {
          "id": "ai-5",
          "question": "Comment repérer une réponse plausible mais fausse générée par un modèle ?",
          "answer": "Un modèle peut produire un texte cohérent qui ne correspond pas aux faits ou au contexte. Je vérifie les affirmations importantes auprès de sources primaires, exécute les exemples et contrôle les versions d’API. Pour une réponse fondée sur des documents, je vérifie que chaque affirmation significative est étayée par les passages cités.",
          "deepDive": "Une référence inventée, un code qui compile sans respecter le contrat ou une citation réelle mais non pertinente sont des erreurs différentes. Un autre modèle peut aider à signaler des incohérences, mais n’est pas un arbitre absolu. Pour les cas sans preuve suffisante, une réponse explicite d’incertitude est préférable.\n\nSource : [Documentation de référence](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf)"
        }
      ]
    },
    {
      "id": "ai-coding",
      "title": "IA & Développement",
      "questions": [
        {
          "id": "ai-6",
          "question": "Comment utiliser l’IA pour investiguer un bug plutôt que lui demander de deviner le correctif ?",
          "answer": "Je commence par reproduire le problème et isoler le comportement attendu. Je fournis un message d’erreur anonymisé, un extrait minimal et les versions concernées, puis demande des hypothèses classées et des vérifications. Je teste une hypothèse à la fois et valide le correctif avec une régression reproductible.",
          "deepDive": "Le modèle peut confondre des erreurs proches ou suggérer une API inexistante. Je compare ses hypothèses aux logs, aux traces et au code exécuté. Pour un incident de production, les diagnostics doivent rester proportionnés et les informations confidentielles ne sont pas envoyées à un service non autorisé.\n\nSource : [Documentation de référence](https://docs.github.com/en/copilot/responsible-use/chat)"
        },
        {
          "id": "ai-7",
          "question": "Comment vérifier que les tests proposés par une IA protègent réellement le comportement ?",
          "answer": "Je définis le contrat à tester indépendamment de l’implémentation générée. Je recherche les cas nominaux, les limites, les erreurs et les comportements concurrents pertinents. Je vérifie que le test échoue lorsque le défaut visé est présent puis réussit après correction. Les mocks ne doivent pas masquer le composant réellement testé.",
          "deepDive": "Un test créé en recopiant le résultat actuel peut valider un défaut. Les critères attendus proviennent des spécifications et des règles métier, pas des affirmations du modèle. Les tests automatisés complètent la revue ; une couverture de lignes élevée ne prouve pas la qualité des assertions.\n\nSource : [Documentation de référence](https://developers.openai.com/api/docs/guides/evaluation-best-practices)",
          "example": "Exemple d’exercice en centimes entiers, avec arrondi inférieur défini pour des montants et taux non négatifs. Remplacer le calcul par return amount fait échouer le test du taux de 10 %. Les entrées hors contrat doivent être validées séparément.",
          "code": "def discounted(amount, percent):\n    return amount * (100 - percent) // 100\n\nassert discounted(1000, 10) == 900\nassert discounted(1000, 0) == 1000\nassert discounted(1000, 100) == 0",
          "language": "python"
        },
        {
          "id": "ai-8",
          "question": "Comment encadrer une refactorisation proposée par un assistant IA ?",
          "answer": "Je précise que les comportements observables et les contrats doivent rester stables. J’établis un état de référence avec les tests, demande des changements ciblés, puis examine le diff et les dépendances introduites. Je conserve des commits révisables et vérifie l’intégration après chaque étape cohérente.",
          "deepDive": "Le modèle peut ajouter des abstractions non nécessaires, réécrire un comportement voulu ou supprimer un cas peu visible. La demande de simplification doit donc spécifier les invariants. Si un changement de comportement paraît souhaitable, je le distingue de la refactorisation et le fais valider séparément.\n\nSource : [Documentation de référence](https://docs.github.com/en/copilot/how-tos/copilot-on-github/use-copilot-agents/review-copilot-output)"
        },
        {
          "id": "ai-9",
          "question": "Comment produire une documentation fiable avec l’aide de l’IA ?",
          "answer": "Je fournis au modèle les fichiers et contrats autorisés, puis lui demande de documenter des informations vérifiables : commandes de démarrage, interfaces, préconditions et erreurs. Je compare le résultat au code et exécute les exemples. Une documentation de décision doit refléter une décision réellement prise et ses raisons.",
          "deepDive": "Un assistant peut inventer un paramètre, une garantie de compatibilité ou une procédure de déploiement inexistante. Je ne publie pas un README simplement parce qu’il est bien rédigé. Je conserve des liens vers les sources officielles et une documentation versionnée avec le changement correspondant.\n\nSource : [Documentation de référence](https://docs.github.com/en/copilot/responsible-use/chat)"
        }
      ]
    },
    {
      "id": "ai-productivity",
      "title": "Revue, évaluation et limites",
      "questions": [
        {
          "id": "ai-10",
          "question": "Comment intégrer une revue IA sans diminuer la qualité des revues humaines ?",
          "answer": "Une revue IA peut signaler des erreurs potentielles, proposer des tests ou attirer l’attention sur un diff. Je demande des constats précis, une localisation et un scénario de régression. Le développeur vérifie chaque constat et conserve les contrôles de CI et les approbations requis.",
          "deepDive": "Les commentaires peuvent être faux positifs ou manquer une faille métier. N’appliquez pas automatiquement une suggestion qui modifie un contrat, une permission ou la sécurité. Une revue humaine indépendante reste utile pour les décisions et risques qui exigent de comprendre le contexte métier.\n\nSource : [Documentation de référence](https://docs.github.com/en/copilot/how-tos/copilot-on-github/use-copilot-agents/copilot-code-review)"
        },
        {
          "id": "ai-11",
          "question": "Comment mesurer si un assistant IA fait réellement gagner du temps à une équipe ?",
          "answer": "Je compare des tâches de difficulté comparable avec et sans assistance, en incluant la formulation, la lecture, les corrections, la revue et les tests. Je mesure le temps jusqu’à un résultat accepté, la qualité et les coûts, pas uniquement le nombre de suggestions ou de lignes. Je prends en compte l’expérience des participants.",
          "deepDive": "Un gain sur une tâche de documentation ne démontre pas un gain sur toutes les tâches. La sélection des cas et l’effet d’apprentissage peuvent biaiser la comparaison. Définissez les critères avant l’expérience et bloquez toute promotion si la qualité ou les garanties de sécurité diminuent.\n\nSource : [Documentation de référence](https://developers.openai.com/api/docs/guides/evaluation-best-practices)",
          "example": "Exemple synthétique : une tâche prend 40 minutes sans IA et 25 minutes d’édition + 20 minutes de revue et corrections avec IA. Le temps total augmente de 5 minutes, avant même de comparer la qualité."
        },
        {
          "id": "ai-12",
          "question": "Quels risques restent présents même avec un modèle très performant ?",
          "answer": "Les modèles peuvent produire des affirmations incorrectes, manquer de contexte, reproduire des biais ou être sensibles à des instructions malveillantes. La fenêtre de contexte et les ressources disponibles sont finies. Le texte généré n’est pas une preuve que l’action a été exécutée ni qu’un résultat a été vérifié.",
          "deepDive": "Les capacités et coûts varient selon les modèles et leurs versions ; je ne suppose pas un seuil universel de fiabilité. Pour une décision importante, je définis des tests, des limites d’accès, des mécanismes de contrôle et une manière de refuser ou d’escalader les cas incertains.\n\nSource : [Documentation de référence](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf)"
        }
      ]
    },
    {
      "id": "ai-ethics",
      "title": "Risques, données et adoption",
      "questions": [
        {
          "id": "ai-13",
          "question": "Comment traiter les risques éthiques d’un système d’IA dès sa conception ?",
          "answer": "J’identifie les personnes concernées, les usages prévus et les conséquences d’une erreur. Je vérifie la représentativité des évaluations, les biais possibles, la protection des données et la possibilité de contester une décision. J’adapte le niveau de supervision au risque et documente les limites du système.",
          "deepDive": "Un score global correct peut cacher des écarts importants selon le groupe ou la situation. Mesurez les erreurs pertinentes pour les usages autorisés, définissez les responsabilités et prévoyez un mécanisme d’arrêt ou de correction. Les obligations légales dépendent du contexte ; une checklist technique ne les remplace pas.\n\nSource : [Documentation de référence](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf)"
        },
        {
          "id": "ai-14",
          "question": "Quelles données faut-il retirer avant d’envoyer un contexte à un modèle ?",
          "answer": "Je ne transmets pas de clés privées, tokens, mots de passe ni secrets d’infrastructure à un modèle ou outil qui n’en a pas besoin. Pour les données personnelles, les journaux et le code confidentiel, je respecte les autorisations et les règles de traitement de l’organisation. Je fournis seulement les champs indispensables, en utilisant des données synthétiques si possible.",
          "deepDive": "Un service annoncé comme privé ne dispense pas de vérifier l’accès, la rétention, les journaux et les flux vers les outils connectés. Masquer une valeur ne garantit pas que le reste du contexte ne permette pas de réidentifier une personne. Les contrôles doivent aussi couvrir les données renvoyées par le modèle.\n\nSource : [Documentation de référence](https://genai.owasp.org/llmrisk/llm022025-sensitive-information-disclosure/)",
          "example": "Remplacez les valeurs réelles par des identifiants fictifs (client-42, api.example.com) et supprimez les en-têtes d’autorisation avant de préparer un exemple de log. Vérifiez que les autres champs ne permettent pas de réidentifier un utilisateur."
        },
        {
          "id": "ai-15",
          "question": "Comment rester à jour sur les modèles et API sans introduire une dépendance instable ?",
          "answer": "Je suis les notes de version et documentations officielles des outils utilisés. Je fixe si possible des versions ou identifiants de modèle identifiables, surveille les annonces de dépréciation et évalue les changements sur un jeu de cas stable avant mise en service. Je ne migre pas simplement parce qu’une version est nouvelle.",
          "deepDive": "Un changement peut modifier les tarifs, limites, schémas, comportement ou possibilités de repli. Je garde un historique des configurations et des résultats de tests. Une comparaison de versions doit vérifier les erreurs fonctionnelles et le coût réel, pas se limiter au classement publié par un fournisseur.\n\nSource : [Documentation de référence](https://developers.openai.com/api/docs/guides/evaluation-best-practices)"
        },
        {
          "id": "ai-16",
          "question": "Comment expérimenter l’IA dans une équipe réticente sans imposer un nouvel outil ?",
          "answer": "Je commence par un besoin explicite, par exemple réduire le temps passé à préparer des tests répétitifs. Avec les personnes volontaires et les règles de données validées, je définis un pilote limité, des critères d’acceptation et une comparaison avec le processus actuel. L’équipe décide ensuite si le résultat justifie l’adoption.",
          "deepDive": "La réticence peut être fondée sur la sécurité, la qualité, la charge de revue ou la perte de connaissances. Traitez ces objections comme des exigences mesurables. Si le pilote augmente les reprises ou présente un risque non maîtrisé, arrêter est un résultat valable.\n\nSource : [Documentation de référence](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf)"
        }
      ]
    },
    {
      "id": "ai-advanced",
      "title": "Modèles, RAG et agents",
      "questions": [
        {
          "id": "ai-17",
          "question": "Quelle différence entre un modèle prédictif spécialisé et un modèle génératif ?",
          "answer": "Un modèle spécialisé peut estimer une valeur ou une classe à partir de variables, par exemple le risque de retard d’une livraison. Un modèle génératif apprend une distribution de données pour produire de nouveaux contenus ou représentations ; un LLM génère notamment du texte en prédisant des tokens. Les deux catégories ne sont pas mutuellement exclusives.",
          "deepDive": "Un modèle génératif peut être utilisé pour classer, tandis qu’un classifieur spécialisé peut être plus simple et plus facile à évaluer pour une tâche bien définie. Je choisis selon les données, la précision requise, la latence et les coûts. Pour une classification, je vérifie les erreurs et la calibration adaptées au risque.\n\nSource : [Documentation de référence](https://developers.google.com/machine-learning/intro-to-ml/what-is-ml)"
        },
        {
          "id": "ai-18",
          "question": "Comment fonctionne un système RAG et comment vérifier qu’il répond à partir des bons documents ?",
          "answer": "Le RAG récupère des passages pertinents dans un corpus autorisé, puis les ajoute au contexte d’un modèle pour produire une réponse. J’indexe les documents par segments, avec des métadonnées et éventuellement des embeddings. À chaque requête, je combine recherche, filtres et classement selon le besoin. Le modèle doit pouvoir indiquer une absence de preuve.",
          "deepDive": "Une absence de document pertinent est un échec de récupération ; une réponse contredisant un bon passage est un échec de génération. Je mesure séparément les deux, vérifie les citations et applique les droits d’accès lors de la récupération et de la réponse. RAG ne protège pas à lui seul contre les injections présentes dans les documents.\n\nSource : [Documentation de référence](https://developers.openai.com/api/docs/guides/retrieval)",
          "example": "Exemple synthétique : recall@3 = 0,5, soit un des deux documents pertinents retrouvés. Le score mesure la récupération sur ce cas, pas la véracité de la réponse générée.",
          "code": "relevant = {\"doc-1\", \"doc-3\"}\nretrieved = [\"doc-3\", \"doc-2\", \"doc-4\"]\nrecall_at_3 = len(relevant & set(retrieved)) / len(relevant)\nprint(recall_at_3)",
          "language": "python"
        },
        {
          "id": "ai-19",
          "question": "Comment intégrer une réponse IA structurée dans une application de production ?",
          "answer": "Le backend valide la demande, appelle un modèle avec un contexte limité et collecte sa sortie. Si un fournisseur propose une génération contrainte par schéma, je l’utilise pour simplifier l’analyse du résultat. Je valide ensuite les types, les règles métier et les autorisations en code déterministe. Je prévois les délais, erreurs et réponses incomplètes.",
          "deepDive": "Un JSON conforme à un schéma peut contenir une valeur fausse ou non autorisée. Le backend reste responsable des écritures et des décisions. J’ajoute des métriques de qualité, coût et latence, ainsi qu’un comportement de repli lorsque la génération échoue. Les identifiants secrets restent côté serveur.\n\nSource : [Documentation de référence](https://developers.openai.com/api/docs/guides/structured-outputs)",
          "example": "Exemple local sans appel de modèle : le parseur accepte seulement les deux étiquettes autorisées. Une étiquette conforme peut néanmoins être incorrecte sur le plan métier.",
          "code": "import json\n\ndef parse_result(raw):\n    value = json.loads(raw)\n    if type(value) is not dict or set(value) != {\"label\"}:\n        raise ValueError(\"Invalid shape\")\n    if value[\"label\"] not in (\"BUG\", \"QUESTION\"):\n        raise ValueError(\"Invalid label\")\n    return value[\"label\"]\n\nassert parse_result('{\"label\":\"BUG\"}') == \"BUG\"",
          "language": "python"
        },
        {
          "id": "ai-20",
          "question": "Quand utiliser un agent IA plutôt qu’un workflow déterministe ?",
          "answer": "Dans un workflow, le programme fixe les étapes et le modèle intervient sur certaines tâches définies. Un agent peut choisir dynamiquement des outils et itérer selon les résultats pour atteindre un objectif. Je retiens cette autonomie seulement si le chemin ne peut pas être fixé simplement et si son bénéfice est vérifié.",
          "deepDive": "Les appels d’outils sont des propositions, pas des autorisations. Je limite les outils, valide chaque argument et vérifie les permissions côté serveur. Je borne les étapes, le temps et le budget, traite les contenus externes comme non fiables et exige une validation humaine pour les actions sensibles prévues par la politique.\n\nSource : [Documentation de référence](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/)",
          "example": "Exemple simplifié après validation du schéma d’entrée : seul read_ticket est autorisé et uniquement pour un ticket visible par l’utilisateur. En production, le serveur calcule lui-même ces permissions et les vérifie lors de l’exécution.",
          "code": "def authorize(action, allowed_ids):\n    return (action.get(\"tool\") == \"read_ticket\"\n            and action.get(\"ticket_id\") in allowed_ids)\n\nassert authorize({\"tool\": \"read_ticket\", \"ticket_id\": 42}, {42})\nassert not authorize({\"tool\": \"delete_ticket\", \"ticket_id\": 42}, {42})\nassert not authorize({\"tool\": \"read_ticket\", \"ticket_id\": 17}, {42})",
          "language": "python"
        }
      ]
    }
  ]
};
