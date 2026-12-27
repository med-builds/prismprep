import type { InterviewCategory } from '@core/models/interview.models';

export const linuxCategory: InterviewCategory = {
  "id": "linux",
  "title": "Linux",
  "color": "background: var(--color-warning); color: white",
  "description": "Commandes, permissions, shell scripting",
  "sections": [
    {
      "id": "linux-commandes",
      "title": "Fichiers, processus et réseau",
      "questions": [
        {
          "id": "linux-1",
          "question": "Comment trouver rapidement les fichiers de logs utiles dans un répertoire Linux ?",
          "answer": "Je vérifie mon emplacement avec pwd, liste les fichiers avec ls, puis utilise find pour filtrer selon le nom, le type ou la date. Je lis de préférence des extraits avec head ou tail lorsque le fichier est volumineux. Grep cherche des motifs dans le contenu.",
          "deepDive": "Je cite les chemins contenant des espaces et borne la recherche au répertoire pertinent. Un log peut contenir des données personnelles ; je ne le transfère pas intégralement sans justification. Les commandes GNU et BSD peuvent avoir des options différentes.\n\nSource : [Documentation de référence](https://man7.org/linux/man-pages/man1/find.1.html)",
          "example": "Dans un répertoire d’exercice vide, deux chemins .log sont affichés ; leur ordre n’est pas garanti.",
          "code": "mkdir -p logs\nprintf \"INFO\\n\" > logs/app.log\nprintf \"ERROR\\n\" > logs/error.log\nfind logs -type f -name \"*.log\" -print",
          "language": "bash"
        },
        {
          "id": "linux-2",
          "question": "Pourquoi un service ne peut-il pas lire un fichier malgré des permissions en lecture ?",
          "answer": "Les droits r, w et x sont définis pour le propriétaire, le groupe et les autres. Pour accéder à un fichier par son chemin, le processus doit aussi avoir le droit de traverser les répertoires parents. Je vérifie l’identité réelle du service et les permissions du chemin avant de les modifier.",
          "deepDive": "Sur un répertoire, r permet d’énumérer les noms tandis que x permet de traverser et accéder aux entrées connues. Les ACL, les politiques de sécurité et les montages peuvent imposer d’autres contraintes. Je ne donne pas chmod 777 par défaut ; j’accorde uniquement les droits requis.\n\nSource : [Documentation de référence](https://man7.org/linux/man-pages/man7/inode.7.html)",
          "example": "Dans un répertoire d’exercice GNU/Linux, la sortie est 640 : lecture et écriture pour le propriétaire, lecture pour le groupe, aucun droit pour les autres.",
          "code": "touch example.txt\nchmod 640 example.txt\nstat -c \"%a\" example.txt",
          "language": "bash"
        },
        {
          "id": "linux-3",
          "question": "Comment arrêter proprement un processus bloqué sous Linux ?",
          "answer": "Je localise le processus et son propriétaire avec ps ou pgrep, puis examine son activité et ses logs. Pour un service géré, je préfère son gestionnaire. Sinon SIGTERM demande un arrêt que le processus peut traiter ; je lui laisse le temps de fermer ses ressources. SIGKILL ne permet pas ce nettoyage.",
          "deepDive": "Un processus en attente d’une opération noyau non interruptible peut ne pas disparaître immédiatement même après SIGKILL. Je vérifie aussi si un superviseur le relance automatiquement. Je ne tue pas tous les processus portant un nom générique sans identifier l’instance concernée.\n\nSource : [Documentation de référence](https://man7.org/linux/man-pages/man7/signal.7.html)"
        },
        {
          "id": "linux-4",
          "question": "Comment séparer les erreurs d’une commande de son résultat standard ?",
          "answer": "Le descripteur 0 correspond à l’entrée standard, 1 à la sortie standard et 2 à la sortie d’erreur. Un pipe connecte normalement la sortie standard d’une commande à l’entrée standard de la suivante. Les redirections permettent d’enregistrer séparément les résultats et diagnostics.",
          "deepDive": "L’ordre des redirections compte : cmd >out 2>&1 redirige à la fois stdout et stderr vers out, alors que cmd 2>&1 >out ne le fait pas. En Bash, set -o pipefail aide à détecter l’échec en amont d’un pipeline ; il faut néanmoins traiter les codes de sortie attendus.\n\nSource : [Documentation de référence](https://man7.org/linux/man-pages/man1/bash.1.html)",
          "example": "Deux fichiers distincts contiennent respectivement result et warning. À exécuter dans un répertoire d’exercice.",
          "code": "{ printf \"result\\n\"; printf \"warning\\n\" >&2; } >out.txt 2>err.txt\ncat out.txt\ncat err.txt",
          "language": "bash"
        },
        {
          "id": "linux-5",
          "question": "Comment SSH authentifie-t-il le serveur et l’utilisateur ?",
          "answer": "SSH établit un canal chiffré et vérifie l’identité du serveur avec sa clé d’hôte. L’utilisateur peut s’authentifier par clé publique : le client prouve qu’il possède la clé privée correspondante sans l’envoyer. Je confirme l’empreinte du serveur par une source fiable et protège la clé privée.",
          "deepDive": "Une modification inattendue de la clé d’hôte peut venir d’une réinstallation ou d’une attaque. Je vérifie sa cause avant d’accepter une nouvelle empreinte. Je vérifie les permissions de la clé privée et la configuration du serveur plutôt que de désactiver la vérification.\n\nSource : [Documentation de référence](https://man.openbsd.org/ssh)"
        },
        {
          "id": "linux-6",
          "question": "Comment diagnostiquer une API Linux joignable localement mais pas à distance ?",
          "answer": "Je distingue résolution DNS, connectivité réseau, écoute du port, règles réseau et protocole applicatif. Je vérifie la résolution avec getent hosts, l’adresse et la route avec ip, les sockets avec ss -lnt, puis teste la requête HTTP depuis le point de vue du client autorisé.",
          "deepDive": "Un ping réussi ne valide ni le port TCP ni TLS. Un service lié uniquement à 127.0.0.1 n’est pas directement accessible depuis le réseau. Si la connexion fonctionne mais que HTTP répond 502, je poursuis vers le proxy et son upstream au lieu de corriger le DNS au hasard.\n\nSource : [Documentation de référence](https://man7.org/linux/man-pages/man8/ss.8.html)"
        }
      ]
    },
    {
      "id": "linux-admin",
      "title": "Administration & Scripting",
      "questions": [
        {
          "id": "linux-7",
          "question": "Comment écrire un script Bash qui échoue clairement si un fichier attendu manque ?",
          "answer": "Je valide d’abord les arguments, puis teste l’existence et l’accès aux fichiers avant de lancer le traitement. Je cite les expansions de variables pour préserver les espaces, utilise des codes de sortie explicites et envoie les diagnostics vers stderr. Je teste aussi les cas d’erreur.",
          "deepDive": "Bash set -e n’est pas une gestion universelle des erreurs : certains contextes conditionnels y échappent. Je préfère vérifier les commandes critiques explicitement. Avec set -u, les paramètres optionnels doivent être traités sans provoquer une erreur inattendue.\n\nSource : [Documentation de référence](https://man7.org/linux/man-pages/man1/bash.1.html)",
          "example": "Enregistrez ce fragment comme count-lines.sh. Avec un fichier de deux lignes, bash count-lines.sh fichier.txt affiche 2 ; sans argument, le script écrit sur stderr et retourne 1.",
          "code": "#!/usr/bin/env bash\nif [ \"$#\" -ne 1 ] || [ ! -f \"$1\" ]; then\n  printf \"Fichier attendu\\n\" >&2\n  exit 1\nfi\nwc -l < \"$1\"",
          "language": "bash"
        },
        {
          "id": "linux-8",
          "question": "Comment vérifier les mises à jour d’un paquet sans modifier immédiatement le serveur ?",
          "answer": "Le gestionnaire de paquets dépend de la distribution : APT sur Debian et Ubuntu, DNF sur Fedora et d’autres distributions compatibles. Je distingue la mise à jour de l’index des dépôts, la recherche d’une version et son installation. Je lis le plan et les notes de sécurité avant de modifier un environnement.",
          "deepDive": "Les dépôts doivent être approuvés et les signatures vérifiées. Une mise à jour peut modifier des dépendances ou nécessiter un redémarrage. En production, je prépare la recette et le retour arrière plutôt que de lancer une mise à niveau globale sans contrôle.\n\nSource : [Documentation de référence](https://manpages.debian.org/stable/apt/apt-get.8.en.html)"
        },
        {
          "id": "linux-9",
          "question": "Comment investiguer un service systemd qui ne démarre plus ?",
          "answer": "Je commence par systemctl status pour connaître l’état et le code de sortie, puis journalctl -u avec une période ciblée pour lire les erreurs. Je contrôle le fichier d’unité, l’utilisateur, le répertoire de travail, les dépendances et les permissions. Je corrige la cause observée avant de relancer.",
          "deepDive": "Start démarre un service maintenant, enable configure son démarrage selon les liens d’installation ; les deux ne sont pas synonymes. Après modification d’un fichier d’unité, daemon-reload recharge la configuration du gestionnaire. Un redémarrage en boucle peut masquer une erreur ; je consulte les événements et les limites de redémarrage.\n\nSource : [Documentation de référence](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html)"
        },
        {
          "id": "linux-10",
          "question": "Comment planifier une tâche périodique fiable avec cron ?",
          "answer": "Une crontab utilisateur définit minute, heure, jour du mois, mois, jour de la semaine et commande. Je précise l’environnement, des chemins absolus et la destination des diagnostics. Je vérifie le fuseau horaire et le comportement attendu lorsqu’une exécution précédente n’est pas terminée.",
          "deepDive": "Contrairement à un shell interactif, cron peut avoir un PATH et un répertoire différents. Les tâches qui exécutent chaque nuit un traitement fragile doivent éviter les chevauchements et rendre les échecs observables. Selon l’environnement, des timers systemd ou un orchestrateur offrent d’autres garanties.\n\nSource : [Documentation de référence](https://man7.org/linux/man-pages/man5/crontab.5.html)"
        },
        {
          "id": "linux-11",
          "question": "Pourquoi une variable définie dans un shell n’est-elle pas visible par une application lancée ensuite ?",
          "answer": "Une variable shell reste locale tant qu’elle n’est pas exportée. Avec export, elle est transmise aux processus enfants lancés ensuite ; elle ne modifie pas l’environnement d’un processus déjà lancé ni celui du parent. Un service systemd ou un conteneur reçoit son environnement de sa configuration de lancement.",
          "deepDive": "Je distingue configuration et secrets. Les variables d’environnement peuvent être exposées aux diagnostics, aux processus autorisés et aux dumps. Pour les secrets, j’utilise un mécanisme prévu par la plateforme et j’évite de les écrire dans les logs ou dans l’historique du shell.\n\nSource : [Documentation de référence](https://man7.org/linux/man-pages/man1/bash.1.html)",
          "example": "Le processus enfant affiche demo. Cette variable d’exercice ne contient aucun secret.",
          "code": "export APP_MODE=demo\nsh -c 'printf \"%s\\n\" \"$APP_MODE\"'",
          "language": "bash"
        },
        {
          "id": "linux-12",
          "question": "Comment modifier un petit fichier dans Vim et sortir sans perdre ses changements ?",
          "answer": "Vim commence généralement en mode Normal. J’utilise i pour insérer du texte, Échap pour revenir au mode Normal, puis :wq pour enregistrer et quitter. :q refuse de fermer un fichier modifié non enregistré ; :q! abandonne volontairement ces modifications.",
          "deepDive": "Avant d’éditer un fichier sensible, je conserve une version récupérable et vérifie les droits. Une erreur d’écriture n’est pas résolue en quittant de force : je peux sauvegarder mon texte dans un autre fichier autorisé puis traiter le problème de permission.\n\nSource : [Documentation de référence](https://vimhelp.org/usr_02.txt.html)"
        }
      ]
    }
  ]
};
