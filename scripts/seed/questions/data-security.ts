import type { InterviewCategory } from '@core/models/interview.models';

export const securityCategory: InterviewCategory = {
  "id": "security",
  "title": "Sécurité",
  "color": "background: var(--color-error); color: white",
  "description": "Auth, JWT, CORS, OWASP",
  "sections": [
    {
      "id": "sec-base",
      "title": "Sécurité Web",
      "questions": [
        {
          "id": "sec-1",
          "question": "Quelle différence entre authentification et autorisation ?",
          "answer": "L’authentification établit qui est le client ou l’utilisateur. L’autorisation décide si cette identité peut effectuer une action sur une ressource précise. Un jeton ou une session authentifiée ne donne pas automatiquement accès à toutes les données. Je refuse par défaut les opérations non permises et vérifie l’autorisation côté serveur à chaque frontière d’accès.",
          "deepDive": "Deux utilisateurs peuvent avoir le rôle « client », sans pouvoir consulter les commandes l’un de l’autre. Le contrôle doit tenir compte de la ressource, de son propriétaire et des permissions pertinentes. Renvoyer 401 ou 403 dépend de la situation ; masquer l’existence d’une ressource peut parfois justifier 404 selon le contrat de sécurité.\n\nSource : [Documentation de référence](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)"
        },
        {
          "id": "sec-2",
          "question": "Qu’est-ce que l’OWASP Top 10 et comment l’utiliser ?",
          "answer": "L’OWASP Top 10 est un document de sensibilisation aux risques des applications web, pas une preuve de sécurité complète. L’édition 2025 couvre notamment le contrôle d’accès défaillant, les mauvaises configurations, les défaillances de chaîne d’approvisionnement et les injections. Je l’utilise pour orienter la revue des risques et des tests, en complément d’exigences adaptées à l’application.",
          "deepDive": "Lors d’une revue, identifiez les ressources sensibles, les frontières de confiance et les scénarios d’abus. Traitez ensuite les risques selon l’impact et leur probabilité. Les catégories peuvent changer entre éditions ; ne mélangez pas les intitulés 2017, 2021 et 2025. L’OWASP ASVS offre des exigences plus détaillées pour vérifier des contrôles.\n\nSource : [Documentation de référence](https://top10.owasp.org/2025/0x00_2025-Introduction/)"
        },
        {
          "id": "sec-3",
          "question": "Comment empêcher les injections SQL dans un accès aux données ?",
          "answer": "J’utilise des paramètres liés pour que les données utilisateur soient traitées comme des valeurs et non comme une partie de la syntaxe SQL. Cela vaut pour JDBC, les ORM et les bibliothèques de requêtes. Si une partie de la syntaxe doit être dynamique, comme un nom de colonne de tri, je la sélectionne dans une liste contrôlée. Les comptes de base disposent uniquement des privilèges nécessaires.",
          "example": "Le paramètre id est lié séparément à la structure SQL ; les ressources JDBC sont fermées.",
          "code": "import java.sql.Connection;\nimport java.sql.SQLException;\n\nclass CustomerLookup {\n    static String name(Connection connection, long id)\n        throws SQLException {\n        try (var statement = connection.prepareStatement(\n                \"SELECT name FROM customers WHERE id = ?\")) {\n            statement.setLong(1, id);\n            try (var rows = statement.executeQuery()) {\n                return rows.next() ? rows.getString(\"name\") : null;\n            }\n        }\n    }\n}",
          "language": "java",
          "deepDive": "La validation des entrées est utile mais ne remplace pas la requête paramétrée. Un ORM n’empêche pas une injection lorsqu’on concatène manuellement des fragments dans une requête. Testez les entrées inattendues, y compris les guillemets, avec une base de test et vérifiez que le SQL conserve la même structure.\n\nSource : [Documentation de référence](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)"
        },
        {
          "id": "sec-8",
          "question": "Comment prévenir les XSS dans une application web ?",
          "answer": "Une XSS survient lorsque du contenu contrôlé par un tiers est interprété dans un contexte exécutable par le navigateur. Je privilégie des bindings qui encodent les données au bon contexte, évite les APIs DOM dangereuses, et assainis le HTML lorsqu’il doit réellement être accepté. Une Content Security Policy renforce la défense, mais n’est pas un remplacement de l’encodage et de l’assainissement adaptés.",
          "deepDive": "Une chaîne affichée dans un texte HTML, un attribut et une URL ne requiert pas nécessairement le même traitement. Les frameworks fournissent des protections, mais les contournements de sécurité ou APIs d’insertion de HTML brut les mettent en échec. Vérifiez également les dépendances qui injectent du contenu.\n\nSource : [Documentation de référence](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)"
        },
        {
          "id": "sec-9",
          "question": "Quand une application doit-elle se protéger contre le CSRF ?",
          "answer": "Le CSRF exploite le fait qu’un navigateur envoie automatiquement certaines informations d’authentification, notamment des cookies, lors d’une requête vers un site. Une application à session cookie protège les opérations modifiant l’état par des mécanismes adaptés, comme un token CSRF vérifié côté serveur et des cookies SameSite appropriés. Les méthodes HTTP sûres ne devraient pas modifier l’état.",
          "deepDive": "L’API peut contrôler l’origine selon son architecture comme mesure complémentaire. Une API qui dépend uniquement d’un bearer token joint explicitement par le client présente un modèle différent, mais toute authentification automatiquement transmise doit être examinée. Une XSS peut contourner certaines protections CSRF ; les contrôles sont complémentaires.\n\nSource : [Documentation de référence](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)"
        },
        {
          "id": "sec-4",
          "question": "Que contrôle CORS et pourquoi ne remplace-t-il pas l’autorisation ?",
          "answer": "CORS permet à un serveur d’indiquer à un navigateur si une réponse cross-origin peut être partagée avec le code client. Certaines requêtes peuvent être envoyées sans preflight ; le navigateur applique les règles de lecture de la réponse. Les requêtes non safelistées peuvent nécessiter une vérification OPTIONS préalable. Une API doit toujours vérifier l’identité et les permissions indépendamment de CORS.",
          "deepDive": "Un client non navigateur n’est pas soumis au même contrôle. La combinaison d’une origine générique et de credentials n’est pas autorisée par le protocole CORS. Une origine générique peut cependant être adaptée à une ressource publique non credentialed. Configurez les origines et méthodes utiles et ne confondez pas CORS avec une protection CSRF.\n\nSource : [Documentation de référence](https://fetch.spec.whatwg.org/#http-cors-protocol)"
        },
        {
          "id": "sec-5",
          "question": "Quels contrôles appliquez-vous à une API qui expose des données privées ?",
          "answer": "Je combine TLS, authentification, décisions d’autorisation au niveau des ressources, validation des entrées et des limites d’usage adaptées. Les accès à la base utilisent des paramètres liés et des privilèges minimaux. Je traite les erreurs sans fuite de données, surveille les anomalies et protège le cycle de vie des secrets. Le contrôle d’accès doit être testé sur les endpoints et les objets réels.",
          "deepDive": "Un endpoint qui retourne un document doit vérifier les droits sur ce document, même si une passerelle a déjà validé le jeton. Le rate limiting protège une capacité et limite certains abus, mais ne remplace pas l’autorisation. Une configuration de déploiement différente peut changer la surface exposée ; vérifiez-la comme le code.\n\nSource : [Documentation de référence](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html)"
        }
      ]
    },
    {
      "id": "sec-auth",
      "title": "Identité et autorisation",
      "questions": [
        {
          "id": "sec-6",
          "question": "Que faut-il vérifier avant d’accepter un JWT ?",
          "answer": "Un JWT encode des claims ; un JWT signé protège leur intégrité, pas leur confidentialité. L’API doit vérifier la signature avec des clés et algorithmes autorisés par sa configuration, puis notamment l’émetteur, le public attendu, l’expiration et les claims exigés par son contrat. Elle ne doit pas faire confiance à un JWT simplement décodé ou choisi par le client.",
          "example": "Exemple de claims décodés uniquement, pas un token signé ni une preuve d’identité. Les valeurs ne doivent être utilisées qu’après validation.",
          "code": "{\n  \"iss\": \"https://issuer.example\",\n  \"aud\": \"orders-api\",\n  \"sub\": \"customer-42\",\n  \"exp\": 1893456000\n}",
          "language": "json",
          "deepDive": "Les entêtes et claims sont contrôlés par l’émetteur du token jusqu’à vérification : ils ne doivent pas autoriser une clé ou un algorithme inattendu. Un access token n’est pas nécessairement un JWT. Prévoyez la rotation des clés, la gestion de l’expiration et les exigences de révocation selon le modèle de session.\n\nSource : [Documentation de référence](https://www.rfc-editor.org/rfc/rfc8725)"
        },
        {
          "id": "sec-7",
          "question": "Comment distinguer OAuth 2.0, OpenID Connect et les flux d’autorisation ?",
          "answer": "OAuth 2.0 est un cadre d’autorisation déléguée pour obtenir un access token destiné à une ressource. OpenID Connect ajoute une couche d’identité. Authorization Code avec PKCE est l’approche recommandée pour de nombreux clients interactifs ; Client Credentials sert aux clients confidentiels qui agissent en leur propre nom. Les flux et jetons doivent être choisis selon le type de client et la ressource.",
          "deepDive": "Utilisez des bibliothèques éprouvées, vérifiez l’émetteur et les redirections, et appliquez les mécanismes de protection du flux. Un ID token informe le client de l’identité et n’est pas un access token destiné à une API. Les recommandations de sécurité actuelles écartent notamment les flows implicit et resource owner password credentials dans les nouveaux usages.\n\nRéférence complémentaire : [OpenID Connect Core](https://openid.net/specs/openid-connect-core-1_0.html).\n\nSource : [Documentation de référence](https://www.rfc-editor.org/rfc/rfc9700)"
        },
        {
          "id": "sec-10",
          "question": "Comment stocker un mot de passe de manière sûre ?",
          "answer": "Je n’enregistre jamais le mot de passe en clair ou chiffré de façon réversible pour l’authentification. J’utilise une fonction de dérivation résistante aux attaques hors ligne, avec un sel distinct par mot de passe. OWASP recommande Argon2id lorsque disponible ; scrypt ou PBKDF2 peuvent répondre à d’autres contraintes, et bcrypt reste fréquent pour les systèmes historiques. Les paramètres doivent être adaptés et revisités.",
          "deepDive": "Un hash rapide général comme SHA-256 seul ne suffit pas. Un sel distinct empêche de réutiliser des tables précalculées entre comptes, et un facteur de travail rend les essais plus coûteux. Un changement de paramètres peut être appliqué au prochain login après vérification. Limitez aussi les tentatives en ligne et évitez les logs de secrets.\n\nSource : [Documentation de référence](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)"
        },
        {
          "id": "sec-11",
          "question": "Que fournit HTTPS et quelles protections restent nécessaires ?",
          "answer": "HTTPS transporte HTTP sur TLS. Avec une configuration correcte et une validation du certificat, TLS protège la confidentialité et l’intégrité du transport et authentifie généralement le serveur. Le client peut aussi être authentifié par certificat dans certains contextes. TLS ne vérifie pas à lui seul les droits métier et ne protège pas les données après leur réception sur le serveur.",
          "deepDive": "Je refuse les certificats invalides plutôt que de désactiver la validation, j’utilise des versions et configurations TLS maintenues et je protège les connexions internes selon leur risque. Pour un site web, HSTS peut réduire les tentatives de connexion HTTP après une politique appropriée. La terminaison TLS à une passerelle ne protège pas automatiquement les segments suivants.\n\nSource : [Documentation de référence](https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html)"
        }
      ]
    }
  ]
};
