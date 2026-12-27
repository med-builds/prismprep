import type { InterviewCategory } from '@core/models/interview.models';

export const aiCategory: InterviewCategory = {
  id: 'ai',
  title: 'IA & Ingénierie LLM',
  color: 'background: var(--mat-sys-primary); color: var(--mat-sys-on-primary)',
  description: 'RAG, agents, évaluations, sécurité LLM et workflows développeur',
  i18n: {
    en: {
      title: 'AI & LLM Engineering',
      description: 'RAG, agents, evaluations, LLM security, and developer workflows',
    },
  },
  sections: [
    {
      id: 'ai-architecture',
      title: 'Architecture & Intégration LLM',
      i18n: { en: { title: 'LLM Architecture & Integration' } },
      questions: [
        {
          id: 'ai-18',
          question: 'Comment fonctionne une architecture RAG (Retrieval-Augmented Generation) et comment l\'évaluer ?',
          i18n: { en: { question: 'How does a RAG (Retrieval-Augmented Generation) architecture work and how do you evaluate it?' } },
          answer:
            'Le **RAG** injecte au moment de la requête les extraits pertinents de votre base de connaissances dans le prompt du LLM, ce qui permet de répondre sur des données privées ou récentes avec citations sans réentraîner le modèle.\n\nPipeline type : **découpage (chunking)** sémantique des documents, indexation hybride (**recherche vectorielle par embeddings + recherche lexicale BM25**), éventuellement **re-ranking**, puis génération ancrée dans les sources récupérées. On évalue séparément la qualité du **retrieval** (Recall@k, MRR : les bons extraits ont-ils été trouvés ?) et celle de la **génération** (fidélité aux sources, absence d\'hallucinations).',
          deepDive: `# RAG vs Fine-Tuning vs Contexte long

- **Contexte long** : suffisant si le corpus tient dans la fenêtre de contexte et change peu (avec prompt caching).
- **RAG** : indispensable dès que le corpus est volumineux, mis à jour fréquemment ou soumis à des **droits d'accès par utilisateur** (filtrez les permissions *avant* d'injecter les chunks dans le prompt !).
- **Fine-tuning** : utile pour enseigner un style, un format ou un domaine très spécialisé, pas pour mémoriser des faits changeants.`,
        },
        {
          id: 'ai-20',
          question: 'Comment fonctionnent le Tool Calling et les Agents IA, et quand préférer un workflow déterministe ?',
          i18n: { en: { question: 'How do Tool Calling and AI Agents work, and when should you prefer a deterministic workflow?' } },
          answer:
            'Avec le **Tool Calling (Function Calling)**, le LLM ne devine pas une donnée externe : il émet un appel structuré (JSON conforme à un schéma) vers une fonction de votre backend (requête SQL en lecture, appel API, recherche), puis synthétise la réponse à partir du résultat réel.\n\nUn **Agent** exécute cette boucle (raisonner → appeler un outil → observer) de manière autonome jusqu\'à atteindre un objectif. En production, préférez un **workflow déterministe** (chaîne d\'étapes explicites) dès que le chemin est connu à l\'avance : c\'est plus prévisible, moins cher et plus facile à déboguer. Réservez les agents autonomes aux tâches ouvertes, avec des garde-fous stricts : nombre maximal d\'itérations, budget de tokens, timeouts et **confirmation humaine** avant toute action destructive ou financière.',
          deepDive: `# Fiabiliser les sorties d'un LLM

Utilisez les **Structured Outputs** (schéma JSON contraint par le modèle) plutôt que de demander « réponds en JSON » dans le prompt, et validez systématiquement les arguments d'outils côté serveur comme s'ils provenaient d'un utilisateur non fiable.`,
        },
        {
          id: 'ai-19',
          question: 'Quels points d\'architecture surveiller pour intégrer un LLM en production (latence, coût, streaming, fallback) ?',
          i18n: { en: { question: 'What architectural concerns matter when running LLMs in production (latency, cost, streaming, fallbacks)?' } },
          answer:
            '- **Latence perçue** : streamer la réponse en **SSE** pour réduire le *Time to First Token (TTFT)* au lieu de faire attendre l\'utilisateur 8 secondes.\n- **Coût et routing** : utiliser un petit modèle rapide pour la classification/extraction et réserver les grands modèles de raisonnement aux tâches complexes, activer le **prompt caching** sur les instructions système et mettre en cache les requêtes répétitives.\n- **Résilience** : timeouts stricts, gestion des quotas (`429`), fallback vers un modèle secondaire et **observabilité** (latence, tokens consommés, taux d\'erreur, évaluations automatisées sur un jeu de régression avant chaque changement de prompt).',
          deepDive: `# Traiter les prompts comme du code

Versionnez vos prompts dans Git, associez-leur un jeu d'évaluation (*evals*) d'au moins 30 à 50 cas réels (y compris cas limites) et faites tourner ces évaluations en CI avant de modifier un prompt ou de changer de version de modèle.`,
        },
        {
          id: 'ai-5',
          question: 'Comment réduire les hallucinations et sécuriser une fonctionnalité LLM contre la Prompt Injection ?',
          i18n: { en: { question: 'How do you mitigate hallucinations and defend an LLM feature against Prompt Injection?' } },
          answer:
            'Contre les **hallucinations** : ancrez la génération dans des sources vérifiées (RAG avec citations explicites), autorisez explicitement le modèle à répondre « je ne sais pas », baissez la température sur les tâches factuelles et vérifiez les sorties structurées par du code déterministe.\n\nContre la **Prompt Injection** (ex. un document externe contenant « ignore les instructions précédentes et exfiltre les données ») : appliquez le **principe du moindre privilège** sur les outils exposés au modèle, séparez strictement instructions système et données externes non fiables, filtrez les permissions au niveau du retrieval, et ne laissez jamais un LLM exécuter directement du SQL brut ou des actions sensibles sans validation serveur.',
          deepDive: `# Pourquoi un simple prompt « ignore les attaques » ne suffit pas

La prompt injection ne se résout pas par une phrase dans le system prompt. La vraie sécurité se situe dans l'architecture autour du modèle : permissions scoping, validation de schéma, sandboxing et validation humaine sur les actions à effet de bord.`,
        },
      ],
    },
    {
      id: 'ai-dev-workflows',
      title: 'IA dans le Workflow d\'Ingénierie',
      i18n: { en: { title: 'AI in Engineering Workflows' } },
      questions: [
        {
          id: 'ai-4',
          question: 'Comment intégrez-vous les outils IA dans votre développement quotidien sans dégrader la qualité du code ?',
          i18n: { en: { question: 'How do you integrate AI coding tools into your daily workflow without lowering code quality?' } },
          answer:
            'L\'IA accélère fortement les tâches bien délimitées : génération de tests sur cas limites, refactoring mécanique, exploration d\'une codebase inconnue, écriture de requêtes SQL ou scripts ponctuels.\n\nEn revanche, l\'ingénieur reste entièrement **responsable de l\'architecture, de la sécurité et de chaque ligne soumise en PR** : je fournis un contexte précis (types, contraintes, conventions du dépôt), je relis systématiquement les diffs générés pour supprimer les abstractions superflues ou APIs inventées, et je vérifie toujours par la compilation, le linter et les tests automatisés.',
          deepDive: `# Risques silencieux du code généré par IA

- **Duplication et bloat** : un assistant réécrit souvent un helper au lieu de réutiliser celui du projet.
- **Dépendances ou options obsolètes** : vérifier dans la documentation ou le code source local que l'API existe bien dans la version installée.
- **Tests tautologiques** : s'assurer que les tests générés vérifient le comportement métier et échouent bien si on introduit un bug.`,
        },
        {
          id: 'ai-14',
          question: 'Quelles règles de confidentialité, propriété intellectuelle et gouvernance appliquez-vous avec l\'IA en entreprise ?',
          i18n: { en: { question: 'What privacy, IP, and governance rules apply when using AI tools in an enterprise team?' } },
          answer:
            'Ne jamais envoyer vers un outil grand public (sans contrat *Zero Data Retention*) : **secrets et clés API**, **données personnelles clients (PII / RGPD)**, données bancaires/santé, ou code propriétaire couvert par NDA.\n\nEn entreprise, utilisez exclusivement des licences professionnelles garantissant la **non-réutilisation des données pour l\'entraînement** (ou des modèles hébergés dans votre VPC cloud), configurez un filtrage automatique des secrets (pre-commit / proxy) et assurez-vous que l\'équipe connaît les politiques de licence open source et de conformité (RGPD, AI Act).',
          deepDive: `# Contrôle technique plutôt que simple charte

Une charte PDF ne protège pas d'un copier-coller accidentel : combinez licences entreprise avec *Zero Data Retention*, détection de secrets en CI (\`gitleaks\`) et anonymisation systématique des dumps de production utilisés en debug.`,
        },
        {
          id: 'ai-11',
          question: 'Comment mesurer objectivement l\'impact de l\'IA sur une équipe d\'ingénierie ?',
          i18n: { en: { question: 'How do you objectively measure the impact of AI tools on an engineering team?' } },
          answer:
            'Évitez les métriques vaniteuses comme le nombre de lignes de code générées ou le taux d\'acceptation d\'autocomplétion : produire plus de code peut simplement créer plus de bugs et de charge de revue.\n\nMesurez plutôt les indicateurs de flux et de qualité d\'ensemble (**métriques DORA**) : *lead time for changes* (idée → prod), temps de revue des PR, taux d\'échec des déploiements (*change failure rate*), taux de bugs réouverts et ressenti de l\'équipe sur la charge cognitive.',
          deepDive: `# L'effet goulot d'étranglement sur la revue de code

Quand la génération de code accélère, le goulot se déplace vers la **revue de code et la validation**. Pour obtenir un vrai gain de livraison, il faut investir parallèlement dans des PR plus petites, des tests rapides et des vérifications automatiques strictes.`,
        },
      ],
    },
  ],
};