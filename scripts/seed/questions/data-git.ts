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
            'Le working tree contient les fichiers locaux. L’index prépare l’instantané du prochain commit ; commit crée cet instantané. fetch actualise les références de suivi distant sans intégrer ; pull effectue fetch puis intègre (merge ou rebase selon configuration) ; push demande la mise à jour des références distantes.',
          example:
            'Modifier deux fichiers déjà suivis et indexer un seul : le commit contient l’instantané de l’index, avec la modification du premier et l’ancienne version du second.',
          code: 'git status\ngit diff\ngit add src/example.ts\ngit diff --staged',
          language: 'bash',
          deepDive:
            "## Trois états différents d'un fichier\n\nModifiez `a.ts` et `b.ts` puis faites `git add a.ts`. `git diff` montre les changements entre working tree et index (dont b non indexé) ; `git diff --staged` montre les différences entre le prochain instantané et HEAD (a). `git commit` crée un instantané complet des fichiers suivis selon l'index, pas un paquet qui ne contiendrait que a : b garde sa version précédente dans le commit.\n\nAprès `git add a.ts`, une nouvelle modification de a n'est pas automatiquement indexée. Un fichier peut donc avoir simultanément des différences staged et unstaged. `git status` permet de distinguer états et fichiers non suivis ; ces derniers ne sont pas sauvés par un commit tant qu'ils ne sont pas ajoutés.\n\n`git fetch` met à jour les références distantes locales ; `pull` récupère puis intègre selon la configuration. `push` demande de déplacer une référence distante et peut être refusé sur un historique divergent. Avant un commit, inspectez les deux diffs, évitez d'indexer des secrets et vérifiez précisément les fichiers concernés.\n\n[Référence](https://git-scm.com/docs/git)",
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
            "## Trois manières de présenter le même travail\n\nUne branche diverge de main : un merge peut créer un commit avec deux parents, conservant l'historique des deux branches. Si main est seulement ancêtre de la branche, un fast-forward peut suffire selon la politique. Un rebase rejoue les commits sur une nouvelle base : leurs hashes changent et chaque conflit peut être rencontré au moment du replay. Un squash merge présente un changement unique sur la cible sans préserver tous les commits de la branche comme ancêtres du commit final.\n\nPour une branche personnelle en préparation de PR, rebase peut simplifier une série de commits. Sur une branche partagée, ne réécrivez pas l'historique à l'insu des autres. Un push forcé peut écraser des commits ; même force-with-lease doit être limité à la référence autorisée avec un SHA attendu vérifié. Un merge normal protège mieux l'historique partagé.\n\nLa qualité du résultat dépend des tests et de l'intention, pas de l'esthétique du graphe. Choisissez avec l'équipe : conserver les étapes utiles pour le diagnostic ou livrer une unité cohérente au squash. Vérifiez le diff final contre main après résolution.\n\n[Référence](https://git-scm.com/docs/git-rebase/)",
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
            "## Résoudre une divergence de comportement\n\nGit rapporte un conflit lorsque les changements ne peuvent être fusionnés automatiquement. Comprendre la base commune, les versions des deux côtés et la règle métier évite de choisir aveuglément « ours » ou « theirs » (le sens peut surprendre lors d'un rebase). Ouvrez le fichier, inspectez les diff des commits et reconstruisez le comportement voulu. Un conflit de suppression/modification demande de décider si la fonctionnalité doit survivre, pas seulement retirer des marqueurs.\n\nAprès édition, exécutez les tests qui couvrent les deux intentions, puis `git add <fichier>` et vérifiez `git diff --staged`. Utilisez `git rebase --continue` si un rebase est en cours, ou terminez le merge selon son état. `git status` décrit l'opération en cours. Si l'opération doit être abandonnée, vérifiez que les changements locaux importants ont été sauvegardés avant `--abort`.\n\nUn conflit résolu textuellement peut encore produire une régression sémantique (deux validations contradictoires, changement de contrat). Testez la version intégrée ; ne forcez pas la branche principale pour faire disparaître un conflit.\n\n[Référence](https://git-scm.com/docs/user-manual)",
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
          code: '# Identifier puis préserver le SHA exact du commit perdu\ngit reflog\n# Remplacer <sha> par le SHA vérifié dans le reflog :\n# git branch rescue <sha>',
          language: 'bash',
          deepDive:
            "## Annuler un changement n'est pas récupérer un fichier perdu\n\n`git revert <commit>` ajoute un commit qui inverse les changements sélectionnés : utile dans un historique partagé. `git reset --soft` déplace HEAD en laissant index et working tree ; `--mixed` remet aussi l'index ; `--hard` peut effacer des changements de fichiers suivis, donc vérifiez/sauvegardez avant. `git restore` sert à restaurer les fichiers et peut également supprimer des modifications locales si mal utilisé.\n\nLe reflog enregistre localement des mouvements de références et peut permettre de retrouver un commit après reset/rebase. Les entrées expirent selon configuration (souvent 90 jours, 30 pour certaines entrées inatteignables) : ce n'est pas un backup. Pour retrouver un travail, inspectez `git reflog`, identifiez le SHA puis créez une branche de secours dessus. Des fichiers jamais committés/indexés ne sont pas nécessairement récupérables.\n\nSi le problème est un bug apparu entre deux commits, `git bisect` cherche une frontière avec un test reproductible. Il ne garantit pas de retrouver une cause unique si le test est instable ou si le comportement a alterné entre bon et mauvais.\n\n[Référence](https://git-scm.com/docs/git)",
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
            "## Structure de branches et fréquence de livraison\n\nTrunk-based development favorise des intégrations fréquentes vers une branche principale en état déployable, petites PR, tests rapides et capacité à revenir sur un défaut. Des feature flags peuvent dissocier livraison et activation ; ils ajoutent des états à tester et doivent être retirés lorsqu'ils n'ont plus d'utilité. Git Flow introduit des branches de développement, release et hotfix, ce qui facilite certains cycles versionnés, mais multiplie les merges et sources de divergence.\n\nUne plateforme déployée plusieurs fois par jour par une équipe unique bénéficie souvent d'une stratégie principale simple. Une bibliothèque qui maintient deux versions supportées peut avoir des branches de maintenance explicites sans reproduire tout Git Flow. Définissez qui peut intégrer, quels gates doivent passer, comment un hotfix est réintégré sur les branches pertinentes.\n\nMesurez le temps de fusion, fréquence des conflits, temps entre commit et mise en production, capacité de repli et qualité. Ne choisissez pas le workflow par mode : une branche courte sans tests ne garantit pas une bonne intégration.\n\n[Référence](https://git-scm.com/docs/user-manual)",
          example:
            'Une application SaaS peut intégrer de petits changements sur main ; une bibliothèque peut maintenir des branches de release.',
        },
        {
          id: 'git-v4-cherry-pick',
          question:
            'Un correctif est sur main mais manque à la branche de maintenance : comment le reporter ?',
          i18n: {
            en: { question: 'How do you backport a fix from main to a maintenance branch?' },
          },
          answer:
            'Depuis une branche propre issue de la version maintenue, cherry-pick applique le changement du commit sélectionné, sans fusionner les autres modifications. Résolvez les conflits, puis vérifiez que le correctif fonctionne dans cette version.',
          example:
            'Un patch de validation est compatible avec la branche release/2.1 ; ajoutez -x pour documenter l’origine et exécutez les tests de cette version.',
          deepDive:
            "## Porter un correctif ciblé\n\nUn cherry-pick rejoue les changements d'un commit sur la branche courante et produit normalement un nouveau commit avec un autre SHA. Sur une branche de maintenance, il permet d'appliquer un correctif déjà dans main sans intégrer toutes les nouvelles fonctionnalités. Vérifiez que le correctif ne dépend pas d'un commit plus ancien absent de la branche (API, migration, dépendance). Sélectionner une série de commits peut nécessiter un ordre précis.\n\nAvec `git cherry-pick -x <sha>` dans une branche appropriée, le message conserve normalement la référence au commit source pour les cas où c'est utile. Si un conflit survient, résolvez en fonction du contrat de la version cible, indexez, puis continuez l'opération. Si la cible possède déjà le changement, un résultat vide peut être légitime ; inspectez avant de forcer un commit.\n\nTestez le bug sur la branche de maintenance et son correctif, y compris les incompatibilités propres à cette version. Un merge ultérieur peut rencontrer des changements dupliqués ; documentez le portage pour que l'équipe sache quelles versions contiennent le correctif.\n\n[Référence](https://git-scm.com/docs/git)",
          language: 'bash',
          code: 'git switch -c backport/fix-validation origin/release/2.1\ngit cherry-pick -x <commit-du-correctif>\n# Après résolution éventuelle :\n# git add <fichier> && git cherry-pick --continue',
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
            "## Une revue efficace respecte le périmètre et le risque\n\nL'auteur fournit un changement compréhensible, son intention, les choix et les vérifications. Le reviewer lit d'abord le contrat (que doit faire le produit ?), puis les chemins heureux et d'erreur, responsabilités, permissions, complexité et tests. Le style mécanique relève du formatter/linter lorsque disponible. Les commentaires distinguent une correction bloquante d'une suggestion ou d'une question.\n\nExemple de remarque utile : « Dans la pagination, deux commandes peuvent partager created_at ; le curseur doit aussi inclure id, sinon la suivante peut disparaître. Peux-tu ajouter un test avec mêmes dates ? » Le risque est concret, relié au comportement et vérifiable. Une remarque « je préfère une autre architecture » sans coût démontré peut retarder gratuitement la livraison.\n\nVérifiez sur la vraie frontière quand nécessaire : test SQL pour une contrainte, test UI pour une interaction, test d'autorisation sur deux comptes. Un feedback recevable s'attache au code, pas à la personne ; si les interprétations changent, clarifiez le besoin avec les responsables plutôt que bloquer pour une préférence.\n\n[Référence](https://google.github.io/eng-practices/review/reviewer/looking-for)",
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
            'Un test unitaire cible une règle ou un composant isolé ; un test d’intégration vérifie une frontière réelle ; un end-to-end exerce un parcours utilisateur complet. En TDD, écrivez un test qui échoue, faites-le passer avec le changement minimal puis refactorez sans casser le comportement. Choisissez le niveau selon le risque.',
          deepDive:
            "## Une stratégie basée sur les risques\n\nLes tests unitaires couvrent la logique pure et sont rapides. Les tests d'intégration vérifient les frontières qui ne peuvent pas être prouvées avec des mocks : contrainte PostgreSQL, sérialisation, sécurité, transaction. Les tests de parcours vérifient les étapes critiques réelles (création de commande, paiement avec échec et reprise). La répartition n'est pas un pourcentage fixe ; elle dépend du risque et de la capacité à diagnostiquer rapidement les défauts.\n\nLe TDD exprime un comportement par un test qui échoue pour une raison comprise, écrit le minimum pour le faire passer puis refactorise en gardant le comportement. Un test qui passe avant le correctif ne prouve pas qu'il couvre le défaut. Une assertion uniquement sur les appels internes peut casser lors d'un refactoring sans erreur utilisateur.\n\nPour une règle de remise, test unitaire avec cas limites ; pour une contrainte concurrente, vraie base et deux transactions ; pour l'affichage d'une erreur, flux UI. Mesurez durée et instabilité : une suite fréquemment relancée jusqu'au vert doit être diagnostiquée, plutôt que considérée comme preuve de qualité.\n\n[Référence](https://junit.org/junit5/docs/current/user-guide/)",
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
            "## Exprimer le coût de la dette en impact\n\nUne dette technique est un coût futur : par exemple, une règle métier copiée dans trois endpoints fait que chaque correction touche trois endroits et risque d'en oublier un. Documentez le problème observable, les conséquences (temps, erreurs, coût de maintenance), les options et un périmètre de correction. La dette n'est pas toute différence de style ni chaque code impératif susceptible d'être abstrait.\n\nSupposez qu'un bug récurrent de facturation provienne du calcul dupliqué. Mesurez les régressions et proposez un petit refactoring qui unifie l'invariant derrière des tests de contrat, sans migrer simultanément tout le framework. Pour une dette à risque imminent de sécurité, le traitement ne relève pas d'un simple budget de confort ; rendez le compromis explicite et escaladez selon le processus établi.\n\nUn ADR peut enregistrer une décision importante et ses alternatives. Fixez un signal pour revisiter une dette (usage, volume, coût récurrent), vérifiez le gain après modification. Un pourcentage fixe réservé au refactoring ne remplace ni l'arbitrage ni l'évidence du besoin.\n\n[Référence](https://google.github.io/eng-practices/review/reviewer/standard.html)",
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
            "## Cadre de planification et amélioration du flux\n\nScrum organise le travail par un Sprint d'une durée fixe d'un mois ou moins, autour d'un objectif et d'un incrément utilisable conforme à la Definition of Done. Les accountabilities, événements et artefacts structurent la transparence et les adaptations. Kanban met l'accent sur une stratégie de gestion du flux : visualiser le travail, contrôler la quantité en cours, gérer activement les éléments et améliorer le système. Les deux approches peuvent coexister (par exemple limiter le WIP pendant un Sprint).\n\nUne équipe dont les incidents interrompent fréquemment les travaux doit rendre les blocages visibles, définir une politique d'urgence et limiter les tâches ouvertes. Mesurez WIP, âge des éléments, temps de cycle et débit pour évaluer un changement. Les estimations ou la vélocité ne sont pas une mesure universelle de performance individuelle ou comparables entre équipes.\n\n**Cas :** si les tickets restent bloqués en revue, commencer davantage de développements ne résout pas la file. Expérimentez une limite de travaux en cours et aidez la revue, puis comparez temps de cycle et défauts. Choisissez des pratiques qui améliorent la livraison réelle, pas un rituel supplémentaire.\n\n[Référence](https://scrumguides.org/scrum-guide.html)",
          example:
            'Une équipe Scrum peut limiter les tickets simultanés sur son tableau Kanban pendant un Sprint.',
        },
        {
          id: 'git-v4-bisect-run',
          question:
            'Un test échoue aujourd’hui mais passait il y a 40 commits : comment isoler la régression ?',
          i18n: {
            en: {
              question: 'How do you identify a regression introduced within the last 40 commits?',
            },
          },
          answer:
            'Utilisez git bisect avec un commit bon connu, un mauvais et un test reproductible. Chaque étape réduit l’intervalle par recherche binaire ; bisect run automatise la décision. Distinguez échec métier et commit impossible à tester.',
          example:
            'Un script regression.sh retourne 0 si le comportement est correct, 1 si la régression est présente, 125 si le commit est impossible à tester.',
          deepDive:
            "## Réduire une recherche à un test fiable\n\nAvant bisect, trouvez un commit bon et un commit mauvais observés dans un environnement comparable. Préparez un test script qui renvoie 0 si le comportement est correct et un code d'échec approprié si le bug est reproduit ; le code 125 peut signaler un commit à ignorer (par exemple impossible à compiler pour une raison indépendante). Assurez-vous que les versions des dépendances restent testables à chaque révision.\n\n`git bisect start`, `git bisect bad <sha-bad>`, `git bisect good <sha-good>` puis `git bisect run ./check-regression.sh` utilisent les états voisins pour réduire l'intervalle de commits. À l'issue, inspectez le premier commit signalé et confirmez avec le parent et les tests. `git bisect reset` revient à la position de départ : faites ce travail dans une branche/checkout de test sans modifications non sauvées.\n\nSi la panne dépend d'une horloge, de données externes ou de concurrence aléatoire, stabilisez le critère avant bisect. Vérifiez la cause métier : le commit identifié peut simplement rendre observable une erreur plus ancienne.\n\n[Référence](https://git-scm.com/docs/git)",
          language: 'bash',
          code: 'git bisect start\ngit bisect bad HEAD\ngit bisect good <commit-bon>\n# Script de test indépendant du checkout :\ngit bisect run /tmp/regression.sh\ngit bisect reset',
        },
      ],
    },
  ],
};
