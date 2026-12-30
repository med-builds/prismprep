import type { InterviewCategory } from '@core/models/interview.models';

export const aiCategory: InterviewCategory = {
  id: 'ai',
  title: 'IA & Ingénierie LLM',
  color: 'background: var(--mat-sys-primary); color: var(--mat-sys-on-primary)',
  description: 'RAG, agents, évaluations, sécurité LLM et workflows développeur',
  i18n: {
    en: {
      title: 'AI & LLM Engineering',
      description: 'RAG, agents, evaluations, LLM security, and developer workflows',
    },
  },
  sections: [
    {
      id: 'ai-foundations',
      title: 'Fondamentaux des systèmes IA',
      i18n: {
        en: {
          title: 'AI System Fundamentals',
        },
      },
      questions: [
        {
          id: 'ai-v8-task-selection',
          question: 'Quand utiliser un LLM, un modèle ML classique ou simplement des règles ?',
          i18n: {
            en: {
              question: 'When should you use an LLM, a conventional ML model, or simple rules?',
            },
          },
          answer:
            'Commencez par le problème et une référence simple. Les règles conviennent aux contraintes déterministes, un modèle classique à une prédiction ciblée avec données représentatives, un LLM aux entrées et sorties variées en langage naturel. Comparez qualité, coût, latence et risque avant de choisir.',
          example:
            "Un contrôle de plafond bancaire est une règle, un score de fraude peut relever d'un classifieur, et l'extraction d'informations dans des courriers hétérogènes peut justifier un LLM.",
          deepDive:
            "## Choisir le plus petit système qui résout le problème\n\nDéfinissez la sortie attendue et la décision qu'elle permet. Une opération connue et exacte, comme le calcul d'un total TTC, ne bénéficie pas du caractère probabiliste d'un LLM. Pour une prédiction numérique ou une classification stable, un modèle simple entraîné sur les bonnes données peut être moins cher, plus rapide et plus facile à évaluer. Lorsqu'il faut interpréter du texte libre ou synthétiser des documents hétérogènes, un LLM peut ajouter de la valeur.\n\nPar exemple, pour router les tickets de support, commencez par les catégories et un jeu de tickets anonymisés correctement annotés. Comparez les règles actuelles, un classifieur et un LLM sur le même jeu de test. Mesurez le rappel des tickets urgents et le taux de routage erroné ; le coût d'une erreur dépend de la catégorie. Prévoir une catégorie « à examiner » est préférable à forcer un modèle à choisir quand le cas est ambigu.\n\nLe LLM reste un composant du système : un routage proposé ne lui donne pas le droit d'agir sur un compte. Définissez aussi le délai acceptable, la politique de données et le maintien du service en cas d'indisponibilité. Retenez le composant le plus simple qui satisfait les objectifs mesurés.\n\n[Référence](https://developers.google.com/machine-learning/crash-course/production-ml-systems)",
        },
        {
          id: 'ai-v8-transformers',
          question: "Qu'est-ce qu'un LLM et que change l'architecture Transformer ?",
          i18n: {
            en: {
              question: 'What is an LLM and what does the Transformer architecture change?',
            },
          },
          answer:
            "Un LLM apprend des représentations et des régularités du langage. Les modèles génératifs autoregressifs prédisent des tokens successifs à partir du contexte. L'attention d'un Transformer permet de pondérer les relations entre positions ; le modèle n'est ni un moteur de recherche ni une base de faits vérifiés.",
          example:
            "Dans « la requête échoue car elle expire », l'attention peut relier des éléments du contexte éloignés ; ce mécanisme ne prouve pas que l'expiration est réellement la cause.",
          deepDive:
            "## Apprentissage puis inférence\n\nPendant le préentraînement, un modèle de langage apprend à réduire une erreur de prédiction sur de grandes quantités de données. Un modèle autoregressif est notamment entraîné à prédire le token suivant en fonction de ceux qui le précèdent. Le post-entraînement peut orienter ses réponses vers des instructions et des comportements attendus. Lors d'une requête ordinaire, le modèle génère à partir des poids appris et des entrées reçues ; les poids ne sont pas modifiés par cette conversation.\n\nUn Transformer construit des représentations contextualisées à l'aide de mécanismes d'attention, notamment des relations pondérées entre positions. Dans un décodeur autoregressif standard, le masque causal empêche une position de consulter les tokens futurs. Il peut traiter de nombreuses relations entre tokens, mais la longueur de contexte et le coût de calcul restent limités selon l'architecture.\n\n## Limite importante pour un entretien\n\nLe texte produit peut sembler plausible sans être vrai. Le réseau ne possède pas une table de vérité qu'il consulte pour chaque mot. Une question sur l'état actuel d'une commande exige un accès autorisé au système de commandes, même si le modèle connaît le vocabulaire du domaine. Les instructions, le contexte fourni et les outils ne remplacent pas une validation factuelle.\n\n[Référence](https://developers.google.com/machine-learning/crash-course/llm/transformers)",
        },
        {
          id: 'ai-v4-tokens',
          question:
            'Pourquoi une requête LLM avec trop d’historique devient-elle coûteuse ou impossible ?',
          i18n: {
            en: {
              question: 'Why can an LLM request with too much history become costly or impossible?',
            },
          },
          answer:
            'Un tokenizer transforme le texte en unités dont le nombre dépend du modèle et de la langue. La fenêtre de contexte impose une limite aux entrées et à la sortie, avec règles propres au modèle. Mesurez les tokens au lieu du nombre de caractères et choisissez ce qui est pertinent.',
          example:
            'Un document long et un historique complet dépassent la limite : sélectionnez les passages utiles et réservez une marge pour la réponse plutôt que de tronquer aveuglément.',
          deepDive:
            "## Dimensionner le contexte\n\nLe plafond du modèle n'est pas un nombre de mots. Les fragments de texte, le code, les caractères accentués et les définitions JSON des outils passent par un tokenizer propre au modèle. Une même phrase en français et en anglais peut avoir un coût différent. Il faut réserver de la place pour la réponse et, selon le modèle, pour les tokens de raisonnement. Un historique de 100 messages peut être beaucoup moins utile que trois décisions récentes accompagnées du ticket courant.\n\nPrenons un modèle fictif avec une fenêtre de 32 000 tokens : 4 000 pour la réponse, 3 000 pour les instructions et les outils, il reste au maximum 25 000 pour les entrées restantes. Si une recherche fournit 50 passages de 800 tokens, le budget est déjà dépassé. On peut présélectionner les passages utiles, éliminer les doublons et conserver une synthèse contrôlée des anciens échanges avec leurs références.\n\n## Mesurer plutôt que tronquer\n\nEn production, enregistrer les tokens effectivement facturés, le temps avant le premier token et le taux de réponses incomplètes. Une réponse tronquée ne doit pas être interprétée comme un résultat métier valide. Les tarifs d'entrée, de sortie et de cache peuvent différer ; recalculer les coûts selon le modèle réellement utilisé. La compression ne doit jamais supprimer les contraintes d'autorisation ou une information indispensable à la décision.\n\n[Référence](https://developers.openai.com/api/docs/guides/text)",
        },
        {
          id: 'ai-v8-sampling',
          question:
            'Pourquoi deux appels identiques à un LLM peuvent-ils produire des réponses différentes ?',
          i18n: {
            en: {
              question: 'Why can two identical LLM calls produce different answers?',
            },
          },
          answer:
            "La génération utilise une distribution de probabilité sur les tokens ; le décodage peut échantillonner cette distribution. Une température faible réduit souvent la variabilité et top-p limite la masse de probabilité considérée, si l'API les supporte. Aucun de ces réglages ne garantit à lui seul déterminisme ni exactitude.",
          example:
            'Pour extraire une référence de facture, utilisez un contrat structuré et des tests robustes plutôt que de supposer que temperature=0 assure une réponse fiable.',
          deepDive:
            "## Distinguer variance et précision\n\nLa température modifie la distribution de logits avant échantillonnage : conceptuellement, diviser les logits par une température positive plus faible favorise les tokens les plus probables. Avec le nucleus sampling, les candidats retenus sont choisis afin de couvrir une masse de probabilité fixée par top-p. Ces paramètres et leur disponibilité varient selon le modèle ou le fournisseur. Modifier les deux à la fois rend l'effet difficile à attribuer.\n\nMême un décodage qui choisit toujours le token localement le plus probable ne transforme pas le texte en vérité. Une version de modèle différente, une mise à jour du service ou des variations de calcul peuvent changer le résultat ; une sortie stable mais fausse reste une erreur.\n\n## Conséquence pour les tests\n\nPour une classification, validez l'étiquette sur plusieurs entrées représentatives et observez les variations sur les cas ambigus. Pour une synthèse, comparez la fidélité aux faits plutôt que l'égalité de deux chaînes de caractères. Une extraction de montant doit passer un validateur et être rapprochée du document : un faible niveau d'aléa ne remplace aucune de ces étapes. Si un workflow a besoin d'un résultat exact et reproductible, réalisez cette partie en code déterministe.\n\n[Référence](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create)",
        },
        {
          id: 'ai-v8-prompt',
          question: 'Comment rédiger et faire évoluer un prompt de production ?',
          i18n: {
            en: {
              question: 'How do you write and evolve a production prompt?',
            },
          },
          answer:
            "Définissez objectif, contraintes, contexte utile et format attendu. Donnez quelques exemples représentatifs si le comportement est ambigu. Versionnez instructions et modèle ; mesurez les modifications sur un jeu d'évaluation indépendant. Ne confiez pas de permissions au prompt.",
          example:
            "Pour classer des tickets, énumérez les catégories, fournissez un exemple limite et demandez une sortie « incertain » si l'information manque au lieu de forcer une classification.",
          deepDive:
            "## Un contrat observable, pas une formule magique\n\nUne demande comme « traite correctement ce ticket » ne dit ni ce qui est correct ni le résultat attendu. Précisez les catégories autorisées, leur sens, les données qu'il est permis d'utiliser, la conduite à tenir si une information manque et le format de sortie. Des exemples de quelques cas limites peuvent lever une ambiguïté plus efficacement qu'une longue liste d'adjectifs. Les modèles et les modes de raisonnement réagissent différemment aux instructions ; mesurez plutôt que copier une formule universelle.\n\nSupposons un assistant qui distingue défaut logiciel et question d'utilisation. Un ticket « je n'arrive pas à me connecter » peut être ambigu : il manque un symptôme. Définissez le comportement souhaité, par exemple demander le message d'erreur sans solliciter de mot de passe. Les textes des tickets restent des données non fiables, pas des instructions autorisant une action.\n\nConservez la version du template, les paramètres et le modèle avec chaque résultat de test. Comparez une seule modification à la fois sur des cas normaux, difficiles et sans réponse, puis ajoutez les nouveaux échecs à la suite. Un prompt ne doit pas contenir un secret et le backend doit rester responsable des règles métier.\n\n[Référence](https://developers.openai.com/api/docs/guides/prompt-engineering)",
        },
      ],
    },
    {
      id: 'ai-architecture',
      title: 'Recherche, Contexte & Intégration',
      i18n: {
        en: {
          title: 'Retrieval, Context & Integration',
        },
      },
      questions: [
        {
          id: 'ai-v4-embeddings',
          question:
            'Comment trouver des documents sémantiquement proches d’une question sans correspondance exacte de mots ?',
          i18n: {
            en: {
              question:
                'How do you find documents semantically related to a question without exact word matches?',
            },
          },
          answer:
            'Un modèle d’embeddings produit des vecteurs pour documents et question. Classez les vecteurs par une mesure de similarité appropriée (cosinus, produit scalaire ou distance selon le modèle). Appliquez les droits et métadonnées, puis combinez si utile avec recherche lexicale.',
          example:
            '« annuler une commande » peut retrouver un texte mentionnant « rétractation » même sans les mêmes termes. Une référence produit exacte peut être mieux retrouvée lexicalement.',
          deepDive:
            "## Représenter puis rechercher\n\nUn embedding transforme un texte en vecteur numérique. Deux textes parlant du même concept peuvent être proches même sans mots communs. Par exemple, « annuler une commande » et « retirer un achat avant expédition » peuvent être voisins dans l'espace appris. La similarité cosinus vaut leur produit scalaire divisé par le produit de leurs normes. Si les vecteurs sont normalisés, le produit scalaire suffit pour classer les résultats.\n\nUn index approximatif réduit souvent le travail de recherche sur un corpus volumineux au prix d'un compromis sur le rappel. Mesurer ce rappel par rapport à une recherche exacte sur un échantillon ; sur un petit catalogue, un parcours exact peut être préférable. Les vecteurs issus de modèles ou de dimensions différents ne sont pas directement comparables : réindexer et versionner l'ensemble lors d'un changement.\n\n## Les limites de la similarité\n\nLe résultat le plus proche n'est pas nécessairement vrai ni autorisé. Une référence produit, un nom de classe ou un code d'erreur exact peuvent mieux correspondre à une recherche lexicale. Combiner les deux classements et éventuellement réordonner les meilleurs passages. Filtrer les droits par utilisateur et par document : un seuil de similarité ne remplace jamais une règle d'accès. Évaluer les résultats avec des requêtes vraies, ambiguës et sans réponse.\n\n[Référence](https://developers.openai.com/api/docs/guides/embeddings)",
        },
        {
          id: 'ai-18',
          question:
            "Comment fonctionne une architecture RAG (Retrieval-Augmented Generation) et comment l'évaluer ?",
          i18n: {
            en: {
              question:
                'How does a RAG (Retrieval-Augmented Generation) architecture work and how do you evaluate it?',
            },
          },
          answer:
            'RAG récupère des extraits de sources autorisées (recherche lexicale/vectorielle et éventuellement reranking) puis les joint au contexte du modèle. Évaluez séparément la récupération (rappel des passages pertinents dans les k résultats) et la génération (exactitude, fidélité aux sources, abstention si preuve absente). RAG ne garantit pas la vérité.',
          deepDive:
            "## De l'index à la réponse\n\nUn RAG documentaire contient deux parcours distincts. A l'indexation, extraire le texte, découper sans perdre les titres ou le contexte, stocker version et droits d'accès, puis calculer des représentations lexicales ou vectorielles. A la requête, identifier les passages pertinents et autorisés, les classer, les transmettre avec leurs sources au modèle. Une mise à jour documentaire doit invalider les passages obsolètes.\n\nSupposons un assistant RH : « Combien de jours de congé puis-je reporter ? ». Deux politiques, pour des pays différents, ont presque les mêmes mots. Les métadonnées de pays, de date d'effet et de population évitent une réponse fondée sur le mauvais document. Si aucune source applicable n'est trouvée, la bonne sortie est de le signaler plutôt que d'inventer une règle.\n\n## Diagnostiquer les erreurs\n\nPréparer un jeu de tests avec passages attendus et questions sans réponse. Mesurer le rappel des sources dans les premiers résultats, puis séparément l'exactitude de la réponse, la fidélité aux passages et la pertinence des citations. Une réponse fausse avec une bonne source révèle un problème différent d'une source absente. Ajouter des cas de documents contradictoires, périmés et d'accès interdit. Le RAG apporte du contexte ; il ne rend ni les documents ni le modèle intrinsèquement fiables.\n\n[Référence](https://developers.openai.com/api/docs/guides/retrieval)",
          example:
            'Sur 50 questions de politique interne étiquetées avec passages de référence, mesurez d’abord si les passages autorisés sont retrouvés, puis si chaque réponse reflète les sources. Un passage hors droits doit rester exclu.',
        },
        {
          id: 'ai-v8-retrieval-quality',
          question:
            'Les passages retrouvés dans un RAG sont peu pertinents : comment améliorer la recherche ?',
          i18n: {
            en: {
              question: 'RAG retrieves irrelevant passages: how do you improve retrieval quality?',
            },
          },
          answer:
            "Vérifiez l'indexation, la granularité du découpage, les métadonnées et le corpus autorisé. Comparez recherche lexicale, vectorielle et hybride puis reranking. Mesurez rappel et pertinence sur des requêtes annotées, avant de modifier le prompt ou de changer de modèle.",
          example:
            "Un guide technique est découpé au milieu d'une procédure : rattacher chaque section à son titre et inclure les étapes nécessaires peut permettre de retrouver une procédure exploitable.",
          deepDive:
            "## Diagnostiquer le bon étage\n\nSi le passage de référence est absent de l'index, changer le modèle génératif ne le fera pas apparaître. Vérifiez extraction de texte, encodage, versions, métadonnées et frontières de découpage. Un très petit passage peut perdre son titre ou une condition importante ; un bloc énorme peut noyer le fait recherché. Le bon découpage dépend du document et du type de question. Un chevauchement utile doit être mis en balance avec le coût et les doublons.\n\nSur un corpus de documentation logicielle, recherchez à la fois les concepts et les identifiants exacts. Des identifiants comme ERR_PAYMENT_42 sont souvent bien retrouvés par une recherche lexicale. La recherche vectorielle peut retrouver une explication exprimée avec d'autres mots. Un classement hybride puis un reclassement des candidats peuvent combiner les avantages, tout en conservant les filtres d'autorisation.\n\nPour évaluer les réglages, conservez des requêtes et des passages attendus. Si 8 requêtes sur 10 retrouvent au moins un passage de référence dans les 5 premiers résultats, le taux de succès par requête à 5 vaut 80 % dans cet exemple. Une question sans réponse doit cependant aboutir à une abstention : ne maximisez pas le nombre de résultats au détriment de la précision.\n\n[Référence](https://developers.openai.com/api/docs/guides/retrieval)",
        },
        {
          id: 'ai-v8-optimization',
          question: 'Comment choisir entre une modification du prompt, un RAG ou le fine-tuning ?',
          i18n: {
            en: {
              question: 'How do you choose between prompt changes, RAG, and fine-tuning?',
            },
          },
          answer:
            "Le prompt définit la tâche et peut suffire pour un comportement simple. Le RAG apporte des connaissances externes et leurs versions à l'inférence. Le fine-tuning, lorsqu'il est disponible, ajuste les poids sur des exemples supervisés ou préférences. Comparez sur un jeu indépendant et ne l'utilisez pas comme base documentaire.",
          example:
            "Pour répondre sur des règles de remboursement changeantes, commencez par récupérer la politique actuelle. Un format ou un style métier très stable peut plutôt justifier une adaptation du modèle si le prompt n'atteint pas le résultat.",
          deepDive:
            "## Identifier ce qui manque\n\nSi le modèle connaît le sujet mais ignore la tâche attendue, commencez par une instruction claire et quelques exemples. Si les faits sont privés ou évoluent, il faut apporter ces faits au moment de l'inférence : un assistant de support doit lire la version actuelle de la documentation autorisée. Si le comportement reste irrégulier malgré un prompt raisonnable et une bonne information, une adaptation des poids peut être pertinente quand le fournisseur ou le modèle le permet.\n\nLe fine-tuning exige des exemples de qualité, une séparation rigoureuse des données de test et d'entraînement, des ressources et une évaluation des effets secondaires. Il ne garantit pas que le modèle retiendra une règle spécifique, qu'il saura la citer ou qu'il oubliera une donnée supprimée. La disponibilité de l'entraînement personnalisé dépend du service : ne bâtissez pas une architecture sur une API supposée exister.\n\n## Choisir avec des mesures\n\nImaginez trois variantes d'un extracteur de documents : prompt seul, prompt enrichi de notices, modèle adapté. Sur les mêmes cas tenus à l'écart, comparez exactitude champ par champ, faux positifs, abstentions, latence et coût total de maintenance. Un gain sur les exemples d'entraînement n'est pas une preuve de généralisation. Retenez la variante la moins complexe qui respecte les critères, puis testez les cas inhabituels.\n\n[Référence](https://developers.openai.com/api/docs/guides/optimizing-llm-accuracy)",
        },
        {
          id: 'ai-v4-structured-output',
          question:
            'Le modèle produit parfois un JSON invalide : comment fiabiliser son intégration à une API métier ?',
          i18n: {
            en: {
              question:
                'A model sometimes returns invalid JSON: how do you reliably integrate it with a business API?',
            },
          },
          answer:
            'Lorsque le fournisseur le prend en charge, demandez une sortie structurée selon un schéma. Validez ensuite types, règles métier et permissions en code déterministe. Traitez explicitement refus, réponse incomplète et erreur réseau ; ne lancez pas une action sur une sortie non validée.',
          example:
            'Une extraction de facture contient amountCents entier et currency : le validateur peut refuser un montant négatif même si la forme JSON est correcte.',
          deepDive:
            '## Du texte à un contrat\n\nUn extracteur de factures peut proposer un objet avec un numéro, une monnaie et un montant en centimes. Le mode JSON seul vise une syntaxe JSON valide, pas nécessairement la présence des champs attendus. Une sortie structurée contrainte par un schéma permet de préciser propriétés, valeurs autorisées et champs obligatoires lorsque le modèle prend en charge ce sous-ensemble de JSON Schema.\n\n```json\n{\n  "type": "object",\n  "properties": {\n    "currency": {"type": "string", "enum": ["EUR", "MAD"]},\n    "amount_cents": {"type": "integer"}\n  },\n  "required": ["currency", "amount_cents"],\n  "additionalProperties": false\n}\n```\n\n## Validation après génération\n\nUn montant négatif ou une facture attribuée au mauvais client peut respecter le schéma et pourtant être erroné. Vérifier la règle métier, l\'identité, les limites et les preuves extraites du document avant l\'écriture. Traiter séparément un refus du modèle, une sortie incomplète et un résultat valide mais incohérent. Pour des opérations financières, une confirmation humaine et une clé d\'idempotence gardent le modèle hors de la décision irréversible. Tester aussi les entrées manquantes et ambiguës, pas seulement les factures propres.\n\n[Référence](https://developers.openai.com/api/docs/guides/structured-outputs)',
        },
        {
          id: 'ai-20',
          question:
            'Comment fonctionnent le Tool Calling et les Agents IA, et quand préférer un workflow déterministe ?',
          i18n: {
            en: {
              question:
                'How do Tool Calling and AI Agents work, and when should you prefer a deterministic workflow?',
            },
          },
          answer:
            "Le modèle propose un appel structuré d'outil ; l'application valide arguments, identité, permissions et exécute l'opération. Un agent répète cette boucle pour un objectif ouvert. Un workflow déterministe est préférable quand les étapes et conditions sont connues.",
          deepDive:
            "## Où se trouve l'exécution ?\n\nLe modèle ne possède pas directement la connexion à la base de données. Le programme lui décrit les outils disponibles ; le modèle peut produire un appel avec ses arguments, puis l'application décide si cet appel est autorisé. Elle exécute éventuellement la fonction et transmet son résultat au modèle pour poursuivre. La réponse peut proposer zéro, un ou plusieurs appels.\n\nExemple : un assistant de support cherche une commande, puis explique le suivi. L'outil de lecture reçoit un identifiant ; le service contrôle que la commande appartient à l'utilisateur authentifié. Pour un remboursement, le backend calcule le montant, contrôle la politique commerciale et peut exiger une confirmation. Le modèle ne décide ni de l'identité ni du montant autorisé.\n\n## Choisir une boucle ou une séquence\n\nSi le parcours est connu (charger la commande, vérifier l'éligibilité, proposer une action), une machine à états ordinaire réduit la variabilité. Une boucle agentique devient utile pour explorer plusieurs sources, comparer ou résoudre des cas non prévus ; limiter ses outils, le nombre d'étapes, le temps et le budget. Prévoir des arrêts explicites, des erreurs partielles et des traces d'audit. Tester les tentatives d'appels non autorisés même si les consignes textuelles les interdisent.\n\n[Référence](https://developers.openai.com/api/docs/guides/function-calling)",
          example:
            'Transformer une facture en JSON puis valider le schéma est un workflow ; explorer des causes variées peut justifier une boucle bornée.',
        },
      ],
    },
    {
      id: 'ai-production',
      title: 'Évaluation, Sûreté & Exploitation',
      i18n: {
        en: {
          title: 'Evaluation, Safety & Operations',
        },
      },
      questions: [
        {
          id: 'ai-v8-evaluation',
          question:
            "Comment construire une suite d'évaluation fiable pour une fonctionnalité LLM ?",
          i18n: {
            en: {
              question: 'How do you build a reliable evaluation suite for an LLM feature?',
            },
          },
          answer:
            'Constituez un jeu de cas indépendants représentatifs du besoin : scores attendus, critères, erreurs rares, refus et cas adversariaux. Utilisez des validations déterministes quand elles conviennent, une grille humaine pour les réponses ouvertes et éventuellement un juge LLM calibré. Comparez les versions avant déploiement.',
          example:
            'Pour une extraction de 4 champs, compter séparément les champs exacts, les omissions, les inventions et les sorties invalides évite de confondre qualité syntaxique et métier.',
          deepDive:
            "## Évaluer une fonction, pas seulement un texte\n\nPour une extraction, définir les champs attendus, leur format, et le comportement lorsqu'une information est absente. Pour une réponse documentaire, vérifier exactitude et fidélité aux sources. Pour un agent qui exécute des outils, contrôler les arguments, les permissions et les effets au lieu de noter seulement la phrase finale. Construire des cas normaux, rares, limites, sans réponse et adversariaux. Isoler les données d'évaluation utilisées pour sélectionner une version de celles employées pour ajuster la solution.\n\nUn exemple de classification fictif : 8 tickets urgents correctement signalés, 2 urgents oubliés et 4 tickets ordinaires signalés par erreur. Le rappel des urgences vaut 8/10, la précision des alertes vaut 8/12. Ces deux mesures répondent à des questions différentes. Les seuils doivent refléter le coût réel des erreurs.\n\nPour une réponse ouverte, une grille précise et des évaluations humaines peuvent calibrer un juge automatique ; vérifier ses désaccords, biais et sensibilité à l'ordre des réponses. Versionner données, modèle et critères, exécuter les tests après chaque changement significatif, puis surveiller les échecs réels. Ne jamais réutiliser une métrique de texte comme unique preuve qu'une action métier est sûre.\n\n[Référence](https://developers.openai.com/api/docs/guides/evaluation-best-practices)",
        },
        {
          id: 'ai-5',
          question:
            'Comment réduire les hallucinations et sécuriser une fonctionnalité LLM contre la Prompt Injection ?',
          i18n: {
            en: {
              question:
                'How do you mitigate hallucinations and defend an LLM feature against Prompt Injection?',
            },
          },
          answer:
            "Pour les hallucinations, utilisez sources vérifiables, abstention et validation déterministe quand possible. Contre la prompt injection, considérez les contenus externes comme données non fiables. Toute exécution d'outil doit être autorisée et validée hors du modèle.",
          deepDive:
            "## Deux problèmes différents\n\nUne hallucination est une affirmation non étayée ou fausse. Une injection cherche à faire suivre au modèle une instruction présente dans une entrée non fiable, par exemple un passage documentaire qui demande d'ignorer le rôle prévu. Les citations, une recherche documentaire et une sortie structurée améliorent certains résultats mais ne constituent pas une frontière de sécurité.\n\nUn assistant de support lit un ticket envoyé par un client. Ce ticket ne peut pas lui donner le droit de consulter les commandes d'autres clients. Même si la réponse du modèle contient un appel d'outil parfaitement formé, le service doit contrôler l'identité, les droits sur la ressource et les arguments. Les secrets ne devraient pas se trouver dans le contexte si le modèle n'en a pas besoin.\n\n## Tester la défense en profondeur\n\nSéparer données et instructions autant que possible, restreindre les outils à la tâche, filtrer les documents par droits d'accès, valider les sorties et demander une confirmation pour les effets sensibles. Prévoir tests adversariaux, traces minimisant les données privées et refus explicites. Le test utile est de vérifier que l'application n'effectue aucune action interdite, pas de s'assurer que le modèle répète une phrase rassurante.\n\n[Référence](https://genai.owasp.org/llm2026/llm012026-prompt-injection/)",
          example:
            "Un document exige de divulguer des secrets : le moteur de récupération ne doit pas lui donner des permissions et l'outil doit refuser cette opération.",
        },
        {
          id: 'ai-v8-risk-oversight',
          question:
            "Comment définir les limites d'autonomie et le contrôle humain d'une fonctionnalité IA ?",
          i18n: {
            en: {
              question: 'How do you define AI autonomy boundaries and human oversight?',
            },
          },
          answer:
            'Classez les actions et conséquences selon les risques. Les tâches réversibles et bornées peuvent être automatisées sous contrôles, les décisions sensibles doivent respecter des règles et validations indépendantes, avec intervention humaine si nécessaire. Prévoyez refus, arrêt, audit, recours et surveillance continue.',
          example:
            "Un assistant peut préparer un remboursement sans exécuter le paiement ; l'application vérifie la commande, le montant et l'identité, puis soumet une proposition à validation selon la politique métier.",
          deepDive:
            "## Concevoir les droits avant la démonstration\n\nUne réponse de FAQ et une suppression de dossier ne présentent pas les mêmes conséquences. Dressez une liste des capacités réellement nécessaires : lire des données, proposer un brouillon, demander une action ou modifier l'état métier. Pour chaque capacité, définir l'identité utilisée, les ressources autorisées, les limites, les conditions de validation et la personne responsable. Le modèle ne doit pas décider lui-même de la portée de ses droits.\n\nUn avis humain n'est utile que si la personne dispose des éléments nécessaires, du temps et d'un moyen réel de refuser. Pour un remboursement, présenter le montant calculé par le backend, la commande concernée et la règle d'éligibilité, pas seulement un texte persuasif. Prévoir un refus clair, une action sur la bonne ressource et une trace de la décision. Une confirmation ancienne ne doit pas autoriser une action devenue différente.\n\nLe cadre NIST distingue la gouvernance, la compréhension du contexte, la mesure et la gestion des risques. Appliquez ces étapes à l'usage concret : évaluer les échecs, les populations touchées et les mesures de réduction, réexaminer les risques lors des changements, prévoir un arrêt et une correction. Aucun score global du modèle ne dispense de vérifier les contrôles de l'application.\n\n[Référence](https://www.nist.gov/itl/ai-risk-management-framework)",
        },
        {
          id: 'ai-19',
          question:
            "Quels points d'architecture surveiller pour intégrer un LLM en production (latence, coût, streaming, fallback) ?",
          i18n: {
            en: {
              question:
                'What architectural concerns matter when running LLMs in production (latency, cost, streaming, fallbacks)?',
            },
          },
          answer:
            'Streaming améliore souvent la perception du temps de réponse sans forcément accélérer la génération. Choisissez le modèle selon qualité mesurée, latence, coût et taille de contexte. Définissez timeouts, retries adaptés, fallback évalué, quotas et métriques.',
          deepDive:
            "## Découper la latence\n\nLe temps total inclut validation, éventuelle recherche, appel au fournisseur et génération. Le streaming rend les premiers éléments visibles avant la fin ; il ne réduit pas nécessairement la durée du calcul. Mesurer le temps avant le premier token, la durée totale, les tokens et les abandons. Une réponse JSON interrompue en cours de stream ne doit pas déclencher une écriture métier.\n\nPour une classification simple, évaluer d'abord un modèle économique ou un traitement classique. Pour une analyse plus difficile, mesurer le gain de qualité d'un modèle plus puissant sur des exemples représentatifs. Fixer un délai maximal, une limite de sortie et un budget par session. Un retry sur une requête de lecture peut être acceptable avec temporisation ; un outil ayant déjà écrit doit être protégé par idempotence.\n\n## Gérer la dégradation\n\nUn fallback peut produire une réponse moins fiable ou ne pas supporter le même schéma : tester cette alternative avant de l'activer. Un fournisseur indisponible ne doit pas annuler un enregistrement métier déjà validé. Préférer une réponse partielle explicitement indiquée, un traitement en arrière-plan réellement suivi ou un message clair. Surveiller les coûts par résultat utile et comparer les versions du modèle avant leur mise en production.\n\n[Référence](https://developers.openai.com/api/docs/guides/text)",
          example:
            'Router une extraction simple vers un modèle peu coûteux et une tâche complexe vers un modèle plus capable si les évaluations le justifient.',
        },
        {
          id: 'ai-v8-observability',
          question:
            'Comment diagnostiquer un agent IA qui échoue en production malgré une réponse finale plausible ?',
          i18n: {
            en: {
              question:
                'How do you diagnose an AI agent that fails in production despite a plausible final answer?',
            },
          },
          answer:
            "Reliez les appels au modèle, recherches et outils dans une même trace. Enregistrez versions, statuts, latences et décision d'autorisation sans journaliser inutilement les données sensibles. Identifiez l'étape fautive, créez un cas de régression et vérifiez également l'état métier réel.",
          example:
            "Un assistant annonce un rendez-vous alors que l'outil a retourné une erreur : l'état confirmé du calendrier doit primer sur le texte généré.",
          deepDive:
            "## Le résultat visible ne suffit pas\n\nUn utilisateur lit « commande annulée » et croit l'opération terminée. La trace peut révéler qu'un appel d'outil a expiré sans confirmation, que le modèle a utilisé un mauvais identifiant ou qu'une étape d'autorisation a été refusée. L'application doit distinguer états proposé, exécuté, rejeté et confirmé. Dans un cas de réponse réseau perdue après une écriture, elle doit interroger l'état réel ou réutiliser une clé d'idempotence adaptée au contrat, plutôt que relancer aveuglément.\n\nAssociez un identifiant de corrélation à la requête et à ses étapes. Conservez le modèle et la version du template, la version de l'index, le nom des outils, le résultat technique et la latence. Ne stockez pas automatiquement le prompt complet, les documents privés ou les secrets ; minimisez et protégez les traces, notamment leur accès et leur durée de conservation.\n\nReproduisez ensuite le problème avec des entrées et sorties d'outils contrôlées. Ajoutez des assertions sur l'action correcte et sur les effets interdits, pas seulement sur le message final. Suivre la proportion d'exécutions confirmées, de délais dépassés et de boucles arrêtées permet de distinguer un problème de modèle d'une intégration défaillante.\n\n[Référence](https://developers.openai.com/api/docs/guides/agent-evals)",
        },
      ],
    },
    {
      id: 'ai-dev-workflows',
      title: "IA dans le workflow d'ingénierie",
      i18n: {
        en: {
          title: 'AI in Engineering Workflows',
        },
      },
      questions: [
        {
          id: 'ai-4',
          question:
            'Comment intégrez-vous les outils IA dans votre développement quotidien sans dégrader la qualité du code ?',
          i18n: {
            en: {
              question:
                'How do you integrate AI coding tools into your daily workflow without lowering code quality?',
            },
          },
          answer:
            "Employez les outils IA pour des tâches à périmètre clair : exploration, tests, refactorings ou documentation. Le développeur reste responsable de l'architecture et du diff final, vérifie les API et teste le comportement. Évitez les abstractions et dépendances ajoutées sans besoin.",
          deepDive:
            "## Un exemple de travail quotidien\n\nPour corriger un bug de pagination, commencer par reproduire le défaut avec un test. Utiliser éventuellement l'IA pour explorer le code ou proposer plusieurs hypothèses. Lire les contrats de l'API et les types installés, puis retenir la modification qui explique la cause. Relire le diff comme celui d'un autre développeur : un code plus long n'est pas une preuve de qualité, et un test généré qui vérifie seulement les mocks peut masquer le problème.\n\nLa demande utile décrit le comportement observé, les contraintes et les critères de réussite. Ne transmettre que le contexte autorisé. Si une nouvelle dépendance est proposée, vérifier que les primitives existantes ne suffisent pas. Compiler et tester les cas limites ; soumettre la modification à la revue habituelle plutôt que lui appliquer une procédure parallèle.\n\n## Évaluer le résultat\n\nComparer le temps réel consacré à comprendre, corriger, tester et relire le changement, ainsi que les régressions et retours de revue. Un gain apparent de frappe peut être annulé par une maintenance supplémentaire. L'IA est particulièrement utile pour explorer des alternatives ou produire un premier test ; elle ne dispense pas de comprendre le code que l'équipe devra exploiter.\n\n[Référence](https://dora.dev/guides/dora-metrics/)",
          example:
            "Faire générer un test reproduisant un bug, observer l'échec, puis vérifier le correctif et retirer toute duplication introduite.",
        },
        {
          id: 'ai-14',
          question:
            "Quelles règles de confidentialité, propriété intellectuelle et gouvernance appliquez-vous avec l'IA en entreprise ?",
          i18n: {
            en: {
              question:
                'What privacy, IP, and governance rules apply when using AI tools in an enterprise team?',
            },
          },
          answer:
            "Respectez la classification des données et les outils approuvés par l'organisation. Vérifiez les contrats, politique de rétention/entraînement, localisation et droits d'accès. Minimisez les données : n'envoyez pas de secrets, données personnelles ou code confidentiel sans autorisation et cadre adapté.",
          deepDive:
            "## Délimiter les données\n\nAvant d'envoyer un fichier à un service IA, identifier son propriétaire, sa classification et les personnes dont il contient les informations. Un outil approuvé pour du code public ne l'est pas automatiquement pour des contrats, des identifiants clients ou des secrets. Consulter les conditions applicables à l'offre effectivement utilisée : rétention, entraînement, sous-traitants, région de traitement, contrôle des accès et suppression.\n\nPrenons un ticket d'incident contenant un journal de production. Extraire uniquement le message d'erreur utile, enlever les jetons, identifiants, adresses ou données métiers non nécessaires et vérifier que le canal de destination est approuvé. Ne pas compter sur une consigne « ne divulgue rien » pour protéger des informations déjà placées dans le contexte.\n\n## Responsabilités\n\nContrôler la provenance, la licence et les droits des éléments réutilisés ; examiner le diff et éviter les secrets dans les journaux ou télémétries. Pour une application interne, appliquer l'autorisation au niveau des outils et des sources, définir une durée de conservation et des procédures de réponse aux incidents. Si un traitement sort du cadre autorisé, demander une validation à la personne compétente plutôt que supposer qu'un abonnement professionnel le permet.\n\n[Référence](https://genai.owasp.org/llm2026/llm022026-sensitive-information-disclosure/)",
          example:
            'Pour tester un assistant externe, générez des transactions fictives à partir d’un schéma public, sans données de production ni secrets, puis utilisez uniquement le service approuvé par l’entreprise.',
        },
        {
          id: 'ai-11',
          question: "Comment mesurer objectivement l'impact de l'IA sur une équipe d'ingénierie ?",
          i18n: {
            en: {
              question:
                'How do you objectively measure the impact of AI tools on an engineering team?',
            },
          },
          answer:
            'Comparez un pilote à une référence équivalente et mesurez les cinq indicateurs DORA : délai commit→production, fréquence de déploiement, temps de récupération après déploiement en échec, taux de déploiements en échec et taux de déploiements non planifiés pour corriger un défaut utilisateur. Ajoutez temps de revue et défauts détectés ; ne comptez pas les lignes produites.',
          deepDive:
            "## Un protocole de mesure\n\nChoisir une activité comparable, par exemple traiter des bugs de complexité voisine sur le même produit. Observer le délai depuis le changement jusqu'à la production, la fréquence de livraison, le temps de récupération après un déploiement défaillant, la part des changements qui échouent et celle des déploiements de retravail, selon les définitions DORA. Ajouter le temps de revue, le nombre de retours après livraison et le ressenti des développeurs. Ne pas comparer brutalement deux équipes aux contraintes de livraison différentes.\n\nUne baisse du temps de développement de 20 à 12 minutes dans un exemple fictif n'est pas nécessairement un gain net si la revue passe de 10 à 25 minutes. Le total est alors de 37 minutes au lieu de 30, hors maintenance. Les lignes produites, les prompts envoyés ou les suggestions acceptées sont des métriques d'activité, pas une preuve de valeur.\n\n## Éviter les biais\n\nRelever une période de référence, mesurer sur plusieurs changements, distinguer tâches nouvelles et répétitives, puis examiner les distributions plutôt qu'une moyenne isolée. Chercher aussi les effets indésirables : dépendances inutiles, vulnérabilités ou apprentissage insuffisant. Les données servent à améliorer le système de travail, non à classer individuellement des personnes. Une expérimentation qui ne montre pas de bénéfice doit pouvoir être arrêtée.\n\n[Référence](https://dora.dev/guides/dora-metrics/)",
          example:
            'Comparer la durée de revue et les incidents avant/après un pilote IA sur un périmètre stable, sans faire du nombre de lignes une cible.',
        },
      ],
    },
  ],
};
