import type { InterviewCategory } from '@core/models/interview.models';

export const gitCategory: InterviewCategory = {
  id: 'git',
  title: 'Git & Pratiques d\'Ingénierie',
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
      i18n: { en: { title: 'Git: Branching, History & Recovery' } },
      questions: [
        {
          id: 'git-9',
          question: 'Quand choisir git merge, git rebase ou squash merge, et quelle est la règle d\'or du rebase ?',
          i18n: { en: { question: 'When should you choose git merge, git rebase, or squash merge, and what is the golden rule of rebase?' } },
          answer:
            '- **`git merge`** conserve l\'historique exact avec un commit de fusion : fidèle mais vite bruité sur un gros dépôt.\n- **`git rebase`** rejoue vos commits au sommet de la branche cible pour garder un historique linéaire propre.\n- **Squash merge** (très courant en PR) regroupe tous les commits intermédiaires d\'une fonctionnalité en un seul commit atomique et lisible sur `main`.\n\n**Règle d\'or** : ne jamais rebaser une branche déjà partagée avec d\'autres développeurs (`main`, branche collective), car le rebase réécrit les SHA des commits et impose un `git push --force-with-lease`.',
          code: `# Mettre à jour sa branche perso proprement avant PR
git fetch origin
git rebase origin/main
git push --force-with-lease`,
          language: 'bash',
          deepDive: `# \`--force-with-lease\` vs \`--force\`

Utilisez toujours \`--force-with-lease\` au lieu de \`--force\` : Git refuse d'écraser la branche distante si un collègue ou un bot CI y a poussé un commit que vous n'avez pas encore récupéré.`,
        },
        {
          id: 'git-12',
          question: 'Comment annuler un commit ou récupérer un travail perdu (reset, revert, reflog, bisect) ?',
          i18n: { en: { question: 'How do you undo commits or recover lost work (reset, revert, reflog, bisect)?' } },
          answer:
            '- **Commit déjà poussé sur `main`** : utilisez **`git revert <sha>`**, qui crée un nouveau commit inversant les modifications sans réécrire l\'historique partagé.\n- **Commit encore local** : `git reset --soft HEAD~1` (annule le commit mais garde les fichiers stagés) ou `--mixed` (dé-stage).\n- **Erreur de rebase ou reset `--hard` accidentel** : **`git reflog`** garde l\'historique local de tous les mouvements de `HEAD` pendant ~30 jours, permettant de revenir à l\'état exact avant la fausse manipulation.\n- **Trouver quel commit a introduit un bug** : **`git bisect`** effectue une recherche dichotomique (`O(log n)`) sur l\'historique, automatisable avec un script de test.',
          code: `# Retrouver un commit perdu après un mauvais reset
git reflog
git checkout -b rescue HEAD@{3}`,
          language: 'bash',
          deepDive: `# \`git fetch\` vs \`git pull\` et \`git cherry-pick\`

- \`git fetch\` télécharge l'état distant sans toucher à votre branche locale ; \`git pull\` fait \`fetch\` + \`merge\` (ou \`rebase\` avec \`pull.rebase=true\`).
- \`git cherry-pick <sha>\` applique un commit ciblé (ex. un correctif de sécurité) sur une branche de release sans fusionner toute la branche source.`,
        },
        {
          id: 'git-18',
          question: 'Comment choisir entre Trunk-Based Development et Git Flow ?',
          i18n: { en: { question: 'How do you choose between Trunk-Based Development and Git Flow?' } },
          answer:
            '**Trunk-Based Development** repose sur une branche principale unique (`main`) toujours déployable et des branches très courtes (< 1–2 jours), combinées à des tests automatisés et des *feature flags*. C\'est le standard pour les apps web et SaaS en livraison continue : beaucoup moins de conflits de fusion et feedback rapide.\n\n**Git Flow** (`develop`, `release/*`, `hotfix/*`) ajoute une lourdeur importante et ne reste pertinent que lorsqu\'une équipe doit maintenir plusieurs versions majeures en parallèle (SDK, logiciels on-premise, firmware).',
          deepDive: `# Réduire les conflits de fusion à la source

Des Pull Requests petites (< 300 lignes), mergées quotidiennement et découplées de l'activation utilisateur grâce aux feature flags suppriment 90 % des conflits douloureux.`,
        },
      ],
    },
    {
      id: 'git-practices',
      title: 'Qualité, Revues de Code & Livraison',
      i18n: { en: { title: 'Quality, Code Reviews & Delivery' } },
      questions: [
        {
          id: 'meth-6',
          question: 'Qu\'est-ce qui caractérise une bonne revue de code (en tant qu\'auteur et en tant que relecteur) ?',
          i18n: { en: { question: 'What makes a code review effective, both as author and as reviewer?' } },
          answer:
            'Une revue efficace ne sert pas à traquer les points-virgules (c\'est le rôle du linter/Prettier en CI), mais à vérifier la **justesse fonctionnelle**, les **cas limites**, la **sécurité**, la **clarté de l\'architecture** et le partage de connaissance.\n\n- **En tant qu\'auteur** : soumettre des PR petites et focalisées sur un seul objectif, avec une description expliquant le *pourquoi* et comment tester, après s\'être relu soi-même.\n- **En tant que relecteur** : distinguer clairement les points bloquants (bug, faille, contrat cassé) des suggestions mineures (`nit:`), commenter le code et non la personne, et répondre dans la journée pour ne pas bloquer le flux.',
          deepDive: `# Automatiser ce qui n'exige pas d'intelligence humaine

Formatage, tri d'imports, règles de dépendances entre couches (ESLint boundaries, ArchUnit), couverture et sécurité basique doivent être validés par la CI avant même qu'un humain ouvre la PR.`,
        },
        {
          id: 'meth-5',
          question: 'Comment équilibrer tests unitaires, tests d\'intégration et TDD dans une équipe produit ?',
          i18n: { en: { question: 'How do you balance unit tests, integration tests, and TDD in a product team?' } },
          answer:
            'L\'objectif des tests n\'est pas un pourcentage de couverture artificiel, mais la **confiance lors du refactoring et du déploiement** :\n\n- **Tests unitaires** rapides et isolés sur la logique métier pure, les calculs, parseurs et machines à états.\n- **Tests d\'intégration** sur les frontières réelles (base de données via Testcontainers, endpoints HTTP, permissions) : ils capturent les bugs que les mocks masquent.\n- **Quelques tests E2E** uniquement sur les parcours critiques (inscription, paiement) car ils sont plus lents et fragiles.\n\nLe **TDD** (*Red → Green → Refactor*) brille particulièrement pour concevoir des algorithmes, APIs métier et corriger des bugs (écrire d\'abord le test qui reproduit le bug).',
          deepDive: `# Éviter les tests fragiles couplés à l'implémentation

Testez le **comportement observable** (entrées → sorties ou état persisté), pas les appels internes à des méthodes privées avec une cascade de \`verify()\` Mockito : sinon chaque refactoring légitime casse la suite de tests sans qu'aucun bug n'existe.`,
        },
        {
          id: 'meth-10',
          question: 'Comment gérez-vous la dette technique concrètement face aux priorités produit ?',
          i18n: { en: { question: 'How do you manage technical debt alongside product priorities?' } },
          answer:
            'Toute dette n\'est pas mauvaise : un raccourci **délibéré et documenté** pour valider une hypothèse produit rapidement est un choix rationnel, à condition de rembourser ce qui freine réellement l\'équipe.\n\nPour convaincre le produit, ne parlez pas de « beau code » : traduisez la dette en **impact mesurable** (délai de livraison rallongé, taux d\'incidents en production, temps d\'onboarding). Traitez-la de deux façons : en continu sur les fichiers touchés (*Boy Scout Rule* sur des refactorings localisés) et via des chantiers ciblés priorisés dans la roadmap (15–20 % de capacité) pour les sujets structurels.',
          deepDive: `# Documenter les décisions avec des ADR

Un **ADR (Architecture Decision Record)** d'une page dans le dépôt consigne le contexte, la décision prise, les alternatives écartées et les compromis acceptés. Six mois plus tard, l'équipe sait *pourquoi* un choix existe avant de le remettre en cause.`,
        },
        {
          id: 'meth-2',
          question: 'Quelles différences pratiques entre Scrum et Kanban, et comment choisir ?',
          i18n: { en: { question: 'What are the practical differences between Scrum and Kanban, and when does each fit best?' } },
          answer:
            '- **Scrum** organise le travail en itérations fixes (*sprints* de 1 à 2 semaines) avec un objectif clair, une revue de démonstration et une rétrospective régulière. Adapté aux équipes produit qui construisent des fonctionnalités planifiables.\n- **Kanban** fonctionne en **flux continu** sans sprint imposé, piloté par des **limites WIP** (*Work In Progress*) pour éviter que 10 tâches restent bloquées à 90 % et optimiser le *cycle time*. Adapté aux équipes plateforme, ops, support ou maintenance à forte variabilité.\n\nDans les deux cas, le plus important reste une **Definition of Done** claire (tests, revue, monitoring, doc) et des rétrospectives suivies d\'actions concrètes.',
          deepDive: `# Pourquoi les limites WIP accélèrent la livraison

Travailler sur 5 tâches en parallèle multiplie le changement de contexte et rallonge le délai de livraison de chaque fonctionnalité. Limiter le nombre de tickets en cours force l'équipe à finir (et relire) avant de démarrer du nouveau travail.`,
        },
      ],
    },
  ],
};