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
      i18n: { en: { title: 'STAR Method, Pitch & Motivation' } },
      questions: [
        {
          id: 'beh-1',
          question: 'Comment structurer une réponse comportementale efficace avec la méthode STAR ?',
          i18n: { en: { question: 'How do you structure an effective behavioral answer using the STAR method?' } },
          answer:
            'Préparez 5 à 6 histoires réelles issues de vos projets et racontez-les en **2 minutes maximum** selon quatre temps déséquilibrés volontairement :\n\n- **Situation (15 %)** : contexte minimal pour comprendre l\'enjeu.\n- **Tâche (10 %)** : votre responsabilité précise (utilisez « je », pas seulement « on »).\n- **Action (55 %)** : les choix concrets que **vous** avez faits, les compromis arbitrés et pourquoi.\n- **Résultat (20 %)** : impact chiffré (latence réduite, incident évité, délai tenu) et apprentissage retenu.',
          example:
            '« Sur notre API de facturation (S), je devais réduire des timeouts récurrents avant le pic de fin de mois (T). J\'ai profilé les requêtes avec EXPLAIN ANALYZE, éliminé un N+1 JPA et ajouté un index composite (A), faisant passer la latence p95 de 1,8 s à 140 ms avec zéro incident à la clôture (R). »',
          deepDive: `# Erreurs qui font perdre des points en entretien comportemental

- Passer 3 minutes sur le contexte technique et expédier ses propres actions en 10 secondes.
- Dire « nous avons fait » tout du long : le recruteur a besoin de distinguer votre contribution individuelle de celle de l'équipe.
- Donner une réponse théorique (« en général, je ferais... ») au lieu d'un cas vécu précis.`,
        },
        {
          id: 'rh-11',
          question: 'Comment répondre efficacement à « Présentez-vous » en 90 secondes ?',
          i18n: { en: { question: 'How do you answer "Tell me about yourself" effectively in 90 seconds?' } },
          answer:
            'Évitez de réciter votre CV ligne par ligne. Suivez le fil **Présent → Passé marquant → Futur** :\n\n1. **Présent (30 s)** : votre rôle actuel, votre périmètre technique et une réalisation concrète récente.\n2. **Passé (30 s)** : 1 ou 2 expériences qui expliquent comment vous avez construit vos forces clés pour ce poste.\n3. **Futur (30 s)** : ce qui vous attire précisément dans **ce poste et cette entreprise** (produit, enjeux techniques, équipe).\n\nTerminez par une ouverture naturelle (« Je peux détailler un de ces projets si vous le souhaitez »).',
          deepDive: `# Adapter son pitch à l'interlocuteur

- **Face à un recruteur RH** : mettez l'accent sur le périmètre, la collaboration, l'impact métier et vos motivations.
- **Face à un Engineering Manager ou Staff Engineer** : mettez davantage en avant vos décisions d'architecture, l'échelle des systèmes et les problèmes techniques résolus.`,
        },
        {
          id: 'rh-13',
          question: 'Comment expliquer pourquoi vous quittez votre poste actuel et pourquoi ce rôle vous intéresse ?',
          i18n: { en: { question: 'How do you explain why you are leaving your current role and why you want this one?' } },
          answer:
            'Restez **factuel, positif et tourné vers l\'avant** : ne dénigrez jamais votre employeur ou manager actuel (le recruteur se demande immédiatement si vous parlerez ainsi de son équipe demain).\n\nFormulez la transition comme une recherche d\'évolution concrète : un **défi technique plus ambitieux**, davantage d\'**ownership produit**, ou une **taille d\'équipe** plus adaptée, puis reliez directement ce besoin à un élément spécifique de l\'entreprise visée (architecture, domaine, culture d\'ingénierie).',
          deepDive: `# Préparer ses preuves sur l'entreprise

Avant l'entretien, consultez le produit, le blog technique de l'équipe et l'offre en détail. Citer un défi concret (ex. migration, montée en charge, qualité d'expérience utilisateur) montre un intérêt authentique et préparé.`,
        },
        {
          id: 'rh-27',
          question: 'Comment aborder la négociation salariale et quelles questions pertinentes poser au recruteur ?',
          i18n: { en: { question: 'How do you approach salary negotiation and what high-signal questions should you ask the interviewer?' } },
          answer:
            '**Côté rémunération** : renseignez-vous en amont sur les fourchettes marché pour votre niveau et ville, donnez une **fourchette réaliste dont le bas vous satisfait vraiment**, et raisonnez en package global (fixe, variable, equity, télétravail, formation). En cas de question très tôt dans le processus, vous pouvez demander la fourchette budgétée pour le poste.\n\n**Questions à fort signal à poser en fin d\'entretien** :\n- « À quoi ressemblerait une première année très réussie sur ce poste ? »\n- « Quel est le plus gros défi technique ou produit de l\'équipe dans les 6 prochains mois ? »\n- « Comment les décisions d\'architecture et les priorités entre produit et dette technique sont-elles arbitrées ? »',
          deepDive: `# Ce que vos questions révèlent

Poser des questions précises sur le déploiement, l'astreinte, les revues de code ou la feuille de route produit vous permet à la fois d'évaluer si l'équipe vous convient réellement et de démontrer votre maturité d'ingénieur.`,
        },
      ],
    },
    {
      id: 'beh-scenarios',
      title: 'Situations d\'Équipe, Échecs & Leadership',
      i18n: { en: { title: 'Teamwork, Failures & Ownership' } },
      questions: [
        {
          id: 'beh-2',
          question: 'Comment parler d\'un échec ou d\'une erreur en production sans vous dévaloriser ?',
          i18n: { en: { question: 'How do you talk about a failure or production mistake without undermining yourself?' } },
          answer:
            'Choisissez un **vrai** incident (pas un faux défaut déguisé), assumez votre part de responsabilité **sans blâmer les autres**, puis concentrez 70 % de votre réponse sur la résolution et ce que vous avez **changé durablement**.\n\nStructure gagnante : erreur factuelle → détection et mitigation rapide → analyse de cause racine (*post-mortem sans blâme*) → garde-fou pérenne ajouté (test de non-régression, vérification CI, feature flag, alerte) pour que l\'erreur ne puisse plus se reproduire.',
          deepDive: `# Ce que le recruteur évalue vraiment

Les recruteurs savent que tout ingénieur qui livre en production finit par casser quelque chose. Ils évaluent votre **lucidité**, votre **calme sous pression** et votre capacité à transformer un incident en amélioration systémique.`,
        },
        {
          id: 'beh-3',
          question: 'Comment gérez-vous un désaccord technique avec un collègue ou un manager ?',
          i18n: { en: { question: 'How do you handle a technical disagreement with a teammate or manager?' } },
          answer:
            'Commencez par **écouter et reformuler** le point de vue de l\'autre pour vérifier que vous comprenez ses contraintes (souvent un désaccord vient d\'objectifs différents : délai vs maintenabilité).\n\nRamenez ensuite la discussion sur des **critères objectifs** : benchmark, prototype court (*timeboxé*), coût de maintenance ou risques de sécurité, en posant les options par écrit (mini-RFC). Si la décision finale ne va pas dans votre sens après un débat honnête, appliquez le principe **« Disagree and Commit »** : soutenez l\'exécution loyalement tout en définissant un critère mesurable pour réévaluer plus tard.',
          deepDive: `# Éviter les impasses d'ego

Parlez toujours des **compromis de chaque option** (« Option A réduit le délai de 2 semaines mais ajoute ce risque ») plutôt que de « ton approche vs mon approche ».`,
        },
        {
          id: 'beh-10',
          question: 'Comment gérez-vous des exigences ambiguës, une deadline serrée ou des priorités concurrentes ?',
          i18n: { en: { question: 'How do you handle ambiguous requirements, tight deadlines, or competing priorities?' } },
          answer:
            '- **Ambiguïté** : clarifiez d\'abord le problème utilisateur et les critères de succès avec le PM/métier, listez explicitement vos hypothèses par écrit et livrez une première tranche verticale testable rapidement plutôt que de coder 3 semaines dans le flou.\n- **Deadline serrée / priorités concurrentes** : rendez les arbitrages **visibles tôt** (dès qu\'un dérapage se profile, jamais la veille). Proposez des options concrètes : réduire le périmètre au MVP essentiel, reporter une demande moins prioritaire, ou sécuriser la mise en production par un feature flag — sans jamais sacrifier silencieusement les tests critiques ou la sécurité.',
          deepDive: `# Communiquer un arbitrage au produit

Ne répondez jamais simplement « c'est impossible ». Répondez : « Pour tenir vendredi, on peut livrer le flux principal complet et reporter l'export CSV à mardi, ou garder le périmètre entier pour mercredi prochain. Quelle option préférez-vous ? »`,
        },
        {
          id: 'beh-5',
          question: 'Comment démontrez-vous votre leadership technique, votre mentorat et votre communication avec des non-techniques ?',
          i18n: { en: { question: 'How do you demonstrate technical ownership, mentoring, and communication with non-technical stakeholders?' } },
          answer:
            '- **Leadership sans autorité** : prendre l\'initiative sur un sujet flou, aligner les parties prenantes avec un document clair, débloquer les autres et assumer le suivi jusqu\'en production.\n- **Mentorat** : guider par des questions ouvertes plutôt que de tout réécrire à la place du junior, faire du pair programming ciblé et donner un feedback précis, bienveillant et actionnable.\n- **Interlocuteurs non techniques** : supprimer le jargon interne et traduire les choix techniques en **impact utilisateur, coût, délai et risque** (ex. expliquer un problème d\'indexation en temps d\'attente client et risque de perte de commande).',
          deepDive: `# Donner et recevoir du feedback

Pour donner un feedback constructif, utilisez le cadre **SBI** (*Situation – Behavior – Impact*) : décrivez un fait précis observé et son impact concret, en privé et rapidement, plutôt qu'un jugement général sur la personne.`,
        },
      ],
    },
  ],
};