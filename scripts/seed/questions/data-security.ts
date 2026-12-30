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
            'Quelle différence entre authentification, autorisation (RBAC/ABAC), session serveur et JWT ?',
          i18n: {
            en: {
              question:
                'What is the difference between authentication, authorization (RBAC/ABAC), a server session and JWT?',
            },
          },
          answer:
            'L’authentification établit l’identité ; l’autorisation contrôle ce qu’elle peut faire. RBAC attribue des permissions par rôle ; ABAC les détermine par attributs (sujet, ressource, contexte). Une session serveur peut être invalidée centralement ; un JWT signé autonome nécessite des mécanismes supplémentaires pour une révocation anticipée.',
          deepDive:
            "## L'autorisation se décide à chaque demande\n\nL'authentification établit un principal vérifié. RBAC associe des permissions à un rôle (lecteur, administrateur) ; ABAC tient compte d'attributs et du contexte (tenant, propriété, statut de ressource). Les deux modèles peuvent coexister. Un utilisateur avec rôle `CUSTOMER` ne doit pas obtenir toutes les factures : il faut vérifier si la facture appartient à son organisation. Appliquez le refus par défaut et l'autorisation sur chaque opération et ressource.\n\nUne session côté serveur avec identifiant opaque permet généralement de révoquer ou modifier ses droits au prochain accès à la session. Un jeton signé autonome doit être validé à chaque requête ; un changement de permission peut exiger une nouvelle validation d'état, une révocation ou une durée de vie courte. Le JWT est un format, pas une architecture de session ni une autorisation à lui seul.\n\n**Test :** A et B ont le même rôle ; A peut accéder à sa facture et pas à celle de B. Testez aussi liste, suppression et utilisateur désactivé. L'interface peut cacher des contrôles, mais ne constitue pas un contrôle d'accès serveur.\n\n[Référence](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)",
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
            "## Prévenir une vérification hors ligne économique\n\nUn hash rapide non salé permet de comparer efficacement des millions de candidats, voire de réutiliser des tables de calcul. Une fonction dérivation de clé adaptée aux mots de passe, telle qu'Argon2id, utilise un sel unique et des paramètres de coût en mémoire/temps définis par une bibliothèque éprouvée. Le sel n'est pas secret et se stocke avec le résultat et les paramètres ; un pepper facultatif est gardé séparément, dans un environnement de secrets, avec stratégie de rotation.\n\nChoisissez les paramètres à partir des recommandations OWASP actuelles puis mesurez la latence et la mémoire sous charge réaliste. Un coût trop important sans limite d'accès peut provoquer une saturation. Prévenez les essais en ligne par une limitation adaptée, détection et mécanismes d'authentification complémentaires. N'imposez pas une troncature silencieuse ; vérifiez les limites de bcrypt si vous migrez.\n\nLors d'une connexion réussie avec un ancien hash, une stratégie de rehash progressif peut appliquer les nouveaux paramètres après vérification. Pour des hashes compromis, révoquez les sessions selon le risque et organisez une réinitialisation. Ne stockez ni mot de passe ni équivalent réversible dans les logs.\n\n[Référence](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)",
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
            "## Ce que TLS protège et ce qu'il ne protège pas\n\nLe client et le serveur négocient la version et des paramètres cryptographiques. En TLS 1.3, un handshake classique avec échange éphémère dérive des secrets de trafic et authentifie le serveur par certificat et preuve cryptographique ; le client valide la chaîne jusqu'à une autorité de confiance et le nom attendu. Chiffrement authentifié protège confidentialité et intégrité des enregistrements. Une clé de certificat compromise ultérieurement ne suffit normalement pas à déchiffrer les sessions qui ont utilisé un échange éphémère adéquat.\n\nTLS protège le transport jusqu'à son point de terminaison. Un reverse proxy peut terminer TLS et transmettre ensuite vers le backend : sécurisez aussi ce trajet selon le modèle de menace. Il ne rend pas une injection SQL inoffensive ni une autorisation correcte. La reprise et les données 0-RTT possèdent des propriétés différentes ; les requêtes à effets de bord doivent tenir compte du risque de rejeu.\n\nNe désactivez pas la vérification TLS pour résoudre une erreur de certificat. Vérifiez le nom, les dates, la chaîne et le point de terminaison. HSTS réduit les connexions HTTP futures après apprentissage de la politique ; la première visite a une problématique distincte sauf mécanisme preload.\n\n[Référence](https://www.rfc-editor.org/rfc/rfc8446.html)",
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
            'JWT représente des claims : un JWT signé JWS compact a trois segments, un JWE compact chiffré en a cinq. Un JWS encodé est lisible. Vérifiez algorithme autorisé, signature, iss, aud et validité temporelle. L’access token autorise l’accès à l’API ; le refresh token sert au serveur d’autorisation à obtenir un nouvel access token et n’est pas forcément un JWT.',
          deepDive:
            "## Un jeton signé reste lisible et doit être validé\n\nUn JWT compact signé (JWS) contient des claims encodés et une signature ; le contenu encodé n'est pas chiffré. Un JWE chiffré fournit une confidentialité selon son contrat. Le serveur fixe une liste d'algorithmes compatibles avec ses clés et son type de jeton, valide la signature, issuer, audience, expiration et autres conditions prévues. Ne choisissez pas arbitrairement l'algorithme ou l'URL de clés à partir d'une donnée non fiable du token. Un rôle présent dans le token doit être issu d'une source autorisée.\n\nUn access token est destiné à une ressource et comporte une durée/périmètre adaptés ; un refresh token sert au renouvellement selon le protocole et ne doit pas être accepté comme access token par une API. Rotation, révocation, détection de réutilisation et protection du stockage dépendent du client et du fournisseur. Une durée courte réduit l'exposition mais ne rend pas révocable instantanément tout jeton autonome.\n\nTestez jeton expiré, signature invalide, audience erronée, type inattendu et rotation de clés. Un jeton valide ne confirme pas que son porteur a le droit d'accéder à une ressource donnée : cette vérification reste indépendante.\n\n[Référence](https://www.rfc-editor.org/rfc/rfc8725.html)",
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
            'OAuth 2.0 délègue un accès à une ressource ; OpenID Connect ajoute une couche d’authentification avec ID token. Authorization Code + PKCE S256 lie le code au client grâce au verifier aléatoire : un code intercepté ne suffit pas. Validez l’URI de redirection et la liaison à la tentative (state et nonce selon le protocole).',
          deepDive:
            "## Le flux Authorization Code + PKCE, étape par étape\n\nLe client prépare un verifier aléatoire et un challenge dérivé avec S256, démarre la tentative d'autorisation (redirect URI enregistrée, paramètres de liaison à la session), puis l'utilisateur s'authentifie auprès du serveur d'autorisation. Le client reçoit un code à usage limité et l'échange en présentant le verifier. Le serveur compare le challenge : un code intercepté seul ne suffit pas à l'échange. PKCE n'est pas un secret client ni une protection universelle contre tous les risques de navigateur.\n\nOAuth délègue un accès via access token, OIDC ajoute des mécanismes d'identité avec ID token. Le client vérifie les exigences de liaison du flux (state/nonce selon protocole), issuer et claims pertinents ; l'API valide l'access token et son audience. Un ID token est destiné au client, pas un bearer token API par défaut. Un client public ne peut pas protéger un secret confidentiel embarqué.\n\nPour une SPA, un BFF peut limiter l'exposition des tokens en les gardant côté serveur, mais introduit une session/cookies et le besoin de protection CSRF. Choisissez selon modèle de menace. Testez une redirection non autorisée, une tentative expirée et une réponse qui ne correspond pas à la session initiatrice.\n\n[Référence](https://www.rfc-editor.org/rfc/rfc9700.html)",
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
            'OWASP Top 10:2025 classe Broken Access Control en premier et inclut SSRF dans cette catégorie. Priorisez selon le contexte : autorisation serveur par objet pour Broken Access Control, données séparées de la syntaxe et encodage contextuel pour Injection, restrictions réseau et destinations autorisées pour SSRF. Le classement ne remplace pas l’analyse de risque.',
          deepDive:
            "## OWASP est un point de départ pour les risques réels\n\nLe Top 10:2025 met notamment en avant contrôle d'accès cassé, mauvaises configurations, supply chain logicielle et injection. SSRF est traité dans Broken Access Control dans cette édition ; le classement change entre éditions et ne remplace pas une analyse de menace. Une application de gestion de factures peut avoir des risques plus concrets que mémoriser dix intitulés.\n\nCommencez par les actifs (factures, identités, secrets), les frontières (navigateur/API, réseau interne, DB) et les acteurs autorisés. Vérifiez autorisation sur les objets, validation des entrées, requêtes paramétrées, configuration minimum, sorties réseau et secrets. Une API qui bloque `/admin` mais autorise la lecture d'une facture étrangère est toujours vulnérable.\n\nTransformez les risques prioritaires en tests et contrôles observables : comptes de test distincts, schémas de validation, scans de dépendances, revue des permissions, détection d'anomalies. Pour toute vulnérabilité suspectée, utilisez un environnement autorisé et données de test. L'impact et la probabilité guident l'ordre de traitement, pas uniquement le rang OWASP.\n\n[Référence](https://top10.owasp.org/2025/A01_2025-Broken_Access_Control/index.html)",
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
            "## Matrice d'autorisation reproductible\n\nPour deux utilisateurs A et B dans des organisations distinctes, créez un objet pour chacun. Testez accès anonyme, propriétaire, autre utilisateur même rôle et rôle administratif dans le périmètre prévu. A doit pouvoir lire son objet, mais demander celui de B doit être refusé ou masqué par 404 selon la politique. Vérifiez le JSON renvoyé et qu'aucune donnée de B n'apparaît dans une liste, un export ni une recherche.\n\nL'API associe la demande au principal authentifié et filtre en base sur propriété/périmètre vérifié. Un `ownerId` du corps ne peut pas décider de la permission. Pour modifier ou supprimer, revalidez également l'autorisation au moment de la mutation lorsque l'état peut changer entre une lecture et l'écriture. Testez suppression et changement concurrent de rôle.\n\nUn test MVC utilisant un faux utilisateur vérifie certains chemins ; un test intégration avec vraie couche de données prouve davantage la séparation des lignes. Ne testez jamais des comptes réels tiers sans autorisation. Les tests négatifs font partie du contrat de chaque nouvelle opération.\n\n[Référence](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)",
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
            "## Valeurs et structure SQL\n\nUn paramètre lié garde une valeur distincte de la syntaxe de la requête préparée. `SELECT id FROM users WHERE email = ?` avec un setter JDBC peut rechercher une chaîne contenant des apostrophes sans modifier la structure du SQL. Échappement manuel ou construction par concaténation est fragile et dépend du contexte. Un ORM n'est pas une garantie si le code construit du JPQL/SQL dynamique par concaténation.\n\nLes paramètres sont destinés aux valeurs, pas aux noms de tables/colonnes, expressions ou mots-clés arbitraires. Pour un `ORDER BY` choisi par le client, mappez les choix métiers autorisés (`name`, `createdAt`) vers des expressions fixes, et sélectionnez ASC/DESC à partir d'un choix validé. N'acceptez pas un fragment libre. Utilisez aussi un compte de base avec les privilèges nécessaires seulement.\n\nTestez des valeurs contenant des caractères SQL spéciaux dans un environnement isolé et vérifiez que seule la recherche attendue s'exécute. Testez un tri invalide refusé et une requête qui dépend de la propriété de la ressource. La sécurité vient de la séparation structure/données et de limites claires, pas d'un filtre générique de caractères.\n\n[Référence](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)",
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
            "## Deux attaques, deux frontières différentes\n\nXSS permet au code non fiable de s'exécuter dans le contexte de l'origine victime. Le contrôle principal consiste à ne pas insérer des données comme code : utilisez les bindings sûrs et un encodage adapté au contexte (texte, attribut, URL, script). Si vous acceptez du HTML riche, sanitisez selon une bibliothèque maintenue ; une politique CSP restrictive est une défense supplémentaire, pas un substitut à ces contrôles.\n\nCSRF exploite un navigateur qui envoie automatiquement les credentials de la victime à une autre demande déclenchée depuis un contexte extérieur. Pour une authentification par cookie, utilisez des protections appropriées (jeton anti-CSRF, SameSite et/ou vérification d'origine selon le contrat). Une API qui exige uniquement un header bearer non envoyé automatiquement a un autre profil de risque ; l'ajout d'un cookie change ce modèle. HttpOnly protège la lecture d'un cookie par script, mais une XSS peut encore effectuer des opérations autorisées via le navigateur.\n\nTestez l'affichage de texte spécial sans interpréter de HTML ; testez le rejet d'une mutation cookie-auth sans protection CSRF attendue. Les deux risques sont distincts et une CORS stricte ne garantit pas à elle seule leur prévention.\n\n[Référence](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)",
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
            "CORS est un protocole HTTP appliqué par le navigateur qui contrôle le partage de réponses entre origines. Une requête non simple peut nécessiter un OPTIONS préalable (preflight). Une requête simple peut déjà atteindre le serveur avant que le navigateur ne refuse la lecture. Avec credentials: 'include', l’origine autorisée doit être explicite, pas *.",
          deepDive:
            "## CORS contrôle l'accès du JavaScript à une réponse\n\nUne origine comporte schéma, hôte et port. Une requête cross-origin peut être envoyée directement si elle respecte certaines conditions de méthode/headers/content-type ; le serveur peut alors recevoir la mutation même si le navigateur interdit au script de lire la réponse. Pour les autres demandes, le navigateur envoie une preflight OPTIONS indiquant origine, méthode et headers souhaités. Le serveur répond avec les autorisations appropriées ; une politique invalide empêche la demande suivante.\n\nQuand les credentials sont inclus selon le contrat, `Access-Control-Allow-Origin: *` n'est pas accepté pour lire la réponse avec credentials. Déclarez une origine autorisée exacte, autorisez seulement les méthodes et headers nécessaires et ajustez `Vary: Origin` pour les réponses pouvant être mises en cache avec des origines différentes. CORS n'est pas un firewall ni une validation d'identité : un client hors navigateur peut directement faire une demande HTTP.\n\nTestez origine autorisée/interdite, preflight et demande simple, réponse d'erreur et cookies selon les choix. Pour une API cookie-auth, protégez aussi les mutations contre CSRF ; ne modifiez pas les règles d'autorisation à partir d'un problème CORS.\n\n[Référence](https://fetch.spec.whatwg.org/)",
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
            "## Limiter le rayon d'une compromission\n\nUne clé d'API qui apparaît dans Git reste récupérable même après suppression du dernier commit. Révoquez ou renouvelez-la d'abord, vérifiez l'usage, puis nettoyez les références autorisées selon la procédure de l'équipe. Préférez un gestionnaire de secrets, des identités courtes et scindées par environnement/service ; n'imprimez pas les valeurs dans logs CI ou fichiers de build. Un log et un artefact peuvent conserver des copies d'une valeur supprimée.\n\nUn lockfile améliore la reproductibilité, mais ne garantit pas qu'une version figée est sûre. Examinez provenance et modifications des dépendances, scannez les vulnérabilités, vérifiez les signatures/attestations lorsque disponibles, maintenez une nomenclature et un processus de correctifs testé. Un paquet indirect ou un script de build peut disposer des mêmes privilèges que le pipeline.\n\n**Cas :** un pipeline de preview ne devrait pas posséder les credentials de production. Testez les permissions minimales et empêchez les branches non fiables d'obtenir des secrets. Après une fuite, mesurez l'exposition et évitez d'affirmer que nettoyer Git annule les accès déjà effectués.\n\n[Référence](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)",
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
            'Si les destinations sont connues, limitez schéma, domaine et port à une liste d’autorisation. Contrôlez aussi IPv4/IPv6 résolues et connexion réelle, et bloquez ou revérifiez chaque redirection. Isolez le service de récupération avec des sorties réseau restreintes et des limites de taille, type et durée.',
          example:
            'Une redirection d’un CDN autorisé vers une adresse privée doit être bloquée. Exécutez le test dans un environnement isolé.',
          deepDive:
            "## Autoriser une destination, pas une chaîne arbitraire\n\nUn endpoint de prévisualisation d'URL effectue une requête depuis le backend, qui peut avoir accès à des systèmes inaccessibles au navigateur. La SSRF naît lorsqu'une adresse non fiable peut orienter ce client vers une destination interdite. Identifiez d'abord le besoin : si seules des sources connues sont nécessaires, préférez une allowlist explicite ou des identifiants de fournisseurs plutôt qu'un champ URL libre.\n\nUtilisez un client et parser robustes, limitez schémas et ports à ceux nécessaires, et contrôlez les destinations effectives y compris résolution, redirections et réévaluation selon le modèle de réseau. Une liste d'hôtes interdits fondée sur une simple chaîne ne couvre pas toutes les représentations ou changements de résolution. Une politique de sorties réseau limitant l'accès aux systèmes internes complète le contrôle applicatif. Bornez taille, délai et type de réponse ; n'exposez pas le contenu interne retourné.\n\nVérifiez sur un réseau de test contrôlé qu'un fournisseur autorisé fonctionne, qu'une destination non autorisée/une redirection inattendue est refusée et qu'une réponse excessive est traitée. Ne réalisez pas ces vérifications contre des services réels sans autorisation.\n\n[Référence](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html)",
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
            "## Réduire les risques dès la conception\n\nPour une fonctionnalité d'invitations privées, dessinez le flux : navigateur → API → stockage → notification externe. Identifiez actifs (identité, invitation, droits, destinataire), frontières de confiance, acteurs et invariants. Exemples de questions : une invitation peut-elle être acceptée par un autre utilisateur ? Une invitation expirée peut-elle être réutilisée ? La notification divulgue-t-elle le contenu à un compte bloqué ?\n\nUne méthode comme STRIDE aide à structurer les questions : usurpation, altération, répudiation, divulgation, déni de service, élévation de privilège. Traduisez chaque scénario concret en contrôle, propriétaire, niveau de risque et preuve de vérification. Une table interminable de catégories génériques n'apporte pas de sécurité en soi.\n\nPour l'expiration et l'usage unique, placez l'invariant dans le backend et une opération atomique, pas dans un timer frontend. Écrivez un test négatif par scénario prioritaire et examinez les logs sans données sensibles. Révisez le modèle quand une nouvelle intégration, une permission ou un changement d'architecture modifie les frontières.\n\n[Référence](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html)",
        },
      ],
    },
  ],
};
