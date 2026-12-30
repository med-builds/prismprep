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
      title: 'Structurer ses réponses & présenter son parcours',
      i18n: {
        en: {
          title: 'Structuring Answers & Presenting Your Experience',
        },
      },
      questions: [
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
          id: 'beh-v8-project',
          question:
            'Comment présenter un projet technique significatif et votre contribution réelle ?',
          i18n: {
            en: {
              question:
                'How do you present a meaningful technical project and your actual contribution?',
            },
          },
          answer:
            "Présentez le problème, les utilisateurs, les contraintes, votre périmètre et une décision dont vous pouvez expliquer les alternatives. Expliquez comment l'équipe a validé la solution et donnez uniquement des résultats que vous pouvez justifier.",
          example:
            "Trame à personnaliser : « Le besoin était [objectif]. J'étais responsable de [périmètre]. J'ai choisi [approche] car [contrainte]. Nous avons validé par [preuve]. »",
          deepDive:
            "## Ne pas transformer le récit en inventaire de technologies\n\nChoisissez un projet dont vous connaissez les décisions, plutôt que le plus impressionnant sur le papier. Commencez par le problème utilisateur ou métier et les contraintes pertinentes. Décrivez ensuite l'architecture à un niveau adapté à l'interlocuteur. Une distinction essentielle est ce qui existait avant votre arrivée, ce que l'équipe a réalisé et ce que vous avez personnellement pris en charge.\n\nPréparez une décision concrète. Par exemple, si vous avez réellement participé à l'évolution d'une API, expliquez la difficulté observée, l'option retenue et une alternative écartée. Montrez comment vous avez vérifié la compatibilité, la qualité ou le résultat métier. Un test de non-régression ou une démonstration validée peut être une preuve suffisante ; n'inventez pas de chiffre de performance.\n\nAttendez-vous aux relances sur les limites, la mise en production, l'exploitation et ce que vous feriez différemment. Si vous n'avez pas géré le déploiement, dites qui l'a pris en charge et ce que vous en savez. Préparer un schéma simple peut aider, mais n'emportez pas de captures ni de code confidentiel. L'objectif est d'évaluer votre raisonnement, pas de réciter un dossier de vente.\n\n[Référence](https://usajobshelp.opm.gov/hc/en-us/articles/58418803731219-How-to-Prepare-for-an-Interview)",
        },
        {
          id: 'beh-v8-strengths',
          question:
            "Comment parler de vos points forts et d'un axe de progression sans réponse stéréotypée ?",
          i18n: {
            en: {
              question:
                'How do you discuss strengths and a development area without a canned answer?',
            },
          },
          answer:
            "Choisissez un point fort lié au poste et illustrez-le par un comportement réel. Pour l'axe de progression, décrivez une limite concrète et la démarche engagée pour la réduire, sans présenter une qualité déguisée en défaut ni prétendre que le problème est résolu.",
          example:
            "Si c'est vrai, une personne peu expérimentée en exploitation peut expliquer qu'elle commence à participer à des revues d'incidents et à vérifier les métriques du service.",
          deepDive:
            "## Faire le lien avec le travail attendu\n\nPrenez un critère de l'offre, par exemple résolution de problèmes ou collaboration. Pour un point fort, identifiez une situation où vous avez mobilisé cette compétence : comment avez-vous formulé le problème, travaillé avec les autres, pris une décision ou vérifié ce qui a changé ? Une qualification abstraite comme « rigoureux » a peu de valeur sans comportement observable.\n\nChoisissez ensuite un axe de progression honnête. Précisez la circonstance dans laquelle il se manifeste et son effet sur le travail. Évitez les réponses telles que « trop perfectionniste » si elles ne décrivent aucun problème réel. Si vous avez du mal à prévoir les dépendances d'une tâche, vous pouvez expliquer quel mécanisme concret vous essayez d'améliorer : vérifier les contrats plus tôt, demander un avis ou découper une estimation.\n\nPréparez aussi un indicateur de progression vérifiable, par exemple une revue reçue ou une prochaine tâche menée avec davantage d'autonomie. Si vous débutez, un projet pédagogique ou bénévole peut constituer un exemple honnête. Il n'est pas nécessaire que la progression soit terminée : être capable d'identifier une limite et de demander un soutien adapté fait partie des compétences professionnelles.\n\n[Référence](https://usajobshelp.opm.gov/hc/en-us/articles/58418803731219-How-to-Prepare-for-an-Interview)",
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
      title: 'Collaboration, feedback & leadership',
      i18n: {
        en: {
          title: 'Collaboration, Feedback & Leadership',
        },
      },
      questions: [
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
          id: 'beh-v8-feedback',
          question:
            'Pouvez-vous décrire une critique technique que vous avez reçue et comment vous y avez répondu ?',
          i18n: {
            en: {
              question: 'Can you describe technical feedback you received and how you responded?',
            },
          },
          answer:
            "Expliquez le contexte réel, ce que la critique remettait en question, comment vous avez clarifié ou vérifié son bien-fondé, puis le changement réalisé et son résultat. Vous pouvez ne pas être d'accord si vous argumentez sur les faits et restez ouvert.",
          example:
            "Dans un cas fictif, un reviewer signale que la gestion d'erreur absorbe un échec API ; reproduisez le problème, proposez une correction et vérifiez le nouveau comportement.",
          deepDive:
            "## Comprendre avant de corriger\n\nUn retour de revue peut signaler une erreur, une préférence de style ou une conséquence métier mal comprise. Commencez par relire le commentaire, demander un exemple si nécessaire et vérifier le comportement concerné. Il est raisonnable de proposer une autre solution si elle répond mieux aux contraintes. Ne confondez pas recevoir une critique avec devoir accepter chaque préférence sans discussion.\n\nPour choisir votre récit, prenez un commentaire réel qui vous a fait évoluer. Précisez l'approche initiale et ce que le retour a révélé. Si un test ou une reproduction a permis de départager deux hypothèses, expliquez ce que vous avez découvert. Puis décrivez l'action prise et la manière dont vous avez validé le résultat avec la personne concernée.\n\nLa relance « Et si vous n'étiez pas d'accord ? » cherche souvent à apprécier la capacité de dialogue. Vous pouvez expliquer que vous avez comparé les solutions, reconnu ce que vous aviez mal compris ou documenté un compromis conforme aux conventions de l'équipe. L'amélioration peut être personnelle (une meilleure habitude de test) autant que technique. Choisissez une expérience authentique, même ordinaire : l'enjeu est de montrer comment vous apprenez.\n\n[Référence](https://google.github.io/eng-practices/review/developer/handling-comments.html)",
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
      ],
    },
    {
      id: 'beh-delivery',
      title: 'Responsabilité, produit & livraison',
      i18n: {
        en: {
          title: 'Ownership, Product & Delivery',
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
          id: 'beh-v8-user-needs',
          question:
            'Pouvez-vous décrire comment vous avez utilisé un retour utilisateur pour améliorer une fonctionnalité ?',
          i18n: {
            en: {
              question: 'Can you describe how you used user feedback to improve a feature?',
            },
          },
          answer:
            "Distinguez la demande exprimée du problème observé. Vérifiez le parcours avec les personnes concernées, proposez une modification mesurable et validez le résultat. Expliquez ce que vous avez appris, y compris si la première solution n'était pas la bonne.",
          example:
            "Dans un scénario fictif, un export demandé parce que les utilisateurs ne retrouvent pas leurs dossiers peut révéler un besoin de filtres plus efficaces plutôt qu'un export supplémentaire.",
          deepDive:
            "## Le besoin plutôt que le ticket\n\nUne demande de fonctionnalité est souvent la solution que l'utilisateur imagine à un obstacle. Interrogez le parcours concret : que cherche-t-il à accomplir, à quelle étape rencontre-t-il la difficulté, à quelle fréquence et avec quelles conséquences ? Vérifiez les contraintes métier et accessibilité. Il n'est pas nécessaire de remettre systématiquement en cause une demande claire ; il s'agit de comprendre ce qui permettra de valider la livraison.\n\nPour répondre en entretien, choisissez un cas réel et décrivez le signal utilisé : retour du support, observation de tâches, test utilisateur ou mesure existante. Expliquez comment vous l'avez relié à une hypothèse et comparé des options. Si vous ne disposiez pas de statistiques, dites comment vous avez obtenu une validation qualitative sans fabriquer de résultat.\n\nDans un exemple hypothétique, les utilisateurs rouvrent régulièrement une liste après avoir consulté un détail. Restaurer leur position de lecture et leurs filtres peut être plus utile que leur ajouter un écran. Le critère pertinent est qu'ils puissent reprendre leur tâche sans répéter les manipulations. Documentez les retours et ce qui reste à vérifier, sans généraliser à tous les utilisateurs à partir d'un seul avis.\n\n[Référence](https://designsystem.digital.gov/design-principles/)",
        },
        {
          id: 'beh-v8-dependencies',
          question: 'Comment gérez-vous une dépendance bloquante avec une autre équipe ?',
          i18n: {
            en: {
              question: 'How do you handle a blocking dependency on another team?',
            },
          },
          answer:
            "Rendez le blocage visible avec son impact, le contrat attendu, l'échéance et la décision nécessaire. Contactez le responsable concerné, cherchez un travail indépendant ou une solution temporaire sûre et convenez d'un point de synchronisation. Informez les responsables si la date change.",
          example:
            "Une API nécessaire n'est pas encore disponible : convenez du schéma, écrivez un test de contrat et avancez sur les parties indépendantes sans présenter la maquette comme une intégration réelle.",
          deepDive:
            "## Réduire le temps perdu sans déplacer le risque\n\nDistinguez une dépendance inconnue d'une dépendance identifiée mais non livrée. Lorsqu'un autre service doit fournir une API, documentez les entrées, sorties et erreurs attendues, qui peut décider et quelle date conditionne votre livraison. Demandez un engagement réaliste plutôt que multiplier les messages génériques. Si l'équipe partenaire est elle-même bloquée, identifiez le point sur lequel vous pouvez aider ou adapter le périmètre.\n\nUn contrat stabilisé permet parfois de travailler avec une fixture contrôlée pour développer l'écran et ses tests. Cette méthode est utile uniquement si vous indiquez clairement que la validation bout en bout reste à faire. Ne contournez pas les permissions ou les validations réelles pour respecter artificiellement une date, et n'introduisez pas une seconde source de vérité au nom du dépannage.\n\nRacontez une situation vraie : comment avez-vous identifié le risque, communiqué un besoin concret et proposé une solution ? Précisez le résultat du point de synchronisation et ce qui a été effectivement livré. Si la dépendance ne pouvait être résolue, expliquez comment l'équipe a ajusté le plan. Un blocage bien communiqué et géré peut montrer autant de compétence qu'une résolution complète.\n\n[Référence](https://scrumguides.org/scrum-guide.html)",
        },
        {
          id: 'beh-v8-debt',
          question: 'Comment convaincre le produit ou le manager de traiter une dette technique ?',
          i18n: {
            en: {
              question: 'How do you persuade product or management to address technical debt?',
            },
          },
          answer:
            "Traduisez le problème technique en conséquences observables pour le produit : incidents, régressions, temps de modification ou coût d'exploitation. Comparez l'investissement à l'inaction, proposez une amélioration bornée et un critère de validation, puis faites arbitrer les priorités.",
          example:
            "Une fonctionnalité modifiée souvent a plusieurs implémentations divergentes : proposez de mutualiser le comportement critique avec un test de compatibilité, plutôt qu'une réécriture générale.",
          deepDive:
            "## Identifier une dette qui coûte réellement\n\nUne technologie ancienne ou un code que vous n'aimez pas ne constitue pas automatiquement une dette prioritaire. Cherchez des conséquences observées : modifications répétées, défauts dupliqués, temps manuel, risques opérationnels ou impossibilité d'apporter une fonctionnalité prévue. Vérifiez les contraintes avant de recommander une refonte. Les faits techniques doivent être traduits pour l'interlocuteur, avec les incertitudes et le coût du travail proposé.\n\nPréparez deux options concrètes : continuer avec les risques actuels, ou corriger un comportement précis avec un périmètre et un résultat testable. Une réparation incrémentale peut permettre de continuer à livrer. Par exemple, factoriser la règle d'autorisation répétée évite des divergences sans changer les écrans ou réécrire l'architecture. Cette approche peut être incompatible avec une correction urgente : expliquez alors comment traiter le risque immédiat avant l'amélioration.\n\nEn entretien, indiquez comment la décision a été prise et comment vous avez mesuré son effet. N'avancez pas de réduction de coûts si vous ne l'avez pas mesurée. Si la proposition a été refusée, dites comment vous avez documenté le risque et contribué à l'arbitrage. Le leadership consiste à éclairer un choix, pas à obtenir toujours la solution que vous préférez.\n\n[Référence](https://google.github.io/eng-practices/review/reviewer/standard.html)",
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
        {
          id: 'beh-v8-ethics',
          question:
            "Que faites-vous si l'on vous demande de dissimuler un défaut grave ou de contourner une règle de confidentialité ?",
          i18n: {
            en: {
              question:
                'What do you do if asked to hide a serious defect or bypass a confidentiality rule?',
            },
          },
          answer:
            "Ne contournez pas la règle ni ne masquez le risque. Vérifiez les faits, expliquez les conséquences, proposez une solution sûre et utilisez le canal d'escalade approprié si le risque persiste. Limitez la diffusion des données concernées et restez factuel.",
          example:
            "Dans un scénario d'entretien, on vous demande de copier des données clients en clair vers un outil non approuvé : refusez cette copie, proposez des données anonymisées ou un environnement autorisé et faites vérifier la solution.",
          deepDive:
            "## Distinguer désaccord et risque important\n\nUne instruction d'un collègue ou d'un manager ne rend pas légitime un accès à des données qui ne sont pas nécessaires ou autorisées. Vérifiez d'abord ce qui est réellement demandé et la politique applicable. Expliquez l'impact potentiel sans diffuser vous-même les données exposées. Proposez une alternative : environnement approuvé, données de test, réduction du périmètre ou suspension d'une action dangereuse.\n\nSi la demande concerne la dissimulation d'une vulnérabilité, documentez l'observation factuelle et utilisez les canaux prévus, par exemple responsable sécurité, procédures d'incident ou hiérarchie appropriée. N'essayez pas de résoudre un problème de confidentialité par une publication non autorisée. Dans une vraie situation, la conduite doit tenir compte du contexte, des obligations légales et des procédures de l'organisation.\n\nEn entretien, annoncez d'abord le comportement sûr que vous choisiriez, puis décrivez les vérifications, les personnes compétentes et le compromis proposé. Si vous n'avez jamais vécu ce cas, précisez que votre réponse est hypothétique. La capacité à protéger les utilisateurs et à signaler un risque sérieux compte davantage qu'une histoire spectaculaire ou inventée.\n\n[Référence](https://acm.org/binaries/content/assets/about/acm-code-of-ethics-and-professional-conduct.pdf)",
        },
      ],
    },
    {
      id: 'beh-career',
      title: 'Motivation & négociation',
      i18n: {
        en: {
          title: 'Motivation & Negotiation',
        },
      },
      questions: [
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
          id: 'beh-v8-role-expectations',
          question:
            "Comment clarifier les attentes du poste et les perspectives de progression avant d'accepter une offre ?",
          i18n: {
            en: {
              question:
                'How do you clarify role expectations and career progression before accepting an offer?',
            },
          },
          answer:
            "Demandez les résultats attendus pendant les premiers mois, les critères et responsables de l'évaluation, les moyens d'accompagnement et les conditions d'élargissement des responsabilités. Distinguez un processus concret d'une promesse ; vérifiez la compatibilité avec vos priorités.",
          example:
            '« Comment une intégration réussie est-elle évaluée après les trois premiers mois ? Quels critères permettent ensuite de passer au niveau suivant ? »',
          deepDive:
            "## Clarifier la réussite avant de s'engager\n\nLa description d'un poste peut regrouper beaucoup d'activités et ne pas dire lesquelles occuperont réellement vos premières semaines. Demandez à la personne qui supervise le rôle quels résultats elle attend de vous après la période d'intégration et comment ces résultats seront évalués. Faites préciser l'autonomie attendue, le soutien disponible et les dépendances. Cela permet de détecter un écart entre le niveau annoncé et les responsabilités réelles sans supposer qu'un titre correspond à la même réalité dans toutes les entreprises.\n\nUne ambition de progression doit aussi être concrète. Si la possibilité d'évoluer vers un rôle de référent technique vous intéresse, demandez quels critères distinguent les niveaux, comment sont organisés les retours et quelles occasions existent pour élargir son périmètre. Une promesse générale d'évolution n'est pas une échéance garantie. Un exemple récent d'accompagnement ou de promotion permet de comprendre le processus sans exiger d'informations personnelles sur des collègues.\n\nAprès l'entretien, notez ce qui est confirmé, ce qui reste vague et les écarts avec vos propres attentes. Si un critère important n'est pas clair, demandez une précision avant d'accepter l'offre. Vous ne cherchez pas à obtenir une promesse irréaliste, mais une compréhension partagée du travail et de votre progression possible.\n\n[Référence](https://cloudfront.careeronestop.org/JobSearch/Interview/get-ready.aspx?frd=true)",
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
      ],
    },
  ],
};
