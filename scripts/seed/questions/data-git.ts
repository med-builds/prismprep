import type { InterviewCategory } from '@core/models/interview.models';

export const gitCategory: InterviewCategory = {
  "id": "git",
  "title": "Git",
  "color": "background: var(--color-warning); color: white",
  "description": "Concepts essentiels de Git",
  "sections": [
    {
      "id": "git-base",
      "title": "Fondamentaux",
      "questions": [
        {
          "id": "git-1",
          "question": "Comment Git enregistre-t-il les modifications sans connexion au serveur ?",
          "answer": "Git est un système de gestion de versions distribué. Un commit représente un état du projet, avec des références à ses parents. Les fichiers modifiés passent de l’arbre de travail à l’index avec git add, puis dans l’historique local avec git commit. Le partage passe ensuite par git push.",
          "deepDive": "Un clone classique récupère l’historique ; un clone superficiel ou partiel peut en limiter le contenu. L’index permet de sélectionner précisément ce qui entre dans le prochain commit. Ni add ni commit n’envoient les données au serveur.\n\nSource : [Documentation de référence](https://git-scm.com/docs/user-manual)",
          "example": "Dans un dépôt d’exercice vide, après configuration de votre identité Git, le statut est vide après le commit. Aucun serveur n’est contacté.",
          "code": "git init -b main\nprintf \"Bonjour\\n\" > greeting.txt\ngit add greeting.txt\ngit commit -m \"Add greeting\"\ngit status --short",
          "language": "bash"
        },
        {
          "id": "git-2",
          "question": "Comment découper une correction et une refonte en bons commits ?",
          "answer": "Je sépare les changements selon leur intention : le correctif, ses tests, puis la refonte indépendante. Chaque commit doit être compréhensible et idéalement laisser le projet fonctionnel. Je relis les modifications indexées et utilise un message qui explique le changement plutôt qu’une liste de fichiers.",
          "deepDive": "Un commit atomique facilite la revue, le bisect et l’annulation. Si le comportement dépend de deux changements, je ne les sépare pas artificiellement. Une convention d’équipe sur les messages aide à suivre l’historique, sans garantir la qualité du contenu.\n\nSource : [Documentation de référence](https://git-scm.com/docs/git-commit)"
        },
        {
          "id": "git-3",
          "question": "Comment vérifier les dépôts distants avant de publier une branche ?",
          "answer": "Un dépôt distant est une adresse nommée dans la configuration locale. origin est un nom habituel et non une règle. Git fetch récupère ses références et objets sans intégrer automatiquement les commits dans la branche courante. Git push demande au serveur de mettre à jour une référence distante.",
          "deepDive": "Git remote -v permet d’inspecter les URL de lecture et d’écriture. Une branche de suivi comme origin/main représente la dernière information récupérée, pas nécessairement l’état actuel du serveur. Je confirme le dépôt et la branche cibles avant un push.\n\nSource : [Documentation de référence](https://git-scm.com/docs/git-remote)"
        },
        {
          "id": "git-4",
          "question": "Quand utiliser un clone ou un fork pour contribuer à un projet ?",
          "answer": "Git clone crée une copie locale d’un dépôt. Un fork est une copie hébergée, généralement liée au projet source par la plateforme, qui me permet de publier mes branches avec mes propres permissions. Je peux contribuer directement par branche si je dispose des droits nécessaires, sinon passer par un fork.",
          "deepDive": "Sur GitHub, je peux cloner le fork et ajouter upstream vers le dépôt original. Je récupère les changements d’upstream puis ouvre une pull request depuis mon fork. Le fork n’est pas une commande native de Git et ses règles dépendent de l’hébergeur.\n\nSource : [Documentation de référence](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/working-with-forks/about-forks)"
        },
        {
          "id": "git-5",
          "question": "Pourquoi préférer git fetch avant d’intégrer des changements distants ?",
          "answer": "Fetch télécharge les objets et met à jour les références de suivi selon la configuration. Pull récupère puis intègre les changements dans la branche courante par fusion ou rebase selon les options et la configuration. Avec fetch, je peux d’abord examiner les commits et choisir une intégration explicite.",
          "deepDive": "En présence d’historiques divergents, git pull --ff-only refuse de les fusionner. C’est utile lorsque je souhaite uniquement avancer la branche sans créer de commit de fusion. Une branche locale non publiée peut ensuite être rebasée après examen.\n\nSource : [Documentation de référence](https://git-scm.com/docs/git-pull)"
        },
        {
          "id": "git-17",
          "question": "Pourquoi un fichier déjà suivi apparaît-il malgré une règle .gitignore ?",
          "answer": "Gitignore définit des motifs pour ignorer des fichiers non suivis. Il ne cesse pas automatiquement de suivre un fichier déjà dans l’index. Git check-ignore aide à diagnostiquer les règles ; si le fichier doit rester local, je peux le retirer de l’index puis committer cette modification après revue.",
          "deepDive": "Git rm --cached retire un fichier suivi de l’index sans supprimer sa copie de travail. Si le fichier contient un secret déjà committé, l’ignorer ne suffit pas : il faut révoquer ou renouveler le secret et traiter l’historique selon la politique de sécurité.\n\nSource : [Documentation de référence](https://git-scm.com/docs/gitignore)",
          "example": "Dans un dépôt d’exercice où .env n’est pas suivi, la commande montre le motif .env et le fichier .gitignore qui l’a défini.",
          "code": "printf \".env\\n\" > .gitignore\nprintf \"DEMO=1\\n\" > .env\ngit check-ignore -v .env",
          "language": "bash"
        }
      ]
    },
    {
      "id": "git-branches",
      "title": "Branches & Fusion",
      "questions": [
        {
          "id": "git-6",
          "question": "Que représente une branche Git et que se passe-t-il lors d’un changement de branche ?",
          "answer": "Une branche est une référence mobile vers un commit. Elle ne duplique pas tous les fichiers. HEAD désigne normalement la branche courante ; chaque nouveau commit fait avancer sa référence. Git switch change de branche et adapte l’index et les fichiers à son état.",
          "deepDive": "Git peut refuser le changement si des modifications locales seraient écrasées. Je vérifie git status et les conserve par commit ou stash si nécessaire. HEAD détaché pointe directement vers un commit ; je crée une branche pour conserver un travail effectué dans cet état.\n\nSource : [Documentation de référence](https://git-scm.com/docs/git-branch)"
        },
        {
          "id": "git-7",
          "question": "Dans quels cas Git produit-il un fast-forward ou un commit de fusion ?",
          "answer": "Si la branche courante est ancêtre de la branche à intégrer, la fusion peut avancer sa référence directement : c’est le fast-forward. Si les historiques divergent, Git combine normalement leurs changements depuis un ancêtre commun et crée un commit ayant plusieurs parents, sauf stratégie ou option particulière.",
          "deepDive": "Une fusion peut nécessiter une résolution manuelle lorsque les changements ne peuvent pas être combinés automatiquement. Le commit de fusion préserve la topologie de l’historique. L’option --no-ff demande une fusion explicite même lorsque le fast-forward serait possible.\n\nSource : [Documentation de référence](https://git-scm.com/docs/git-merge)",
          "example": "Dans un dépôt local d’exercice ayant un premier commit sur main, la branche main avance sans créer de commit de fusion.",
          "code": "git switch -c feature\nprintf \"Feature\\n\" > feature.txt\ngit add feature.txt\ngit commit -m \"Add feature\"\ngit switch main\ngit merge --ff-only feature",
          "language": "bash"
        },
        {
          "id": "git-8",
          "question": "Que devient l’historique d’une branche lors d’un rebase ?",
          "answer": "Le rebase sélectionne des commits et les rejoue sur une nouvelle base. Pour un rebase effectif, les commits recréés ont de nouveaux identifiants car leurs parents changent. En cas de conflit, Git suspend le rejeu jusqu’à résolution ou annulation.",
          "deepDive": "Je garde une branche de secours avant de réorganiser un historique important et vérifie le résultat avec les tests. Git rebase --abort revient à l’état initial du rebase. Un rebase standard peut aplatir les commits de fusion ; --rebase-merges traite cette topologie autrement.\n\nSource : [Documentation de référence](https://git-scm.com/docs/git-rebase)"
        },
        {
          "id": "git-9",
          "question": "Faut-il fusionner ou rebaser une branche déjà partagée ?",
          "answer": "Je privilégie une fusion quand des collègues travaillent sur la branche, car elle n’impose pas de remplacer leurs commits. Je peux rebaser ma branche personnelle pour la remettre à jour et rendre sa revue plus linéaire. Le choix dépend de la politique de l’équipe et du besoin de conserver la topologie.",
          "deepDive": "Réécrire une branche distante publiée exige une coordination explicite. Un historique linéaire n’est pas un objectif suffisant pour risquer le travail des autres. Les protections de branches et la stratégie de merge de la plateforme doivent être respectées.\n\nSource : [Documentation de référence](https://git-scm.com/book/en/v2/Git-Branching-Rebasing)"
        },
        {
          "id": "git-10",
          "question": "Comment regrouper plusieurs commits locaux avant une revue ?",
          "answer": "Un rebase interactif permet de réordonner, modifier ou regrouper des commits. Je choisis squash pour réunir un commit avec le précédent en combinant les messages, ou fixup pour écarter généralement le message du commit ajouté. Je contrôle l’état final après le regroupement.",
          "deepDive": "Cette opération réécrit les commits concernés. Je l’utilise sur des commits non partagés et sauvegarde leur référence initiale. Une fusion avec --squash est différente : elle prépare les changements combinés sans créer ni enregistrer une fusion classique.\n\nSource : [Documentation de référence](https://git-scm.com/docs/git-rebase)"
        },
        {
          "id": "git-18",
          "question": "Quelle stratégie de branches réduit le délai de livraison d’une petite équipe ?",
          "answer": "Pour livrer régulièrement, je privilégie une branche principale protégée, des branches courtes, des tests automatisés et des intégrations fréquentes. Git Flow sépare notamment le développement, les releases et la maintenance ; il peut répondre à un cycle de versions spécifique mais augmente le coût de synchronisation.",
          "deepDive": "Le trunk-based development peut utiliser des branches très courtes et des fonctionnalités incomplètes masquées par des flags maîtrisés. Des branches longues compliquent la détection rapide des incompatibilités. Lorsque plusieurs versions sont maintenues, quelques branches de maintenance explicites restent utiles.\n\nSource : [Documentation de référence](https://dora.dev/capabilities/trunk-based-development/)"
        },
        {
          "id": "git-19",
          "question": "Comment résoudre un conflit de fusion sans perdre une correction métier ?",
          "answer": "Je lance git status pour identifier les fichiers en conflit, puis examine l’ancêtre commun et les deux changements. Je reconstitue l’intention métier plutôt que de choisir systématiquement l’un des côtés. Je supprime les marqueurs, exécute les tests, indexe les fichiers résolus et termine la fusion.",
          "deepDive": "Pour comprendre les versions en conflit, git show :1:chemin, :2:chemin et :3:chemin affichent respectivement la base, notre côté et l’autre côté lorsqu’ils existent. Dans un rebase le sens d’ours et theirs diffère de celui d’une fusion classique. Si nécessaire, j’annule l’opération avant de repartir.\n\nSource : [Documentation de référence](https://git-scm.com/docs/git-merge)"
        }
      ]
    },
    {
      "id": "git-operations",
      "title": "Historique et récupération",
      "questions": [
        {
          "id": "git-11",
          "question": "Comment interrompre un travail local pour corriger une urgence ?",
          "answer": "Git stash push enregistre les changements suivis de l’index et des fichiers de travail et remet ceux-ci à l’état attendu du commit courant. L’option -u inclut les fichiers non suivis. Je peux ensuite changer de branche, corriger l’urgence puis réappliquer mon travail avec stash apply.",
          "deepDive": "Je préfère apply suivi d’une vérification à pop si le changement de contexte est risqué : apply conserve le stash. Le retour peut provoquer des conflits. Les fichiers ignorés ne sont pas inclus avec -u. Un stash local ne constitue pas une sauvegarde distante.\n\nSource : [Documentation de référence](https://git-scm.com/docs/git-stash)",
          "example": "Dans un dépôt d’exercice où greeting.txt est suivi et l’arbre initial propre, la dernière ligne revient après apply et le stash reste disponible.",
          "code": "printf \"Brouillon\\n\" >> greeting.txt\ngit stash push -m \"draft\"\ngit stash list\ngit stash apply",
          "language": "bash"
        },
        {
          "id": "git-12",
          "question": "Comment annuler une modification déjà publiée sans effacer l’historique partagé ?",
          "answer": "Git revert crée un nouveau commit qui inverse les modifications du commit ciblé, ce qui convient à une branche partagée. Git restore sert notamment à restaurer des fichiers ou leur version indexée ; git reset peut déplacer la branche et modifier l’index ou les fichiers selon son mode.",
          "deepDive": "Pour un commit de fusion, revert demande d’identifier le parent principal. Je vérifie les dépendances métier et teste le résultat : annuler un ancien changement peut introduire un conflit ou casser un changement ultérieur. Pour du travail non sauvegardé, j’évite les restaurations destructrices.\n\nSource : [Documentation de référence](https://git-scm.com/docs/git-revert)"
        },
        {
          "id": "git-13",
          "question": "Comment distinguer les changements non indexés, indexés et déjà committés ?",
          "answer": "Git diff compare par défaut l’arbre de travail à l’index. Git diff --cached compare l’index à HEAD ; git diff HEAD montre les changements suivis par rapport au dernier commit, qu’ils soient indexés ou non. Deux références permettent de comparer leurs états.",
          "deepDive": "Les fichiers non suivis n’apparaissent pas comme modifications ordinaires dans git diff. Je commence par status, puis utilise --stat ou un chemin précis pour faciliter la revue. Git diff A...B compare la base commune avec B et aide à lire une branche de contribution.\n\nSource : [Documentation de référence](https://git-scm.com/docs/git-diff)",
          "example": "Dans le dépôt d’exercice propre, le premier diff montre la modification indexée, le second uniquement la modification ajoutée ensuite.",
          "code": "printf \"Première modification\\n\" >> greeting.txt\ngit add greeting.txt\nprintf \"Seconde modification\\n\" >> greeting.txt\ngit diff --cached -- greeting.txt\ngit diff -- greeting.txt",
          "language": "bash"
        },
        {
          "id": "git-14",
          "question": "Comment retrouver le commit ayant modifié une fonction ou un texte ?",
          "answer": "Git log affiche l’historique atteignable depuis une référence. Je réduis la recherche par fichier et période, puis utilise -p pour voir les modifications. L’option -S sélectionne les changements du nombre d’occurrences d’une chaîne ; -G recherche une expression dans les lignes modifiées.",
          "deepDive": "Un graphe avec --all, --graph et --decorate aide à comprendre les relations entre branches locales. Git blame indique les derniers commits attribués à des lignes, pas nécessairement l’origine d’une erreur. Je lis le contexte et les tests plutôt que d’attribuer une faute à une personne.\n\nSource : [Documentation de référence](https://git-scm.com/docs/git-log)"
        },
        {
          "id": "git-15",
          "question": "Pourquoi associer une version publiée à un tag plutôt qu’à une branche ?",
          "answer": "Un tag nomme une référence stable par convention, souvent vers le commit d’une version. Une branche continue à avancer. Un tag annoté contient un objet avec un message et l’identité de son auteur ; un tag léger est une référence directe. Les pipelines peuvent associer une livraison au tag et au digest de l’artefact.",
          "deepDive": "Le tag n’est pas immuable par nature ; les permissions du dépôt doivent limiter son remplacement ou sa suppression. Git push n’envoie pas systématiquement tous les tags. Je publie explicitement le tag souhaité et conserve l’artefact réellement déployé.\n\nSource : [Documentation de référence](https://git-scm.com/docs/git-tag)"
        },
        {
          "id": "git-16",
          "question": "Comment reporter un correctif isolé sur une branche de maintenance ?",
          "answer": "Git cherry-pick applique à la branche courante le changement introduit par un commit choisi et crée normalement un nouveau commit. C’est adapté pour reporter un correctif sans intégrer toute sa branche d’origine. Je vérifie que ses dépendances sont présentes dans la version maintenue.",
          "deepDive": "Le commit nouvellement créé a normalement un identifiant différent. L’option -x indique l’origine du changement lors d’un cherry-pick sans conflit. Je teste le correctif dans la cible ; un conflit se résout avant --continue, ou j’annule avec --abort.\n\nSource : [Documentation de référence](https://git-scm.com/docs/git-cherry-pick)"
        },
        {
          "id": "git-20",
          "question": "Comment identifier le premier commit défectueux avec git bisect ?",
          "answer": "Je marque une révision connue correcte et une révision connue défectueuse. Git bisect sélectionne des commits intermédiaires ; chaque test réduit l’ensemble des candidats jusqu’au premier mauvais commit selon le critère. Je peux automatiser avec git bisect run et un test déterministe.",
          "deepDive": "Le test doit distinguer le défaut recherché d’une erreur de compilation ou d’environnement. Le code 125 permet de sauter un commit que le test ne peut pas évaluer. Des régressions intermittentes ou un défaut qui apparaît puis disparaît demandent des précautions supplémentaires. Git bisect reset termine la recherche.\n\nSource : [Documentation de référence](https://git-scm.com/docs/git-bisect)",
          "example": "Exemple : versions A, B, C, D, E ; A réussit et E échoue. Si C échoue et B réussit, C est le premier défaut dans cet historique linéaire, avec un test stable."
        },
        {
          "id": "git-21",
          "question": "Comment retrouver un commit devenu inaccessible après une manipulation locale ?",
          "answer": "Git reflog conserve localement les mouvements de références tels que HEAD. Je recherche l’identifiant précédent, l’inspecte avec git show puis crée une branche de récupération vers le commit retrouvé avant toute autre modification. Ainsi je restaure une référence sans écraser mon travail actuel.",
          "deepDive": "Les reflogs ont une durée de conservation configurable et ne sont pas partagés par clone. Après expiration et nettoyage, les objets peuvent disparaître. Ils ne récupèrent pas en général les changements qui n’ont jamais été enregistrés dans un objet Git.\n\nSource : [Documentation de référence](https://git-scm.com/docs/git-reflog)"
        },
        {
          "id": "git-22",
          "question": "Que prouve la signature cryptographique d’un commit Git ?",
          "answer": "Une signature GPG, SSH ou X.509 selon la configuration permet de vérifier qu’une clé a signé les données du commit et que celles-ci n’ont pas changé. La confiance dans l’association entre la clé et l’identité dépend de la configuration de vérification et des politiques de la plateforme.",
          "deepDive": "Une signature valide ne prouve ni la qualité du code ni l’absence de vol de clé. Je protège la clé privée et contrôle la rotation, la révocation et les règles de vérification de l’équipe. Le rebase recrée les commits ; leurs anciennes signatures ne peuvent pas être simplement conservées.\n\nSource : [Documentation de référence](https://git-scm.com/docs/git-verify-commit)"
        }
      ]
    }
  ]
};
