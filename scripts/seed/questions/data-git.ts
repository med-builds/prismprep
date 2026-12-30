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
      title: 'Fondamentaux Git',
      i18n: {
        en: {
          title: 'Git Fundamentals',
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
            'Le working tree contient les fichiers locaux. L’index prépare l’instantané du prochain commit ; commit crée cet instantané. Le contenu d’un fichier peut différer simultanément entre HEAD, index et working tree.',
          example:
            'Modifier a.txt et b.txt puis indexer seulement a.txt : le prochain commit inclut la nouvelle version de a.txt et l’ancienne version de b.txt.',
          code: 'git status\ngit diff\ngit add -- a.txt\ngit diff --staged\ngit commit -m "fix: corriger a"\ngit status # b.txt reste modifié localement',
          language: 'bash',
          deepDive:
            "## Trois états différents d'un fichier\n\nModifiez a.txt et b.txt, déjà suivis, puis faites git add -- a.txt. git diff compare working tree et index : il montre b.txt, mais pas la version de a.txt déjà indexée. git diff --staged compare l'index et HEAD : il montre a.txt. git commit crée un instantané complet des fichiers suivis selon l'index, pas un paquet qui ne contiendrait que a : b garde sa version précédente dans le commit.\n\nAprès git add, une nouvelle modification du même fichier n'est pas automatiquement indexée. Un fichier peut donc avoir simultanément des différences staged et unstaged. git status distingue également les fichiers non suivis, que commit ne sauvegarde pas tant qu'ils ne sont pas ajoutés. git add -p permet de sélectionner les morceaux pertinents d'un changement ; une partie d'un fichier peut rester hors du prochain commit.\n\nAvant d'enregistrer un changement, inspectez le diff indexé et faites les tests adaptés. Évitez git add . dans une arborescence mêlant plusieurs sujets ou des fichiers sensibles. Un commit ordinaire ne publie rien et ne change pas les données d'un autre clone. Son parent et son instantané permettent ensuite de comparer l'état précédent avec le nouvel état.\n\n[Référence](https://git-scm.com/docs/git-add)",
        },
        {
          id: 'git-v7-head',
          question: 'Qu’est-ce qu’une branche Git, HEAD et un detached HEAD ?',
          i18n: {
            en: {
              question: 'What are a Git branch, HEAD, and a detached HEAD?',
            },
          },
          answer:
            'Une branche est une référence mobile vers un commit. HEAD désigne normalement la branche courante ; chaque commit fait avancer cette branche. En detached HEAD, HEAD désigne directement un commit. On peut examiner ou tester cet état ; créer une branche protège un nouveau commit avant de repartir.',
          example:
            'Sur main, créer fix/prix avec git switch -c : les deux références désignent d’abord le même commit. Le prochain commit sur fix/prix n’avance pas main.',
          code: 'git switch -c fix/prix\ngit branch --show-current # fix/prix\ngit rev-parse HEAD\n# Examiner un commit vérifié sans changer une branche :\ngit switch --detach HEAD~1\ngit branch --show-current # aucune branche courante\ngit switch fix/prix',
          language: 'bash',
          deepDive:
            "## Une branche n'est pas une copie de dossier\n\nLes commits forment un graphe : chacun contient une référence à son ou ses parents ainsi qu'à un instantané. Une branche se contente de pointer vers un commit. Deux branches peuvent viser le même commit sans dupliquer tous les fichiers. Lorsque HEAD désigne une branche, un nouveau commit fait avancer sa référence. Les autres branches restent inchangées.\n\nPour tester une ancienne version, git switch --detach permet de se placer directement sur un commit. Si l'on crée un nouveau commit dans cet état puis revient sur main sans conserver de référence, il risque de devenir difficile à retrouver. Avant de quitter cet état, git switch -c rescue crée une branche au commit actuel. Dans l'exemple, HEAD~1 suppose que le commit possède un premier parent ; il n'est pas valide au premier commit sans parent.\n\nChanger de branche met à jour les fichiers suivis et l'index pour refléter la cible. Git peut refuser le changement si des modifications locales seraient écrasées. Ne forcez pas le changement pour contourner ce refus : sauvegardez ou isolez d'abord votre travail. git log --graph --oneline --decorate aide à voir les références et leurs ancêtres.\n\n[Référence](https://git-scm.com/docs/git-switch)",
        },
        {
          id: 'git-v7-history',
          question:
            'Comment examiner l’état actuel et retrouver l’origine d’une modification dans Git ?',
          i18n: {
            en: {
              question:
                'How do you inspect current changes and trace where a change came from in Git?',
            },
          },
          answer:
            'status résume l’état des fichiers ; diff compare des états, avec --staged pour le prochain commit. log parcourt les commits, show examine un objet et blame attribue les lignes actuelles à des commits. Blame indique une provenance apparente, pas la cause du bug ni son responsable.',
          example:
            'Une validation a changé : consulter log -- fichier, examiner le commit avec show puis lire les tests associés. Blame peut retrouver la dernière modification de chaque ligne.',
          code: 'git status --short\ngit diff\ngit diff --staged\ngit log --oneline -- validation.txt\ngit show HEAD -- validation.txt\ngit blame -- validation.txt',
          language: 'bash',
          deepDive:
            "## Partir d'une preuve plutôt que d'une supposition\n\ngit status --short distingue les modifications de l'index, celles du working tree et les fichiers non suivis. git diff ne montre pas les fichiers non suivis ni les modifications déjà indexées ; git diff --staged complète ce diagnostic. Pour comparer deux révisions, git diff A B examine leurs états. git log --oneline A..B indique les commits accessibles depuis B mais pas depuis A : cette liste n'est pas un diff de fichiers.\n\ngit log -- chemin limite l'historique aux changements pertinents du fichier. Si le fichier a changé de nom, git log --follow -- chemin peut poursuivre son historique pour ce fichier. git show SHA montre les informations du commit et ses changements ; pour un merge, examinez les parents pertinents car le diff combiné n'est pas forcément le diff attendu. git blame -- chemin attribue chaque ligne de la version examinée au dernier commit correspondant selon l'algorithme ; un déplacement ou un reformatage peut masquer l'intention précédente. Le contexte métier, les tests et la discussion de la PR restent indispensables.\n\nSi une régression est signalée, commencez par vérifier la version réellement déployée et l'état de votre clone. Reproduisez le défaut avant de conclure à partir d'une simple ligne modifiée.\n\n[Référence](https://git-scm.com/docs/git-log)",
        },
        {
          id: 'git-v7-remotes',
          question:
            'Quelle différence entre fetch, pull, push, origin/main et la branche upstream ?',
          i18n: {
            en: {
              question:
                'What is the difference between fetch, pull, push, origin/main and an upstream branch?',
            },
          },
          answer:
            'fetch récupère les objets et met à jour les références de suivi distant sans intégrer dans la branche active. pull récupère puis intègre selon l’option ou la configuration. push demande une mise à jour des références distantes. origin/main est une référence locale du dernier état distant connu ; upstream est le suivi configuré d’une branche.',
          example:
            'Après git fetch origin, une nouvelle avance de origin/main est visible mais main reste inchangée. git pull --ff-only refuse d’intégrer si un fast-forward n’est pas possible.',
          code: '# Sur main, sans modifications locales :\ngit fetch origin\ngit log --oneline main..origin/main\ngit pull --ff-only origin main\n# Depuis une nouvelle branche personnelle :\ngit switch -c fix/prix\ngit push -u origin fix/prix',
          language: 'bash',
          deepDive:
            "## Synchroniser sans confondre les références\n\norigin est un nom de remote, pas une constante du langage Git. origin/main est une référence de suivi enregistrée dans votre clone ; elle ne représente pas une connexion permanente au serveur. fetch actualise ces références selon les refspecs configurées et ne modifie normalement pas les fichiers de la branche active. Consultez git remote -v et git branch -vv pour savoir quel serveur et quelle branche upstream sont utilisés.\n\npull combine récupération et intégration. L'option --ff-only accepte uniquement une avancée linéaire et échoue si les historiques divergent ; elle rend cette décision explicite au lieu d'introduire un merge inattendu. Sur une branche de travail personnelle, le choix de rebase ou merge dépend de la politique du projet. Si le push non forcé est refusé pour divergence, récupérez et examinez les nouveaux commits et intégrez le travail, plutôt que d'écraser la référence distante.\n\ngit push -u origin fix/prix publie la branche fix/prix vers celle du même nom et configure son suivi si l'opération aboutit. Ce suivi permet ensuite à certaines commandes d'utiliser la branche upstream sans la préciser. Les permissions, protections de branche et contrôles côté serveur peuvent toujours refuser un push. Le passage par une PR n'est pas une fonctionnalité du protocole Git lui-même.\n\n[Référence](https://git-scm.com/docs/git-pull)",
        },
        {
          id: 'git-v7-ignore',
          question:
            'Pourquoi .gitignore ne suffit-il pas à retirer un fichier déjà suivi, notamment un secret ?',
          i18n: {
            en: {
              question:
                'Why does .gitignore not remove an already tracked file, including a secret?',
            },
          },
          answer:
            '.gitignore exclut des chemins non suivis ; il ne rend pas un fichier déjà suivi invisible. git rm --cached retire le fichier de l’index en conservant la copie locale. Si un secret a été committé ou publié, révoquez ou faites tourner la valeur, puis coordonnez la réponse à l’incident et l’éventuel nettoyage d’historique.',
          example:
            'Un local.properties contenant uniquement une valeur fictive a été suivi par erreur. Après ajout à .gitignore et retrait de l’index, le fichier reste sur disque et disparaît du prochain instantané suivi.',
          code: '# Exemple avec un fichier local non sensible pour le test :\nprintf "/local.properties\\n" >> .gitignore\ngit rm --cached -- local.properties\ngit add -- .gitignore\ngit diff --staged\ngit commit -m "chore: ignorer la configuration locale"\ngit check-ignore -v local.properties',
          language: 'bash',
          deepDive:
            "## Prévenir l'indexation et limiter un incident\n\nUn motif .gitignore porte sur les fichiers non suivis. Si le fichier est déjà dans l'index, Git continue de suivre ses changements jusqu'à son retrait explicite. git ls-files -- chemin vérifie le suivi ; git check-ignore -v indique la règle d'exclusion applicable pour un fichier non suivi. Pour arrêter le suivi sans supprimer le fichier local, git rm --cached -- chemin prépare sa suppression de l'index. Le commit suivant ne contient plus le fichier, mais les anciens commits restent accessibles. Les autres clones qui mettent à jour un fichier auparavant suivi peuvent constater sa suppression ; prévoyez un exemple de configuration sans secret et documentez sa création locale.\n\nPour une vraie clé exposée, ne collez pas sa valeur dans le terminal, dans une PR, dans le ticket d'incident ni dans un test. Révoquez ou faites tourner la valeur auprès du fournisseur. Vérifiez le périmètre d'accès et les usages éventuels. Réécrire l'historique n'est pas toujours nécessaire après rotation, et ne supprime pas les copies, forks ou caches détenus ailleurs. Si un nettoyage est requis, organisez-le avec les propriétaires du dépôt et les équipes concernées, sans improviser de push forcé. Une règle d'exclusion et un contrôle de secrets empêchent de nouvelles expositions, pas celles déjà survenues.\n\n[Référence](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)",
        },
      ],
    },
    {
      id: 'git-collaboration',
      title: 'Collaboration et intégration',
      i18n: {
        en: {
          title: 'Collaboration and Integration',
        },
      },
      questions: [
        {
          id: 'git-9',
          question: 'Quand choisir git merge, git rebase ou squash merge ?',
          i18n: {
            en: {
              question: 'When should you choose git merge, git rebase or a squash merge?',
            },
          },
          answer:
            'merge intègre des historiques et peut effectuer un fast-forward. rebase rejoue des commits sur une nouvelle base et réécrit leurs IDs lorsqu’ils sont recréés. squash merge prépare un changement unique sur la cible sans préserver les commits de la branche comme ancêtres du résultat. Évitez de réécrire une branche partagée.',
          example:
            'Une branche personnelle peut être rebasée avant sa revue ; un merge conserve les étapes utiles ; un squash rassemble de petits commits intermédiaires en un changement métier cohérent.',
          code: '# Depuis une branche personnelle propre :\ngit fetch origin\ngit rebase origin/main\ngit log --oneline origin/main..HEAD\ngit diff origin/main...HEAD',
          language: 'bash',
          deepDive:
            "## Trois manières de présenter le même travail\n\nUne branche diverge de main : un merge peut créer un commit avec deux parents, conservant les historiques accessibles des deux branches. Si main est seulement ancêtre de la branche de travail, un fast-forward peut suffire selon la politique. Un rebase rejoue les commits sur une nouvelle base, ce qui produit généralement d'autres hashes ; des conflits peuvent apparaître à chaque étape du replay. Un squash merge présente un changement unique sur la cible sans préserver tous les commits de la source comme ancêtres. Avec git merge --squash, les changements sont préparés dans l'index ; il faut ensuite créer le commit séparément.\n\nPour une branche personnelle, rebase peut faciliter la lecture de la série de changements. Sur une branche déjà utilisée par d'autres développeurs, préférer une opération qui préserve l'historique partagé. Une réécriture après publication exige un accord explicite et une protection de la référence distante ; cette opération n'est pas indispensable au rebase local présenté ici.\n\nLa qualité du résultat dépend des tests et de l'intention, pas seulement de l'esthétique du graphe. Choisissez avec l'équipe : conserver des étapes utiles à bisect ou livrer une unité cohérente au squash. Vérifiez le diff final contre main après résolution et exécutez les tests dans la version intégrée.\n\n[Référence](https://git-scm.com/docs/git-rebase)",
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
          id: 'git-v4-cherry-pick',
          question:
            'Un correctif est sur main mais manque à la branche de maintenance : comment le reporter ?',
          i18n: {
            en: {
              question: 'How do you backport a fix from main to a maintenance branch?',
            },
          },
          answer:
            'Depuis une branche propre issue de la version maintenue, cherry-pick applique le changement du commit sélectionné, sans fusionner les autres modifications. Résolvez les conflits, puis vérifiez que le correctif fonctionne dans cette version.',
          example:
            'Un patch de validation est compatible avec la branche release/2.1 ; ajoutez -x pour documenter l’origine et exécutez les tests de cette version.',
          deepDive:
            "## Porter un correctif ciblé\n\nUn cherry-pick rejoue les changements d'un commit sur la branche courante et produit normalement un nouveau commit avec un autre SHA. Sur une branche de maintenance, il permet d'appliquer un correctif déjà dans main sans intégrer toutes les nouvelles fonctionnalités. Vérifiez que le correctif ne dépend pas d'un commit plus ancien absent de la branche (API, migration, dépendance). Sélectionner une série de commits peut nécessiter un ordre précis.\n\nAvec `git cherry-pick -x <sha>` dans une branche appropriée, le message conserve normalement la référence au commit source pour les cas où c'est utile. Si un conflit survient, résolvez en fonction du contrat de la version cible, indexez, puis continuez l'opération. Si la cible possède déjà le changement, un résultat vide peut être légitime ; inspectez avant de forcer un commit.\n\nTestez le bug sur la branche de maintenance et son correctif, y compris les incompatibilités propres à cette version. Un merge ultérieur peut rencontrer des changements dupliqués ; documentez le portage pour que l'équipe sache quelles versions contiennent le correctif.\n\n[Référence](https://git-scm.com/docs/git-cherry-pick)",
          language: 'bash',
          code: 'git fetch origin\ngit switch -c backport/fix-validation origin/release/2.1\n# Remplacer SHA_CORRECTIF par le SHA vérifié.\ngit cherry-pick -x SHA_CORRECTIF\n# Après résolution éventuelle :\n# git add -- chemin && git cherry-pick --continue',
        },
        {
          id: 'git-v7-lease',
          question:
            'Comment publier prudemment une réécriture de sa branche personnelle avec --force-with-lease ?',
          i18n: {
            en: {
              question: 'How do you use --force-with-lease safely after rewriting your own branch?',
            },
          },
          answer:
            'Un push forcé autorise un déplacement non fast-forward. --force-with-lease avec le nom exact de la branche et le SHA distant explicitement attendu refuse l’opération si la référence n’est plus à cette valeur. C’est une protection conditionnelle, pas une autorisation de réécrire une branche partagée ou d’écraser des commits déjà connus.',
          example:
            'Une branche personnelle déjà publiée est rebasée. Si une autre personne a poussé entre la vérification du SHA distant et le push, le lease explicite refuse la mise à jour.',
          code: '# Branche personnelle fix/prix, réécriture explicitement autorisée uniquement.\ngit fetch origin\nexpected=$(git rev-parse refs/remotes/origin/fix/prix)\ngit log --oneline HEAD.."$expected"\n# Si des commits inattendus apparaissent : STOP. Sinon :\ngit rebase origin/main\ngit push --force-with-lease="refs/heads/fix/prix:$expected" origin HEAD:refs/heads/fix/prix',
          language: 'bash',
          deepDive:
            "## Une comparaison distante, pas une garantie de sécurité absolue\n\nUn push normal refuse une mise à jour qui exclurait des commits présents dans l'historique distant, sauf configuration exceptionnelle. Après rebase, ce refus est attendu pour certains commits déjà publiés. Le droit de réécrire doit toutefois être vérifié avant tout : branche personnelle clairement identifiée, personne ne travaillant sur cet historique, politique autorisant l'opération. Ne faites pas cela sur main, une branche de maintenance ou une branche partagée.\n\nAprès fetch, mémorisez le SHA distant que vous avez réellement examiné. Le log de l'exemple montre les commits accessibles depuis ce SHA mais pas depuis HEAD avant le rebase : tout commit inattendu doit faire interrompre la procédure. Transmettez le SHA attendu explicitement dans le lease et désignez une seule référence de destination. La forme sans SHA peut s'appuyer sur une référence de suivi que des fetch automatiques actualisent à votre insu. Une comparaison explicite rejette une modification distante concurrente même si un outil a ensuite rafraîchi vos références locales.\n\nUn refus du lease n'est jamais un signal pour remplacer l'option par --force. Inspectez les nouveaux commits et décidez avec leurs auteurs. Même un lease valide n'interdit pas de perdre un commit que vous aviez déjà observé : le contrôle de l'intention et la sauvegarde restent nécessaires. Protégez les branches importantes côté serveur.\n\n[Référence](https://git-scm.com/docs/git-push)",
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
      ],
    },
    {
      id: 'git-recovery',
      title: 'Annulation, récupération et diagnostic',
      i18n: {
        en: {
          title: 'Undo, Recovery and Diagnosis',
        },
      },
      questions: [
        {
          id: 'git-12',
          question: 'Quand utiliser git reset ou git revert pour annuler un commit ?',
          i18n: {
            en: {
              question: 'When should you use git reset or git revert to undo a commit?',
            },
          },
          answer:
            'revert crée un nouveau commit qui inverse les changements du commit sélectionné, adapté à un historique partagé. reset déplace HEAD et la branche si elle est active ; --soft conserve index et fichiers, --mixed remet l’index à la cible, et --hard remet aussi les fichiers suivis en risquant de perdre du travail local.',
          example:
            'Un mauvais changement déjà intégré sur main doit être corrigé par revert. Un dernier commit local, jamais partagé, peut être défait avec reset --soft HEAD~1 pour garder les changements indexés.',
          code: '# Cas partagé : annuler le commit courant par un nouveau commit.\ngit log -2 --oneline\ngit revert HEAD\n# Alternative indépendante, uniquement pour un commit local non partagé :\n# git branch backup-avant-reset HEAD\n# git reset --soft HEAD~1\n# git diff --staged',
          language: 'bash',
          deepDive:
            "## Choisir en fonction de la publication et de l'état local\n\nLe revert ne supprime pas un commit de l'histoire : il calcule son inverse dans l'état courant et crée un nouveau commit. Il peut rencontrer des conflits si des changements ultérieurs ont touché les mêmes lignes. Avant de le publier, testez le comportement obtenu. Annuler un merge nécessite de choisir explicitement le parent qui constitue la ligne principale avec -m ; ce choix dépend de ce qui a réellement été intégré. Un revert d'un merge ne correspond pas à une remise à zéro anodine de toute la branche.\n\nPour un commit local à restructurer, reset --soft conserve le contenu indexé et les fichiers ; reset --mixed, le mode par défaut lorsque la cible est un commit, met aussi l'index à cette cible mais conserve le working tree. On peut donc recomposer la série de commits. reset --hard réinitialise également les fichiers suivis et peut supprimer des fichiers non suivis qui gênent l'écriture : n'utilisez pas ce mode pour une perte de travail que vous n'avez pas encore évaluée.\n\nInspectez d'abord git status et les deux diffs, puis préservez les commits avec une branche de sauvegarde et les changements non committés séparément. Une branche de sauvegarde ne sauve pas les modifications encore uniquement présentes dans le working tree. Un reset local n'a aucun besoin de modifier une branche distante partagée.\n\n[Référence](https://git-scm.com/docs/git-reset)",
        },
        {
          id: 'git-v7-restore',
          question:
            'Comment désindexer un fichier ou restaurer sa version sans déplacer la branche ?',
          i18n: {
            en: {
              question: 'How do you unstage or restore a file without moving the branch?',
            },
          },
          answer:
            'git restore --staged -- fichier restaure l’index depuis HEAD par défaut sans modifier le working tree. git restore -- fichier restaure le working tree depuis l’index et peut supprimer des modifications non indexées. --source désigne une autre révision ; --staged --worktree cible les deux états. Aucune de ces opérations ne déplace HEAD.',
          example:
            'Après git add config.txt, une modification de config.txt est ajoutée de nouveau dans le fichier. restore --staged retire le premier changement de l’index sans effacer les deux changements locaux.',
          code: 'git diff --staged -- config.txt\ngit restore --staged -- config.txt\ngit diff -- config.txt\n# Le contenu local est toujours modifié.\n# Après sauvegarde et uniquement si l’abandon est voulu :\n# git restore -- config.txt',
          language: 'bash',
          deepDive:
            "## La source de restauration change selon la cible\n\nIl existe trois états à distinguer : le commit HEAD, l'index et le working tree. Pour retirer un fichier du prochain commit sans perdre les changements déjà saisis, utilisez restore --staged. Par défaut, la source de l'index est HEAD ; le contenu du working tree reste intact. Si le fichier venait d'être ajouté sans exister dans HEAD, il redevient non suivi. git status et les deux diffs permettent de constater le résultat.\n\nSans --staged, restore cible le working tree et copie la version de l'index. Une modification non indexée peut donc être perdue ; ce n'est pas un retour systématique à la version du dernier commit. En présence de changements indexés puis d'un nouveau changement local, l'index peut représenter un état intermédiaire. Avec --source=SHA, la source devient la révision indiquée. La combinaison --staged --worktree cible les deux, ce qui peut effacer du travail local ; sauvegardez avant et vérifiez précisément le chemin demandé.\n\nLe séparateur -- marque le début des chemins et évite certaines ambiguïtés entre une option et un nom de fichier. Limitez la restauration aux fichiers voulus. Si votre objectif est de créer un commit qui annule un changement déjà publié, ce n'est pas une restauration de fichiers locaux : examinez revert pour conserver l'historique partagé.\n\n[Référence](https://git-scm.com/docs/git-restore)",
        },
        {
          id: 'git-v7-reflog',
          question:
            'Comment retrouver un commit après un reset ou un rebase accidentel avec reflog ?',
          i18n: {
            en: {
              question:
                'How do you recover a commit after an accidental reset or rebase using reflog?',
            },
          },
          answer:
            'Le reflog conserve localement certains mouvements de références. Identifiez le commit perdu avec git reflog puis git show, créez immédiatement une branche de secours sur le SHA vérifié et examinez la différence. Les reflogs et objets inatteignables peuvent expirer ; ils ne constituent pas une sauvegarde universelle.',
          example:
            'Après un reset local, le dernier commit utile ne figure plus dans git log. Le reflog HEAD révèle son ancien SHA ; la branche rescue récupère le commit sans déplacer la branche courante.',
          code: 'git status\ngit reflog --date=iso\n# Remplacer SHA_VERIFIE par le SHA du commit perdu après lecture du reflog.\ngit show SHA_VERIFIE\ngit branch rescue SHA_VERIFIE\ngit log --oneline HEAD..rescue',
          language: 'bash',
          deepDive:
            "## Préserver l'objet avant de décider comment l'intégrer\n\nUn reflog enregistre localement des mouvements de références, par exemple quand HEAD avance avec un commit, change de branche ou est déplacé lors d'un reset. Après rebase, le commit original peut encore être enregistré dans ce journal. git reflog --date=iso facilite l'identification selon l'heure, l'opération et le message. HEAD@{1} représente une ancienne position de HEAD qui dépend de la suite des opérations, pas toujours le commit recherché. Inspectez le SHA exact avec show avant de l'utiliser.\n\nCréer une branche de secours rend le commit accessible depuis une référence ordinaire sans changer le contenu de vos fichiers ni l'historique de la branche courante. Vous pouvez alors examiner son diff, ouvrir un autre checkout ou sélectionner les commits utiles. Évitez de repositionner immédiatement la branche courante : vous risquez de déplacer à nouveau un état que vous n'avez pas encore sauvegardé.\n\nLes reflogs sont propres au clone et sont soumis à une expiration configurable ; les objets inatteignables peuvent être nettoyés. Un travail jamais committé n'apparaît pas nécessairement dans un reflog, et des changements seulement présents dans des fichiers peuvent être irrécupérables. Ne lancez pas de nettoyage des objets dans l'espoir de résoudre une perte de commits. Pour la prévention, conservez vos changements importants dans des commits et utilisez des sauvegardes autorisées lorsque approprié.\n\n[Référence](https://git-scm.com/docs/git-reflog)",
        },
        {
          id: 'git-v7-stash',
          question:
            'Comment interrompre un travail non terminé puis le reprendre sans le perdre avec git stash ?',
          i18n: {
            en: {
              question: 'How do you suspend unfinished work and resume it safely with git stash?',
            },
          },
          answer:
            'stash push sauvegarde des changements locaux suivis ; -u inclut les fichiers non suivis mais pas les fichiers ignorés. stash apply restaure une entrée sans la supprimer, contrairement à pop qui la supprime en cas de succès. Inspectez et testez le résultat avant stash drop. Le stash est local, pas une sauvegarde distante.',
          example:
            'Une interruption urgente demande de changer de branche alors qu’un correctif est à moitié réalisé. Un stash nommé protège les changements non terminés ; après retour, apply puis validation avant drop.',
          code: '# Depuis une branche nommée, mémoriser son nom avant le changement.\ninitial=$(git branch --show-current)\ngit stash push -u -m "WIP correction prix"\ngit stash list\ngit switch main\n# Finir le sujet urgent sur sa branche, puis revenir explicitement :\ngit switch "$initial"\ngit stash list # vérifier l’entrée exacte\ngit stash show -p "stash@{0}"\ngit stash apply "stash@{0}"\n# Après vérification des fichiers et seulement de la bonne entrée :\n# git stash drop "stash@{0}"',
          language: 'bash',
          deepDive:
            "## Une suspension temporaire, pas une stratégie de sauvegarde\n\nstash push sauvegarde le contenu local des fichiers suivis et leur état d'index selon les options, puis restaure normalement les fichiers suivis à la version propre attendue. Sans -u, les nouveaux fichiers non suivis restent sur disque. Avec -u, ces fichiers non suivis sont également conservés dans le stash ; les fichiers ignorés ne le sont pas. Évitez d'ajouter aveuglément des fichiers sensibles au stash, qui est stocké dans la base d'objets Git. Pour un travail plus important à conserver longtemps, un commit local sur une branche dédiée est souvent plus clair.\n\nUn stash est une entrée du journal local refs/stash. stash@{0} correspond à la plus récente, mais les indices changent dès qu'une autre entrée est ajoutée ou supprimée. Vérifiez le message et le contenu avant la réapplication. Préférez apply à pop pour conserver l'entrée même après un succès ; --index essaie aussi de rétablir l'état de l'index d'origine si c'est réellement utile. Un conflit est possible si le contexte a changé. Vérifiez le résultat et l'état des fichiers non suivis avant de supprimer explicitement l'entrée qui a été appliquée.\n\nDans l'exemple, initial contient le nom de la branche avant le stash. git switch - ne désigne que la dernière branche visitée : après un passage par main et une branche de correctif urgent, elle peut être différente. Revenez explicitement à la branche mémorisée et vérifiez son nom avant de réappliquer le travail.\n\n[Référence](https://git-scm.com/docs/git-stash)",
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
            "## Réduire une recherche à un test fiable\n\nAvant bisect, trouvez un commit bon et un commit mauvais observés dans un environnement comparable. Préparez un test script qui renvoie 0 si le comportement est correct et un code d'échec approprié si le bug est reproduit ; le code 125 peut signaler un commit à ignorer (par exemple impossible à compiler pour une raison indépendante). Assurez-vous que les versions des dépendances restent testables à chaque révision.\n\n`git bisect start`, `git bisect bad <sha-bad>`, `git bisect good <sha-good>` puis `git bisect run ./check-regression.sh` utilisent les états voisins pour réduire l'intervalle de commits. À l'issue, inspectez le premier commit signalé et confirmez avec le parent et les tests. `git bisect reset` revient à la position de départ : faites ce travail dans une branche/checkout de test sans modifications non sauvées.\n\nSi la panne dépend d'une horloge, de données externes ou de concurrence aléatoire, stabilisez le critère avant bisect. Vérifiez la cause métier : le commit identifié peut simplement rendre observable une erreur plus ancienne.\n\n[Référence](https://git-scm.com/docs/git-bisect)",
          language: 'bash',
          code: 'git bisect start\ngit bisect bad HEAD\n# Remplacer SHA_BON par un commit dont le test passe.\ngit bisect good SHA_BON\n# Script de test indépendant du checkout :\ngit bisect run /tmp/regression.sh\ngit bisect reset',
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
          id: 'git-v7-tags',
          question:
            'Comment préparer une version reproductible avec un tag Git annoté et des contrôles de livraison ?',
          i18n: {
            en: {
              question:
                'How do you prepare a reproducible release with annotated Git tags and delivery checks?',
            },
          },
          answer:
            'Un tag est une référence nommée vers un objet, généralement un commit. Un tag annoté possède son propre objet avec auteur, date et message, et peut être signé. Marquez uniquement le commit vérifié, publiez ce tag précis et liez le build et les tests à ce SHA. Ne déplacez pas silencieusement un tag publié.',
          example:
            'La version 2.1.1 est construite et testée pour un SHA précis. Un tag annoté v2.1.1 pointe sur ce SHA et permet d’identifier la révision du contenu livré.',
          code: '# Depuis un clone contenant le commit approuvé :\ngit status --short\ngit show --no-patch SHA_APPROUVE\ngit tag -a v2.1.1 SHA_APPROUVE -m "Release 2.1.1"\ngit rev-parse "v2.1.1^{commit}" # SHA_APPROUVE\n# Une fois le tag et les contrôles approuvés :\ngit push origin refs/tags/v2.1.1',
          language: 'bash',
          deepDive:
            "## Identifier le contenu réellement livré\n\nUn nom de branche évolue au fil des commits ; un tag de version sert généralement de point de référence stable. Le tag léger est seulement une référence ; le tag annoté ajoute un objet avec message, identité du créateur et date. Il peut également porter une signature, dont la vérification suppose une politique de confiance adaptée. L'identité déclarée et une signature valide ne prouvent pas à elles seules que la version est sûre ou approuvée.\n\nPréparez la version à partir d'un commit précis ayant passé les contrôles requis : build, tests pertinents, vérifications de sécurité et revue. La CI doit identifier le même SHA et, si possible, les artefacts vérifiés déjà produits pour cette révision. Si une branche ou des dépendances évoluent après le contrôle, une reconstruction indépendante peut produire un artefact différent : fixez les entrées de build, conservez les versions de dépendances et la provenance nécessaire. Une protection de main empêche certaines intégrations non conformes ; elle ne remplace pas le contrôle du commit effectivement tagué.\n\nPublier un tag ne déploie rien par définition : une CI ou une procédure de release peut être configurée pour réagir à cette publication. Vérifiez cette configuration avant push, utilisez le nom exact du tag et ne publiez pas tous les tags locaux par commodité. Pour un défaut découvert après livraison, créez une nouvelle version corrective ou revenez vers un artefact déjà vérifié selon la procédure ; ne modifiez pas le tag public en cachette.\n\n[Référence](https://git-scm.com/docs/git-tag)",
        },
      ],
    },
  ],
};
