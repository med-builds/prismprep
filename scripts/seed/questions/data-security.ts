import type { InterviewCategory } from '@core/models/interview.models';

export const securityCategory: InterviewCategory = {
  id: 'security',
  title: 'Sécurité Applicative',
  color: 'background: var(--mat-sys-error); color: var(--mat-sys-on-error)',
  description: 'Autorisation, OWASP, mots de passe, TLS, OAuth2 et sécurité web',
  i18n: {
    en: {
      title: 'Application Security',
      description: 'Authorization, OWASP, passwords, TLS, OAuth2 and web security',
    },
  },
  sections: [
    {
      id: 'sec-auth-crypto',
      title: 'Authentification, Tokens & Cryptographie',
      i18n: {
        en: {
          title: 'Authentication, Tokens & Cryptography',
        },
      },
      questions: [
        {
          id: 'sec-1',
          question:
            'Quelle différence entre Authentification, Autorisation (RBAC/ABAC) et Sessions vs JWT ?',
          i18n: {
            en: {
              question:
                'What is the difference between Authentication, Authorization (RBAC/ABAC), and Sessions vs JWT?',
            },
          },
          answer:
            "Authentification établit l'identité ; autorisation détermine quelles opérations et ressources elle peut utiliser. RBAC découle des rôles, ABAC de propriétés et du contexte. Une session côté serveur permet généralement une révocation centrale ; un JWT signé autonome nécessite des mécanismes supplémentaires pour une révocation anticipée.",
          deepDive:
            "Un token court limite la durée d'exposition, pas la révocation immédiate. Un contrôle backend doit filtrer par propriétaire/organisation ou règle plus précise.",
          example:
            "Un utilisateur valide peut lire ses factures, mais pas celles d'un autre client, même avec le même rôle.",
        },
        {
          id: 'sec-v3-password',
          question: 'Comment stocker et vérifier les mots de passe de manière sûre ?',
          i18n: {
            en: {
              question: 'How do you securely store and verify passwords?',
            },
          },
          answer:
            "Stockez un hash adaptatif avec sel unique par mot de passe, par exemple Argon2id via une bibliothèque éprouvée. Paramétrez le coût selon recommandations et capacités, limitez les tentatives et migrez progressivement les coûts anciens. N'utilisez ni texte clair, ni chiffrement réversible, ni SHA-256 seul.",
          example:
            'À la connexion, la bibliothèque extrait sel et paramètres du hash stocké puis compare la valeur calculée.',
          deepDive:
            "Bcrypt a une limite d'entrée à considérer ; ne tronquez pas silencieusement les mots de passe. Un pepper éventuel est séparé du stockage, avec stratégie de rotation.",
        },
        {
          id: 'sec-10',
          question: 'Comment HTTPS et TLS 1.3 protègent-ils les échanges ?',
          i18n: {
            en: {
              question: 'How do HTTPS and TLS 1.3 protect communications?',
            },
          },
          answer:
            'TLS protège les échanges en transit et authentifie le serveur via la chaîne de certificats et le nom attendu. Dans un handshake TLS 1.3 classique avec échange éphémère, les parties dérivent des clés symétriques et obtiennent la forward secrecy. Les modes PSK/reprise ont des propriétés spécifiques.',
          deepDive:
            'HSTS limite les connexions HTTP futures après apprentissage de la politique ; la première visite peut nécessiter un preload. Le 0-RTT introduit un risque de replay pour certaines requêtes.',
          example:
            'Une application doit rejeter un certificat non approuvé ou délivré à un autre nom, même si le serveur répond.',
        },
        {
          id: 'sec-6',
          question:
            'Comment fonctionne un JWT en détail et quelles sont les règles de sécurité autour des Access et Refresh Tokens ?',
          i18n: {
            en: {
              question:
                'How does a JWT work internally and what are the security rules for Access and Refresh Tokens?',
            },
          },
          answer:
            'JWT est un format de claims pouvant être signé (JWS, compact à trois segments) ou chiffré (JWE, cinq segments). Un JWS encodé est lisible. Vérifiez algorithme autorisé, signature, issuer, audience et durée. Séparez access token et refresh token, protégez les secrets et adoptez rotation/révocation selon le client.',
          deepDive:
            "Ne supposez pas que tous les jetons OAuth sont des JWT. Découvrez les clés via les métadonnées de l'émetteur et gérez leur rotation ; une durée courte est une politique de risque contextuelle.",
          example:
            "Un access token destiné à l'API A ne doit pas être accepté par l'API B malgré une signature valide.",
        },
        {
          id: 'sec-7',
          question:
            'Comment fonctionne OAuth 2.0 + OpenID Connect avec Authorization Code + PKCE ?',
          i18n: {
            en: {
              question: 'How do OAuth 2.0 and OpenID Connect work with Authorization Code + PKCE?',
            },
          },
          answer:
            "OAuth délègue un accès à une ressource via access token ; OIDC ajoute l'authentification avec ID token. Authorization Code + PKCE S256 est recommandé pour clients publics et protège contre l'usage d'un code intercepté. Le verifier doit être aléatoire et lié à la tentative ; vérifiez état de séance, redirect URI et nonce selon le flux.",
          deepDive:
            "Vérifiez les claims de l'ID token et émetteur ; un BFF peut conserver les tokens côté serveur. Un client mobile public ne doit pas embarquer un secret confidentiel.",
          example:
            "Une SPA reçoit un code, l'échange avec son verifier et présente l'access token à l'API, pas l'ID token.",
        },
      ],
    },
    {
      id: 'sec-web',
      title: 'Vulnérabilités Web & OWASP',
      i18n: {
        en: {
          title: 'Web Vulnerabilities & OWASP',
        },
      },
      questions: [
        {
          id: 'sec-2',
          question:
            'Quelles sont les vulnérabilités OWASP Top 10 les plus critiques en pratique (Broken Access Control, Injection, SSRF) ?',
          i18n: {
            en: {
              question:
                'Which OWASP Top 10 vulnerabilities matter most in real applications (Broken Access Control, Injection, SSRF)?',
            },
          },
          answer:
            "OWASP Top 10:2025 classe Broken Access Control en premier et inclut SSRF dans cette catégorie ; Security Misconfiguration et Software Supply Chain Failures figurent également parmi les priorités. L'injection reste importante. L'objectif est de comprendre les risques et les contrôles, non de réciter uniquement le classement.",
          deepDive:
            'Validez identité et permission côté serveur, limitez les accès réseau sortants vers les destinations autorisées, et vérifiez les hypothèses par des tests négatifs.',
          example:
            "Changer un ID dans un endpoint de facture ne doit pas permettre de lire une ressource d'autrui.",
        },
        {
          id: 'sec-v3-access-test',
          question: "Comment tester une faille d'autorisation par identifiant de ressource ?",
          i18n: {
            en: {
              question: 'How do you test object-level authorization failures?',
            },
          },
          answer:
            "Créez deux comptes distincts et des ressources appartenant à chacun. Testez accès propriétaire, autre utilisateur, non authentifié et rôle privilégié selon le contrat. Filtrez l'accès côté serveur à partir de l'identité vérifiée, jamais d'un ownerId choisi par le client.",
          example:
            "A peut lire sa facture ; demander l'ID de B doit être refusé ou masqué par 404 selon la politique.",
          deepDive:
            'Testez lecture, modification, suppression et listes paginées. Les contrôles côté frontend ne suffisent pas. Utilisez des comptes et données de test.',
        },
        {
          id: 'sec-3',
          question:
            'Comment fonctionne une injection SQL et quelles protections apportent les requêtes paramétrées ?',
          i18n: {
            en: {
              question:
                'How does SQL injection work and what protection do parameterized queries provide?',
            },
          },
          answer:
            'Une injection SQL survient quand des données non fiables deviennent une partie de la syntaxe SQL. Une requête paramétrée sépare les valeurs de la structure. Elle protège les paramètres, pas les identifiants dynamiques de table/colonne ni les morceaux SQL concaténés.',
          code: 'try (PreparedStatement stmt =\n         conn.prepareStatement("SELECT id FROM users WHERE email = ?")) {\n    stmt.setString(1, email);\n    try (ResultSet rs = stmt.executeQuery()) {\n        while (rs.next()) {\n            System.out.println(rs.getLong("id"));\n        }\n    }\n}',
          language: 'java',
          deepDive:
            "Choisissez une liste d'identifiants autorisés pour ORDER BY. Un ORM ne protège pas des chaînes JPQL/SQL concaténées. Utilisez aussi un compte DB avec privilèges minimaux.",
          example:
            'Chercher un email avec un paramètre lié, quelle que soit sa chaîne de caractères, ne modifie pas la structure de la requête.',
        },
        {
          id: 'sec-8',
          question: "Comment fonctionnent les attaques XSS et CSRF, et comment s'en défendre ?",
          i18n: {
            en: {
              question: 'How do XSS and CSRF attacks work, and how do you defend against both?',
            },
          },
          answer:
            "XSS exécute du code non fiable dans l'origine victime. Prévenez-le avec encodage contextuel, sanitisation adaptée et CSP en défense complémentaire. CSRF abuse d'une authentification envoyée automatiquement par le navigateur ; tokens CSRF, SameSite et vérification d'origine réduisent le risque.",
          deepDive:
            "Utilisez les bindings sûrs du framework, évitez les contournements de sanitisation. Une API cookie-auth doit reconsidérer CSRF ; SameSite seul n'est pas une garantie universelle.",
          example:
            "HttpOnly empêche de lire un cookie via JavaScript, mais un script XSS peut toujours effectuer des actions au nom de l'utilisateur.",
        },
        {
          id: 'sec-4',
          question:
            'Comment fonctionne réellement CORS dans le navigateur et quelles erreurs de configuration éviter ?',
          i18n: {
            en: {
              question:
                'How does CORS actually work in browsers and which misconfigurations must be avoided?',
            },
          },
          answer:
            'CORS est appliqué par le navigateur et contrôle la lecture inter-origine. Certaines requêtes déclenchent un preflight OPTIONS, selon méthode, headers et content-type. Une requête simple peut atteindre le serveur même lorsque la lecture de sa réponse est bloquée.',
          deepDive:
            "Avec credentials, le wildcard d'origine n'est pas accepté. CORS ne remplace ni authentification, ni autorisation, ni CSRF. Testez requêtes preflight et non-preflight.",
          example:
            "Autoriser l'origine frontend exacte, avec Authorization parmi les headers permis, plutôt que refléter n'importe quel Origin.",
        },
        {
          id: 'sec-v3-supply',
          question: 'Comment gérer les secrets et la sécurité de la chaîne de dépendances ?',
          i18n: {
            en: {
              question: 'How do you manage secrets and dependency supply-chain security?',
            },
          },
          answer:
            "Limitez les credentials aux services concernés, stockez-les dans un gestionnaire adapté et privilégiez les identités éphémères. Verrouillez les versions, vérifiez la provenance, auditez les dépendances et appliquez des correctifs évalués. En cas de fuite, révoquez/renouvelez avant de nettoyer l'historique.",
          example:
            'Une clé apparaît dans Git : la supprimer du dernier commit ne la rend pas sûre ; elle doit être révoquée.',
          deepDive:
            'Un scan peut signaler faux positifs ou manquer des vulnérabilités. Combinez revue, SBOM, vérification de signatures si disponible et politiques de déploiement.',
        },
        {
          id: 'sec-v4-ssrf',
          question:
            'Une API récupère une image depuis une URL fournie : comment empêcher l’accès au réseau interne ?',
          i18n: {
            en: {
              question:
                'An API fetches an image from a supplied URL: how do you prevent internal-network access?',
            },
          },
          answer:
            'Si les destinations sont connues, autorisez une liste fermée de domaines et ports HTTPS. Sinon, séparez la récupération dans un service à sorties réseau restreintes ; contrôlez les IP IPv4/IPv6 résolues, vérifiez chaque redirection et imposez durée, taille et type de contenu.',
          example:
            'Une redirection d’un CDN autorisé vers une adresse privée doit être bloquée. Exécutez le test dans un environnement isolé.',
          deepDive:
            'La validation de la chaîne seule ne suffit pas face aux résolutions DNS ou redirections. Appliquez les restrictions aussi au moment de la connexion ; évitez les secrets de service dans ce composant.',
        },
        {
          id: 'sec-v4-threat-model',
          question:
            'Vous ajoutez l’export des factures : comment réaliser un modèle de menaces puis tester l’autorisation ?',
          i18n: {
            en: {
              question:
                'You are adding invoice export: how do you threat-model it and test authorization?',
            },
          },
          answer:
            'Cartographiez navigateur, API, stockage des exports et frontières de confiance. Identifiez les utilisateurs, données et actions sensibles. Associez chaque menace à un contrôle vérifiable : accès au propriétaire, expiration des liens, journalisation et quotas adaptés.',
          example:
            'Deux comptes distincts demandent le même identifiant d’export : seul le propriétaire ou un rôle explicitement autorisé reçoit le document. Testez aussi un lien expiré.',
          deepDive:
            'Évitez de rendre un bucket public pour simplifier le téléchargement. Un identifiant imprévisible ne remplace pas un contrôle d’accès ; testez les variantes lecture, liste, téléchargement et suppression.',
        },
      ],
    },
  ],
};
