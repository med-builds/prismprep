import type { InterviewCategory } from '@core/models/interview.models';

export const gitCategory: InterviewCategory = {
  id: 'git',
  title: "Git & Pratiques d'Ingénierie",
  color: 'background: var(--prism-success); color: white',
  description: 'Workflows Git, rebase/merge, revues de code, TDD et dette technique',
  i18n: {
    en: {
      title: 'Git & Engineering Practices',
      description: 'Git workflows, rebase vs merge, code reviews, TDD, and managing technical debt',
    },
  },
  sections: [
    {
      id: 'git-workflow',
      title: 'Git : Branches, Historique & Récupération',
      i18n: {
        en: {
          title: 'Git: Branching, History & Recovery',
        },
      },
      questions: [
        {
          id: 'git-v3-index',
          question: 'Quelle différence entre working tree, index et commit dans Git ?',
          i18n: {
            en: {
              question: 'What is the difference between the working tree, index and commit?',
            },
          },
          answer:
            "Le working tree contient les fichiers locaux. L'index prépare l'instantané du prochain commit ; commit crée cet instantané. fetch actualise les refs distantes, pull intègre selon configuration et push propose une mise à jour distante.",
          example:
            'Modifier deux fichiers, git add un seul puis git commit : seul le fichier indexé entre dans le commit.',
          code: 'git status\ngit diff\ngit add src/example.ts\ngit diff --staged',
          language: 'bash',
          deepDive:
            "Utilisez git status, git diff et git diff --staged pour comprendre l'état avant un commit. Ne supposez pas que les fichiers non suivis sont sauvegardés.",
        },
        {
          id: 'git-9',
          question:
            "Quand choisir git merge, git rebase ou squash merge, et quelle est la règle d'or du rebase ?",
          i18n: {
            en: {
              question:
                'When should you choose git merge, git rebase, or squash merge, and what is the golden rule of rebase?',
            },
          },
          answer:
            "merge intègre des historiques et peut fast-forward si aucun commit de fusion n'est nécessaire. rebase rejoue des commits et réécrit leurs IDs. Squash merge réduit les commits d'une branche en un seul changement sur la cible. Évitez de réécrire une branche partagée.",
          code: 'git fetch origin\ngit rebase origin/main\n# Si la branche personnelle était déjà publiée :\n# git push --force-with-lease=refs/heads/ma-branche:<sha-distant-vérifié>',
          language: 'bash',
          deepDive:
            'Pour une réécriture autorisée et nécessaire, force-with-lease avec un SHA attendu explicite protège une ref distante contre les changements concurrents, y compris si un fetch de fond a changé la référence locale.',
          example:
            "Avant une PR, rebase d'une branche personnelle ; sur main partagé, merge selon politique du dépôt.",
        },
        {
          id: 'git-v3-conflicts',
          question: 'Comment résoudre et vérifier un conflit de fusion ?',
          i18n: {
            en: {
              question: 'How do you resolve and verify a merge conflict?',
            },
          },
          answer:
            "Inspectez les trois versions et l'intention des changements. Modifiez le résultat pour préserver les deux comportements utiles, vérifiez avec git diff et les tests, puis marquez les fichiers résolus. Continuez merge/rebase selon l'opération en cours.",
          example:
            'Deux commits modifient une validation : combiner les règles métier plutôt que choisir systématiquement ours ou theirs.',
          deepDive:
            "Avant d'abandonner une opération, assurez-vous que vos changements sont sauvegardés ; utilisez merge --abort ou rebase --abort selon le contexte. Ne forcez pas main.",
        },
        {
          id: 'git-12',
          question:
            'Comment annuler un commit ou récupérer un travail perdu (reset, revert, reflog, bisect) ?',
          i18n: {
            en: {
              question:
                'How do you undo commits or recover lost work (reset, revert, reflog, bisect)?',
            },
          },
          answer:
            'revert crée un nouveau commit inverse adapté à un historique partagé. reset déplace la ref locale et peut modifier index/working tree. reflog conserve des mouvements locaux ; les délais par défaut sont généralement 90 jours et 30 pour les entrées inatteignables, configurables. bisect recherche un commit fautif.',
          code: '# Retrouver un commit perdu après un mauvais reset\ngit reflog\ngit checkout -b rescue HEAD@{3}',
          language: 'bash',
          deepDive:
            'reflog ne garantit pas la récupération de fichiers jamais enregistrés. git bisect exige un test reproductible de chaque commit ; les commits non testables peuvent être ignorés.',
          example:
            "Après un reset accidentel, trouvez l'ancien SHA dans reflog et créez une branche rescue dessus avant d'autres modifications.",
        },
        {
          id: 'git-18',
          question: 'Comment choisir entre Trunk-Based Development et Git Flow ?',
          i18n: {
            en: {
              question: 'How do you choose between Trunk-Based Development and Git Flow?',
            },
          },
          answer:
            'Trunk-based development favorise les intégrations fréquentes sur une branche principale déployable, avec automatisation et branches courtes. Git Flow introduit des branches de développement et release distinctes. Choisissez selon la fréquence de livraison et le maintien de versions supportées.',
          deepDive:
            "Les feature flags séparent activation et déploiement mais doivent être retirés lorsqu'ils deviennent inutiles. Aucune taille de PR ne garantit à elle seule une bonne intégration.",
          example:
            'Une application SaaS peut intégrer de petits changements sur main ; une bibliothèque peut maintenir des branches de release.',
        },
      ],
    },
    {
      id: 'git-practices',
      title: 'Qualité, Revues de Code & Livraison',
      i18n: {
        en: {
          title: 'Quality, Code Reviews & Delivery',
        },
      },
      questions: [
        {
          id: 'meth-6',
          question:
            "Qu'est-ce qui caractérise une bonne revue de code (en tant qu'auteur et en tant que relecteur) ?",
          i18n: {
            en: {
              question: 'What makes a code review effective, both as author and as reviewer?',
            },
          },
          answer:
            "Une revue vérifie comportement, sécurité, cas limites, contrats, lisibilité et tests. L'auteur fournit un changement ciblé et explique pourquoi ; le reviewer distingue blocage et suggestion, avec commentaires concrets. Le formatage mécanique appartient autant que possible à l'outillage.",
          deepDive:
            "Demandez un test qui échoue avant le correctif et passe après. Évitez les remarques sur la personne ; explicitez le risque pour l'utilisateur.",
          example:
            'Une PR de pagination change le tri : le reviewer teste plusieurs dates identiques et le curseur plutôt que la seule mise en forme.',
        },
        {
          id: 'meth-5',
          question:
            "Comment équilibrer tests unitaires, tests d'intégration et TDD dans une équipe produit ?",
          i18n: {
            en: {
              question:
                'How do you balance unit tests, integration tests, and TDD in a product team?',
            },
          },
          answer:
            "Les tests unitaires isolent la logique, les tests d'intégration vérifient les frontières réelles et les tests bout-en-bout les parcours clés. Le TDD commence par un test de comportement en échec avant une implémentation et refactoring. Le niveau pertinent dépend du risque.",
          deepDive:
            "Les tests de contrat, sécurité et performance complètent la pyramide si justifiés. Un test instable doit être diagnostiqué, pas simplement relancé jusqu'au vert.",
          example:
            'Une règle de remise est testée unitairement ; une contrainte unique requiert une base réelle, et le paiement complet un parcours intégré.',
        },
        {
          id: 'meth-10',
          question:
            'Comment gérez-vous la dette technique concrètement face aux priorités produit ?',
          i18n: {
            en: {
              question: 'How do you manage technical debt alongside product priorities?',
            },
          },
          answer:
            "La dette technique est un coût futur lié à une décision ou à une dégradation du code. Priorisez selon l'impact sur fiabilité, évolution, risque ou délais. Documentez les compromis et convenez d'un moment approprié pour rembourser plutôt que réserver un pourcentage fixe.",
          deepDive:
            "Distinguez entretien régulier et dette structurelle. Une décision d'architecture importante peut être enregistrée dans un ADR avec contexte, options et conséquences.",
          example:
            'Une suite de tests lente bloque les livraisons : mesurez son temps, corrigez le goulot et observez le gain.',
        },
        {
          id: 'meth-2',
          question: 'Quelles différences pratiques entre Scrum et Kanban, et comment choisir ?',
          i18n: {
            en: {
              question:
                'What are the practical differences between Scrum and Kanban, and when does each fit best?',
            },
          },
          answer:
            "Scrum organise le travail avec un cadre de rôles, événements et itérations d'un mois maximum. Kanban visualise un flux, limite le travail en cours et améliore le temps de cycle. Les pratiques peuvent coexister ; le choix dépend du type de travail et besoin de feedback.",
          deepDive:
            "Expérimentez une limite WIP, observez cycle time et blocages puis ajustez. Évitez d'utiliser les points ou la vélocité pour comparer arbitrairement des équipes.",
          example:
            'Une équipe Scrum peut limiter les tickets simultanés sur son tableau Kanban pendant un Sprint.',
        },
      ],
    },
  ],
};
