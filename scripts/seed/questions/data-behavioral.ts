import type { InterviewCategory } from '@core/models/interview.models';

export const behavioralCategory: InterviewCategory = {
  id: 'behavioral',
  title: 'Entretien Comportemental & RH',
  color: 'background: var(--mat-sys-tertiary); color: var(--mat-sys-on-tertiary)',
  description: 'Méthode STAR, pitch, leadership, conflits, échecs et négociation',
  i18n: {
    en: {
      title: 'Behavioral & HR Interviews',
      description: 'STAR method, pitch, ownership, conflict resolution, failures, and negotiation',
    },
  },
  sections: [
    {
      id: 'beh-structure-pitch',
      title: 'Méthode STAR, Pitch & Motivations',
      i18n: {
        en: {
          title: 'STAR Method, Pitch & Motivation',
        },
      },
      questions: [
        {
          id: 'rh-11',
          question: 'Comment répondre efficacement à « Présentez-vous » en 90 secondes ?',
          i18n: {
            en: {
              question: 'How do you answer "Tell me about yourself" effectively in 90 seconds?',
            },
          },
          answer:
            "Présentez votre rôle actuel, une expérience pertinente qui illustre vos compétences, puis l'intérêt concret pour le poste. Adaptez au recruteur et au temps disponible, sans réciter le CV.",
          deepDive:
            "## Construire un récit utile\n\nPréparer une présentation en trois moments : le rôle actuel et le type de problèmes traités ; une mission pertinente et ce que vous y avez personnellement fait ; le lien concret avec le poste visé. Ce n'est pas une liste de technologies. Choisir une expérience éclairante pour le poste et garder d'autres exemples pour les questions suivantes.\n\nUn canevas à personnaliser : « Je travaille principalement sur [type de produit et périmètre]. Sur [projet réel], j'ai pris en charge [contribution précise] avec [contrainte importante]. Ce que j'ai particulièrement apprécié, c'est [aspect du travail]. Votre poste m'intéresse parce que [lien vérifiable avec les missions]. » Ne remplissez ces espaces qu'avec des faits que vous pouvez expliquer.\n\n## Préparer les relances\n\nS'entraîner à voix haute en 60 à 90 secondes ; préparer une variante courte si le recruteur vous interrompt. Un développeur peut être interrogé immédiatement sur le projet cité : architecture, test, décision difficile, impact. Éviter les adjectifs interchangeables et les chiffres inventés. Le but est de donner au recruteur deux ou trois raisons précises de poursuivre la conversation, pas de réciter tout le CV.\n\n[Référence](https://usajobshelp.opm.gov/hc/en-us/articles/58418803731219-How-to-Prepare-for-an-Interview)",
          example:
            "« Je développe des applications Java et Angular. Sur [projet réel], j'ai pris en charge [contribution]. Je souhaite maintenant [objectif lié au poste]. »",
        },
        {
          id: 'beh-1',
          question:
            'Comment structurer une réponse comportementale efficace avec la méthode STAR ?',
          i18n: {
            en: {
              question:
                'How do you structure an effective behavioral answer using the STAR method?',
            },
          },
          answer:
            'STAR structure une expérience réelle : Situation (contexte), Task (responsabilité), Action (vos décisions), Result (impact et apprentissage). Donnez surtout les actions et résultats, en restant concis et authentique ; utilisez des chiffres seulement si vous pouvez les justifier.',
          example:
            'Exemple fictif, à remplacer par votre vécu : un endpoint de facturation dépassait son objectif de latence (S) ; il fallait diagnostiquer (T). J’ai reproduit un N+1, corrigé la requête et ajouté un test (A). Une mesure dans les mêmes conditions a confirmé le retour sous l’objectif (R).',
          deepDive:
            "## Passer du récit à la preuve\n\nDans une réponse STAR, la situation pose le contexte et la difficulté ; la tâche définit votre responsabilité personnelle ; l'action décrit vos choix et leur justification ; le résultat indique ce qui a changé et ce que vous avez appris. Le recruteur évalue surtout ce dernier enchaînement. Utiliser le « nous » pour le travail collectif, et le « je » pour la part réellement assumée.\n\nExercice : choisissez une régression que vous avez réellement corrigée. Notez le symptôme, le contrat attendu, votre hypothèse, le test ou le diagnostic qui a permis de la vérifier, puis le correctif et sa validation. Si le résultat est « le test reproduit désormais le défaut et passe après correction », il est suffisamment concret sans inventer un pourcentage d'amélioration.\n\n## Les relances\n\nPréparer des réponses aux questions « quelles options aviez-vous ? », « pourquoi ce choix ? », « comment avez-vous vérifié le résultat ? ». Si l'incident révèle une limite de votre première approche, dites-le. Une réponse STAR n'a pas besoin de prononcer les quatre lettres à voix haute : elle doit rester naturelle et s'appuyer sur une expérience vérifiable.\n\n[Référence](https://www.opm.gov/frequently-asked-questions/assessment-policy-faq/structured-interviews/how-do-i-create-structured-interview-questions)",
        },
        {
          id: 'rh-13',
          question:
            'Comment expliquer pourquoi vous quittez votre poste actuel et pourquoi ce rôle vous intéresse ?',
          i18n: {
            en: {
              question:
                'How do you explain why you are leaving your current role and why you want this one?',
            },
          },
          answer:
            'Expliquez votre motivation de manière honnête et professionnelle, en reliant les critères du nouveau poste à votre évolution. Si la raison est pratique (conditions, trajet, rémunération), exprimez-la sans dévaloriser votre équipe.',
          deepDive:
            "## Relier le changement au poste\n\nDistinguer ce que vous souhaitez quitter de ce que vous recherchez. Vouloir davantage d'autonomie, un autre domaine produit, un meilleur équilibre ou des missions plus proches de vos compétences constitue une motivation plausible si elle est réellement la vôtre. Relever dans l'annonce deux responsabilités concrètes qui vous intéressent et préparer une question qui permet de vérifier qu'elles correspondent au quotidien de l'équipe.\n\nPar exemple, une personne qui a surtout travaillé en maintenance et veut davantage contribuer à la conception peut expliquer cette progression. Elle peut ensuite demander comment les développeurs participent aux décisions d'architecture. Ce récit n'exige aucune critique de l'employeur actuel ni affirmation non vérifiée sur l'entreprise suivante.\n\n## Si la raison est délicate\n\nRester factuel et proportionné : une différence d'attentes sur le périmètre d'un poste n'est pas nécessairement un échec personnel. Éviter de dévoiler des informations confidentielles ou de transformer l'entretien en règlement de comptes. Si la rémunération ou les horaires sont décisifs, parler de ces critères avec franchise, puis vérifier les conditions réelles. Un bon entretien permet aux deux parties d'évaluer leur compatibilité.\n\n[Référence](https://usajobshelp.opm.gov/hc/en-us/articles/58418803731219-How-to-Prepare-for-an-Interview)",
          example:
            '« Je recherche un périmètre où je peux davantage contribuer aux décisions techniques ; cette offre correspond à [élément observé]. »',
        },
        {
          id: 'rh-27',
          question:
            'Comment aborder la négociation salariale et quelles questions pertinentes poser au recruteur ?',
          i18n: {
            en: {
              question:
                'How do you approach salary negotiation and what high-signal questions should you ask the interviewer?',
            },
          },
          answer:
            "Préparez une fourchette réaliste d'après le poste, le marché et vos contraintes. Évaluez fixe, variable, avantages et conditions. Demandez le budget si le sujet arrive trop tôt. Vos questions au recruteur doivent aussi vérifier le rôle et la culture de travail.",
          deepDive:
            "## Comparer la rémunération totale\n\nPréparer une fourchette cohérente avec le pays, la séniorité, le domaine et le type de contrat ; une statistique nationale en brut ne se compare pas directement à un salaire mensuel net. Distinguer fixe annuel, variable garanti ou conditionnel, primes, congés, retraite, couverture santé, transport et astreinte. Si l'offre comprend un variable, demander ses conditions et sa fréquence de versement plutôt que le compter comme automatique.\n\nEn début de processus, si le recruteur demande vos attentes, vous pouvez indiquer une fourchette pertinente et demander celle prévue pour le poste. Si une offre arrive, comparer l'ensemble des conditions, identifier une ou deux priorités et formuler une demande argumentée par le périmètre et votre contribution possible. Demander un délai de réflexion raisonnable reste une option.\n\n## Vérifier aussi le travail\n\nPoser des questions sur les objectifs des premiers mois, la composition de l'équipe, les revues de code, l'autonomie, les astreintes et la manière dont les décisions techniques sont prises. Préparer des relances adaptées à l'interlocuteur (manager ou recruteur). Ne pas inventer d'offre concurrente et obtenir les éléments importants par écrit avant de décider.\n\n[Référence](https://cloudfront.careeronestop.org/JobSearch/Interview/negotiate-your-salary.aspx)",
          example:
            '« Quelle fourchette avez-vous prévue pour ce poste ? Le rôle m’intéresse ; j’aimerais comprendre la part variable et les responsabilités avant de confirmer mes attentes. »',
        },
        {
          id: 'beh-v4-unknown',
          question:
            'Le recruteur vous demande une technologie que vous n’avez jamais utilisée : comment répondre sans inventer ?',
          i18n: {
            en: {
              question:
                'The interviewer asks about technology you have never used: how do you answer honestly?',
            },
          },
          answer:
            'Distinguez expérience réelle et connaissance théorique. Cherchez une analogie avec une compétence acquise, explicitez ce qu’il faudrait vérifier et proposez une démarche d’apprentissage ou un essai limité.',
          example:
            '« Je n’ai pas encore utilisé Kafka en production. J’ai travaillé avec [technologie réellement utilisée] et je vérifierais ici l’ordre, la rétention et les garanties de livraison. »',
          deepDive:
            "## Exploiter les connaissances transférables\n\nUne question sur une technologie inconnue n'est pas forcément éliminatoire. Dire précisément où s'arrête votre expérience : « Je ne l'ai pas utilisée en production. Je connais le principe de [concept réellement maîtrisé], mais je vérifierais [contrat ou limite spécifique]. » Si vous n'en connaissez même pas le principe, demander une clarification plutôt que supposer son fonctionnement.\n\nExemple fictif : un développeur ayant utilisé PostgreSQL mais pas un moteur de recherche distribué peut expliquer les compromis qu'il maîtrise sur les index, les filtres et les mesures de latence, sans prétendre que les deux systèmes assurent les mêmes garanties. Proposer de lire la documentation, monter un exemple minimal et mesurer un cas métier précis.\n\n## Pendant et après l'entretien\n\nSi l'interlocuteur propose un problème, raisonner à partir des hypothèses explicitement données ; distinguer intuition et fait attesté. Une mauvaise piste corrigée après une clarification est préférable à une certitude inventée. Après l'entretien, noter les notions à étudier et vérifier les réponses. L'objectif est de démontrer votre capacité à apprendre et à raisonner, pas de remplir chaque silence.\n\n[Référence](https://usajobshelp.opm.gov/hc/en-us/articles/58418803731219-How-to-Prepare-for-an-Interview)",
        },
      ],
    },
    {
      id: 'beh-scenarios',
      title: "Situations d'Équipe, Échecs & Leadership",
      i18n: {
        en: {
          title: 'Teamwork, Failures & Ownership',
        },
      },
      questions: [
        {
          id: 'beh-10',
          question:
            'Comment gérez-vous des exigences ambiguës, une deadline serrée ou des priorités concurrentes ?',
          i18n: {
            en: {
              question:
                'How do you handle ambiguous requirements, tight deadlines, or competing priorities?',
            },
          },
          answer:
            "Rendez les ambiguïtés et contraintes visibles tôt. Clarifiez le problème, critères d'acceptation et dépendances ; proposez des options de périmètre/délai avec leurs effets et faites valider l'arbitrage. N'effacez pas silencieusement les vérifications critiques.",
          deepDive:
            "## Clarifier avant de promettre\n\nUn délai fixé ne signifie pas que tout le périmètre est obligatoire. Face à une demande ambiguë, demander l'objectif métier, le cas nominal, les erreurs à gérer et le critère observable de réussite. Si deux priorités se contredisent, présenter une estimation avec ses hypothèses et distinguer ce qui est indispensable de ce qui peut attendre.\n\nExemple de scénario fictif : une recherche doit sortir vendredi et le comportement des filtres n'est pas décidé. Proposer de livrer d'abord la recherche simple avec erreurs et accessibilité essentielles, puis d'ajouter les filtres après validation du besoin. Si les filtres sont critiques pour l'usage, revoir plutôt le délai ou les autres fonctionnalités. Faire valider le choix par la personne responsable, pas par une décision silencieuse dans le code.\n\n## Montrer votre manière de travailler\n\nEn entretien, préciser comment vous avez identifié le risque tôt, présenté les options et communiqué le choix. Expliquez quels contrôles vous ne sacrifiez pas (autorisation, intégrité des données ou validation du parcours critique). Une estimation peut changer après une découverte technique : il faut réviser la prévision et les compromis, pas cacher le retard.\n\n[Référence](https://www.opm.gov/policy-data-oversight/assessment-and-selection/structured-interviews/)",
          example:
            "Pour vendredi, livrer le flux principal testé et reporter l'export, ou déplacer la date si le périmètre entier est indispensable.",
        },
        {
          id: 'beh-3',
          question: 'Comment gérez-vous un désaccord technique avec un collègue ou un manager ?',
          i18n: {
            en: {
              question: 'How do you handle a technical disagreement with a teammate or manager?',
            },
          },
          answer:
            'Reformulez le désaccord et les contraintes de chacun. Comparez les options avec des critères communs, puis proposez une décision ou un essai limité. Si le risque concerne sécurité, éthique ou conformité, escaladez par le canal adapté.',
          deepDive:
            "## Distinguer le besoin du moyen\n\nDeux personnes peuvent défendre des solutions différentes tout en partageant le même objectif. Si l'une propose une nouvelle file de messages et l'autre un traitement synchrone, clarifier les contraintes : volume, délai acceptable, perte tolérée, exploitation et coût de maintenance. Demander quel risque la proposition traite et ce qui permettrait de la vérifier.\n\nUne réponse convaincante raconte un désaccord réel : quelles données manquaient, comment vous avez écouté, quelles options ont été comparées et comment la décision a été prise. Un prototype limité ou une mesure représentative peut résoudre un désaccord de performance ; il ne suffit pas à vérifier un problème de conformité.\n\n## Après la décision\n\nDocumenter le compromis et les conditions qui justifieraient de le revoir. Si une autre solution est retenue après arbitrage, contribuer loyablement à son exécution tant qu'elle respecte les obligations de sécurité et d'éthique. Un risque grave non traité doit être signalé au responsable compétent. L'objectif n'est pas de prouver que vous aviez raison, mais de montrer que l'équipe a pris une décision éclairée.\n\n[Référence](https://www.opm.gov/policy-data-oversight/assessment-and-selection/structured-interviews/)",
          example:
            'Une équipe hésite entre un module interne et un microservice. Demandez les contraintes de déploiement et les pannes à isoler, puis comparez deux options avec ces critères. Fixez la décision à une date et documentez ce qui reste à vérifier.',
        },
        {
          id: 'beh-2',
          question:
            "Comment parler d'un échec ou d'une erreur en production sans vous dévaloriser ?",
          i18n: {
            en: {
              question:
                'How do you talk about a failure or production mistake without undermining yourself?',
            },
          },
          answer:
            "Décrivez une erreur réelle, votre responsabilité, la détection et la mitigation. Expliquez la cause et le changement qui a réduit la probabilité ou l'impact futur. Évitez de promettre qu'un incident ne se reproduira jamais.",
          deepDive:
            "## Raconter une erreur sans la minimiser\n\nChoisir un incident réel dont vous connaissez le déroulement. Décrire le changement ou la décision à l'origine du problème, comment il a été détecté, l'impact effectivement observé et ce que vous avez fait pour restaurer le service. Ne pas spéculer sur des données que vous n'aviez pas et ne pas attribuer toute la responsabilité à un collègue.\n\nExemple fictif d'analyse : une modification de pagination a masqué des éléments. Le retour à la version précédente peut restaurer le service ; un test sur deux pages et les doublons permet ensuite de reproduire la cause. La vraie correction peut concerner un ordre de tri instable, pas seulement l'affichage. C'est l'explication causale et le changement mesurable qui comptent.\n\n## Séparer mitigation et prévention\n\nUne restauration rapide réduit l'impact immédiat sans supprimer la cause. Une action après incident peut renforcer une validation, une alerte, un test de contrat ou un processus de déploiement. Préciser comment vous avez contrôlé son efficacité et ce qui reste incertain. Une bonne rétrospective porte sur le système et les décisions disponibles à l'époque, plutôt que sur la recherche d'un coupable.\n\n[Référence](https://www.opm.gov/policy-data-oversight/assessment-and-selection/structured-interviews/)",
          example:
            'Un changement casse un filtre ; vous revenez en arrière, reproduisez le cas et ajoutez un test de non-régression.',
        },
        {
          id: 'beh-5',
          question:
            'Comment démontrez-vous votre leadership technique, votre mentorat et votre communication avec des non-techniques ?',
          i18n: {
            en: {
              question:
                'How do you demonstrate technical ownership, mentoring, and communication with non-technical stakeholders?',
            },
          },
          answer:
            "Le leadership technique peut prendre la forme d'une initiative documentée sans autorité hiérarchique. Le mentorat développe l'autonomie par questions, exemples et feedback ; la communication non technique traduit les conséquences en impact, coûts, délais et risques.",
          deepDive:
            "## Montrer l'effet sur l'équipe\n\nLe leadership n'exige pas un titre de manager. Choisir un exemple où vous avez réduit un obstacle collectif : une décision technique clarifiée, un test reproductible, une documentation de mise en service ou une revue qui a aidé un collègue. Expliquer votre contribution et la manière dont les autres ont pu ensuite agir sans dépendre de vous.\n\nEn mentorat, donner d'abord un problème de taille adaptée, demander au collègue de formuler son hypothèse, puis construire un exemple ou un test ensemble. Le résultat intéressant est son autonomie sur une tâche similaire. Ne pas confondre accompagnement et prise en charge de chaque décision à sa place.\n\n## Adapter le langage\n\nDevant un responsable non technique, remplacer les détails de mécanisme par des conséquences vérifiables. Au lieu de multiplier les termes sur la mise en cache, expliquer que certaines informations peuvent rester obsolètes pendant un délai donné et que l'équipe doit décider si ce délai est acceptable. Garder les détails techniques prêts pour une relance. Appuyer votre récit sur ce que l'équipe a effectivement observé, sans inventer des gains chiffrés.\n\n[Référence](https://www.opm.gov/policy-data-oversight/assessment-and-selection/structured-interviews/)",
          example:
            'Un collègue bloque sur un N+1. Vous reproduisez le cas ensemble, l’aidez à comparer deux plans, puis il explique sa correction à l’équipe. Vous présentez au produit le gain de latence mesuré, pas seulement la technique.',
        },
        {
          id: 'beh-v4-review',
          question:
            'En entretien, un collègue propose de fusionner du code dont les tests critiques échouent : que faites-vous ?',
          i18n: {
            en: {
              question:
                'In an interview, a teammate wants to merge code failing critical tests: what do you do?',
            },
          },
          answer:
            'Exposez le test qui échoue, son impact et le risque concret. Distinguez blocage réel et instabilité non liée. Proposez un correctif ou une réduction de périmètre, impliquez le responsable de décision si nécessaire et protégez le contrat de livraison.',
          example:
            'Dans une simulation, le test d’autorisation échoue avant une release : bloquez ce changement jusqu’à vérification et proposez de livrer les changements indépendants.',
          deepDive:
            "## Examiner le signal de test\n\nCommencer par identifier le test défaillant : quelle exigence couvre-t-il, échoue-t-il seulement avec le changement, peut-on reproduire l'échec sur la version de référence ? Une panne d'infrastructure isolée n'a pas les mêmes conséquences qu'un test reproduisant une fuite de données ou une suppression incorrecte. Ne pas qualifier un test d'instable simplement parce qu'il bloque une fusion.\n\nDans le scénario fictif d'une modification d'autorisation, si le test montrant qu'un utilisateur ne peut pas lire la ressource d'un autre échoue, la fusion doit attendre la correction ou une réduction de périmètre sûre. Fournir l'observation reproductible et proposer de travailler avec l'auteur. Si un test est réellement extérieur au changement, documenter son état et suivre la politique de l'équipe plutôt que le désactiver discrètement.\n\n## Décider et communiquer\n\nÉnoncer le risque sur le produit, pas une critique personnelle. Si un ajustement de délai ou de périmètre est nécessaire, informer le responsable de livraison. Vérifier le correctif et les autres contrôles avant de fusionner. Dans une réponse comportementale, annoncer clairement la décision et expliquer comment vous avez préservé à la fois la relation et le contrat de qualité.\n\n[Référence](https://google.github.io/eng-practices/review/reviewer/)",
        },
      ],
    },
  ],
};
