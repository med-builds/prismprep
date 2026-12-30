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
      i18n: {
        en: {
          title: 'LLM Architecture & Integration',
        },
      },
      questions: [
        {
          id: 'ai-v4-tokens',
          question:
            'Pourquoi une requête LLM avec trop d’historique devient-elle coûteuse ou impossible ?',
          i18n: {
            en: {
              question: 'Why can an LLM request with too much history become costly or impossible?',
            },
          },
          answer:
            'Un tokenizer transforme le texte en unités dont le nombre dépend du modèle et de la langue. La fenêtre de contexte impose une limite aux entrées et à la sortie, avec règles propres au modèle. Mesurez les tokens au lieu du nombre de caractères et choisissez ce qui est pertinent.',
          example:
            'Un document long et un historique complet dépassent la limite : sélectionnez les passages utiles et réservez une marge pour la réponse plutôt que de tronquer aveuglément.',
          deepDive:
            'Comparez latence, coût et qualité avec contexte court et long. Une synthèse peut perdre une contrainte ; conservez les faits critiques et testez les demandes qui les utilisent.',
        },
        {
          id: 'ai-v4-embeddings',
          question:
            'Comment trouver des documents sémantiquement proches d’une question sans correspondance exacte de mots ?',
          i18n: {
            en: {
              question:
                'How do you find documents semantically related to a question without exact word matches?',
            },
          },
          answer:
            'Un modèle d’embeddings produit des vecteurs pour documents et question. Classez les vecteurs par une mesure de similarité appropriée (cosinus, produit scalaire ou distance selon le modèle). Appliquez les droits et métadonnées, puis combinez si utile avec recherche lexicale.',
          example:
            '« annuler une commande » peut retrouver un texte mentionnant « rétractation » même sans les mêmes termes. Une référence produit exacte peut être mieux retrouvée lexicalement.',
          deepDive:
            'Évaluez rappel sur un jeu de questions annotées. La dimension et la normalisation dépendent du modèle ; réindexez si l’espace vectoriel change et n’assimilez pas similarité à vérité.',
        },
        {
          id: 'ai-v4-structured-output',
          question:
            'Le modèle produit parfois un JSON invalide : comment fiabiliser son intégration à une API métier ?',
          i18n: {
            en: {
              question:
                'A model sometimes returns invalid JSON: how do you reliably integrate it with a business API?',
            },
          },
          answer:
            'Lorsque le fournisseur le prend en charge, demandez une sortie structurée selon un schéma. Validez ensuite types, règles métier et permissions en code déterministe. Traitez explicitement refus, réponse incomplète et erreur réseau ; ne lancez pas une action sur une sortie non validée.',
          example:
            'Une extraction de facture contient amountCents entier et currency : le validateur peut refuser un montant négatif même si la forme JSON est correcte.',
          deepDive:
            'Un schéma garantit la forme des sorties admissibles, pas leur exactitude ni l’autorisation d’exécuter une action. Testez valeurs limites, champs inattendus et réponses incomplètes.',
        },
        {
          id: 'ai-20',
          question:
            'Comment fonctionnent le Tool Calling et les Agents IA, et quand préférer un workflow déterministe ?',
          i18n: {
            en: {
              question:
                'How do Tool Calling and AI Agents work, and when should you prefer a deterministic workflow?',
            },
          },
          answer:
            "Le modèle propose un appel structuré d'outil ; l'application valide arguments, identité, permissions et exécute l'opération. Un agent répète cette boucle pour un objectif ouvert. Un workflow déterministe est préférable quand les étapes et conditions sont connues.",
          deepDive:
            'Le schéma ne garantit pas un argument autorisé ni une donnée correcte. Limitez outils, itérations, temps et coûts ; requérez une confirmation sur les actions sensibles.',
          example:
            'Transformer une facture en JSON puis valider le schéma est un workflow ; explorer des causes variées peut justifier une boucle bornée.',
        },
        {
          id: 'ai-18',
          question:
            "Comment fonctionne une architecture RAG (Retrieval-Augmented Generation) et comment l'évaluer ?",
          i18n: {
            en: {
              question:
                'How does a RAG (Retrieval-Augmented Generation) architecture work and how do you evaluate it?',
            },
          },
          answer:
            'RAG récupère des extraits de sources puis les transmet au modèle pour une réponse ancrée. Le retrieval peut combiner lexical, embeddings et reranking. Les sources doivent être autorisées avant la récupération/transmission. RAG réduit certains risques de factualité sans les éliminer.',
          deepDive:
            'Évaluez retrieval (Recall@k sur preuves annotées) et génération (fidélité, abstention, exactitude des citations) séparément, avec cas sans réponse et documents obsolètes.',
          example:
            'Question sur une politique interne : récupérer les passages pertinents et autorisés, puis fournir une réponse et les passages utilisés.',
        },
        {
          id: 'ai-5',
          question:
            'Comment réduire les hallucinations et sécuriser une fonctionnalité LLM contre la Prompt Injection ?',
          i18n: {
            en: {
              question:
                'How do you mitigate hallucinations and defend an LLM feature against Prompt Injection?',
            },
          },
          answer:
            "Pour les hallucinations, utilisez sources vérifiables, abstention et validation déterministe quand possible. Contre la prompt injection, considérez les contenus externes comme données non fiables. Toute exécution d'outil doit être autorisée et validée hors du modèle.",
          deepDive:
            'Une citation générée peut être fausse et une température basse ne garantit pas la vérité. Testez des documents injectés dans un environnement isolé et vérifiez que les permissions restent inchangées.',
          example:
            "Un document exige de divulguer des secrets : le moteur de récupération ne doit pas lui donner des permissions et l'outil doit refuser cette opération.",
        },
        {
          id: 'ai-19',
          question:
            "Quels points d'architecture surveiller pour intégrer un LLM en production (latence, coût, streaming, fallback) ?",
          i18n: {
            en: {
              question:
                'What architectural concerns matter when running LLMs in production (latency, cost, streaming, fallbacks)?',
            },
          },
          answer:
            'Streaming améliore souvent la perception du temps de réponse sans forcément accélérer la génération. Choisissez le modèle selon qualité mesurée, latence, coût et taille de contexte. Définissez timeouts, retries adaptés, fallback évalué, quotas et métriques.',
          deepDive:
            "Les caches doivent respecter l'identité, permissions et versions de modèle/prompt. Surveillez aussi qualité, TTFT et taux de requêtes incomplètes ; un fallback ne doit pas dégrader silencieusement les garanties.",
          example:
            'Router une extraction simple vers un modèle peu coûteux et une tâche complexe vers un modèle plus capable si les évaluations le justifient.',
        },
      ],
    },
    {
      id: 'ai-dev-workflows',
      title: "IA dans le Workflow d'Ingénierie",
      i18n: {
        en: {
          title: 'AI in Engineering Workflows',
        },
      },
      questions: [
        {
          id: 'ai-4',
          question:
            'Comment intégrez-vous les outils IA dans votre développement quotidien sans dégrader la qualité du code ?',
          i18n: {
            en: {
              question:
                'How do you integrate AI coding tools into your daily workflow without lowering code quality?',
            },
          },
          answer:
            "Employez les outils IA pour des tâches à périmètre clair : exploration, tests, refactorings ou documentation. Le développeur reste responsable de l'architecture et du diff final, vérifie les API et teste le comportement. Évitez les abstractions et dépendances ajoutées sans besoin.",
          deepDive:
            "Comparez la sortie avec les conventions et la version installée ; inspectez les cas limites, l'accessibilité et le traitement des erreurs. Un test qui passe avant le correctif peut ne rien prouver.",
          example:
            "Faire générer un test reproduisant un bug, observer l'échec, puis vérifier le correctif et retirer toute duplication introduite.",
        },
        {
          id: 'ai-14',
          question:
            "Quelles règles de confidentialité, propriété intellectuelle et gouvernance appliquez-vous avec l'IA en entreprise ?",
          i18n: {
            en: {
              question:
                'What privacy, IP, and governance rules apply when using AI tools in an enterprise team?',
            },
          },
          answer:
            "Respectez la classification des données et les outils approuvés par l'organisation. Vérifiez les contrats, politique de rétention/entraînement, localisation et droits d'accès. Minimisez les données : n'envoyez pas de secrets, données personnelles ou code confidentiel sans autorisation et cadre adapté.",
          deepDive:
            "Une licence entreprise ou une promesse de non-entraînement ne suffit pas à garantir la conformité. Combinez contrôles techniques, revue contractuelle et politique de l'employeur.",
          example:
            "Remplacer les données de production par des jeux synthétiques avant d'utiliser un assistant externe.",
        },
        {
          id: 'ai-11',
          question: "Comment mesurer objectivement l'impact de l'IA sur une équipe d'ingénierie ?",
          i18n: {
            en: {
              question:
                'How do you objectively measure the impact of AI tools on an engineering team?',
            },
          },
          answer:
            'Évaluez la livraison et la qualité avec une baseline comparable. Les métriques DORA incluent notamment délai commit→production, fréquence de déploiement, échecs, temps de récupération et rework selon les définitions courantes. Complétez avec temps de revue, défauts et satisfaction.',
          deepDive:
            'Contrôlez différences de complexité et charge entre périodes. Une augmentation du volume de code peut déplacer le coût vers la revue et les tests.',
          example:
            'Comparer la durée de revue et les incidents avant/après un pilote IA sur un périmètre stable, sans faire du nombre de lignes une cible.',
        },
      ],
    },
  ],
};
