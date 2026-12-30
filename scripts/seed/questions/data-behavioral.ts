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
            "Préparez une version courte et une plus technique. Un junior peut parler d'un projet d'étude ; ne revendiquez pas une responsabilité ou un résultat que vous n'avez pas eus.",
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
            "Exemple fictif : une API de facturation ralentissait ; j'ai identifié un N+1, corrigé la requête puis comparé les latences avant/après. Le résultat réel doit être remplacé par vos mesures.",
          deepDive:
            "Choisissez une expérience vécue. Demandez-vous : qu'ai-je fait personnellement, quelle preuve du résultat ai-je et que ferais-je différemment ?",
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
            "Préparez deux éléments vérifiés sur l'entreprise et une attente concrète. Ne donnez pas une réponse générique identique à tous les employeurs.",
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
            "Préparez votre seuil minimum et les éléments du package qui comptent vraiment. Distinguez une information donnée par le recruteur d'une hypothèse de marché.",
          example:
            "« Quel est le périmètre de responsabilité attendu et comment l'équipe mesure-t-elle une prise de poste réussie ? »",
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
            'Si l’entretien vous donne un problème, posez les questions nécessaires puis raisonnez à voix haute. Exposez vos hypothèses sans revendiquer des résultats inexistants.',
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
            'Choisissez un exemple vécu, explicitez les hypothèses et le résultat. Vérifiez ce qui restait non négociable pour la qualité ou sécurité.',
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
            'Racontez un cas réel en précisant votre rôle, le désaccord initial, la décision collective et le résultat. Évitez de présenter le collègue comme un obstacle.',
          example:
            "Deux choix d'architecture diffèrent en délai et maintenance ; un prototype mesuré peut réduire l'incertitude.",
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
            "Évaluez la réponse sur la transparence, la priorité utilisateur, les preuves et les apprentissages, pas sur la gravité de l'incident.",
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
            'Choisissez une compétence et un cas vécu plutôt que trois listes. Décrivez le comportement observé, son impact et le changement obtenu.',
          example:
            "Un collègue bloqué sur une requête lente : diagnostiquer ensemble puis le laisser expliquer sa correction à l'équipe.",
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
            'Précisez ce que vous avez réellement fait dans une situation comparable ; expliquez le résultat et l’apprentissage. Ne présentez pas un désaccord comme une faute personnelle.',
        },
      ],
    },
  ],
};
