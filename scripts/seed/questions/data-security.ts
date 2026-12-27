import type { InterviewCategory } from '@core/models/interview.models';

export const securityCategory: InterviewCategory = {
  id: 'security',
  title: 'Sécurité Applicative',
  color: 'background: var(--mat-sys-error); color: var(--mat-sys-on-error)',
  description: 'OWASP Top 10, XSS/CSRF/CORS, JWT, OAuth2/OIDC, mots de passe et TLS',
  i18n: {
    en: {
      title: 'Application Security',
      description: 'OWASP Top 10, XSS/CSRF/CORS, JWT, OAuth2/OIDC, password hashing, and TLS',
    },
  },
  sections: [
    {
      id: 'sec-web',
      title: 'Vulnérabilités Web & OWASP',
      i18n: { en: { title: 'Web Vulnerabilities & OWASP' } },
      questions: [
        {
          id: 'sec-2',
          question: 'Quelles sont les vulnérabilités OWASP Top 10 les plus critiques en pratique (Broken Access Control, Injection, SSRF) ?',
          i18n: { en: { question: 'Which OWASP Top 10 vulnerabilities matter most in real applications (Broken Access Control, Injection, SSRF)?' } },
          answer:
            'En tête du classement OWASP figure **Broken Access Control** (notamment **IDOR** : modifier `/api/invoices/102` en `/103` permet de lire la facture d\'un autre client si le serveur ne vérifie pas l\'appartenance de la ressource).\n\nSuivent les **Injections** (SQL, commandes shell), les **erreurs de configuration sécurité** (buckets publics, headers absents, debug actif), les **composants vulnérables** (dépendances npm/Maven non patchées) et **SSRF** (*Server-Side Request Forgery* : amener le serveur à appeler une URL interne comme `169.254.169.254` pour voler des métadonnées cloud).',
          deepDive: `# Prévenir les failles IDOR systématiquement

Ne vous fiez jamais à un \`userId\` envoyé dans le body ou les query params par le client : extrayez toujours l'identité depuis le **token/session vérifié côté serveur** et filtrez la requête SQL sur \`WHERE id = $1 AND owner_id = $authUserId\` (ou appliquez **Row-Level Security** en PostgreSQL).`,
        },
        {
          id: 'sec-3',
          question: 'Comment fonctionne une injection SQL et pourquoi les requêtes paramétrées la bloquent-elles totalement ?',
          i18n: { en: { question: 'How does SQL injection work and why do parameterized queries completely prevent it?' } },
          answer:
            'Une injection SQL survient lorsqu\'une entrée utilisateur est concaténée dans une chaîne SQL, permettant à l\'attaquant de modifier la structure de la requête (ex. `\' OR 1=1 --`).\n\nAvec une **requête paramétrée (Prepared Statement)**, le moteur SQL compile le plan de requête avec des emplacements (`?`, `$1`) **avant** de recevoir les valeurs : les paramètres sont transmis séparément comme de simples données littérales et ne peuvent jamais être interprétés comme du SQL. Seul cas particulier : les noms dynamiques de tables ou colonnes (`ORDER BY`), qui ne peuvent pas être paramétrés et doivent être validés contre une **liste blanche explicite**.',
          code: `// Sûr : le driver transmet email séparément du texte SQL
const stmt = conn.prepareStatement("SELECT id FROM users WHERE email = ?");
stmt.setString(1, userInput);`,
          language: 'java',
          deepDive: `# Les ORM ne protègent pas contre les requêtes natives mal écrites

JPA, Hibernate et Prisma paramètrent leurs requêtes standard, mais un \`entityManager.createNativeQuery("SELECT * FROM users WHERE name = '" + name + "'")\` réintroduit immédiatement la faille. Interdisez toute concaténation de chaîne dans du SQL ou JPQL.`,
        },
        {
          id: 'sec-8',
          question: 'Comment fonctionnent les attaques XSS et CSRF, et comment s\'en défendre ?',
          i18n: { en: { question: 'How do XSS and CSRF attacks work, and how do you defend against both?' } },
          answer:
            '- **XSS (Cross-Site Scripting)** : injection de JavaScript malveillant dans la page d\'une victime (pour voler ses tokens ou agir à sa place). Défense : échappement contextuel automatique (Angular/React), sanitisation stricte (DOMPurify) avant tout `[innerHTML]`, header **Content-Security-Policy (CSP)** strict sans `unsafe-inline`, et stockage des tokens de session en cookie `HttpOnly`.\n- **CSRF (Cross-Site Request Forgery)** : un site malveillant amène le navigateur de la victime à envoyer une requête authentifiée automatiquement par ses cookies vers votre API. Défense : cookies **`SameSite=Lax`** (ou `Strict`), **token CSRF** (Synchronizer Token ou Double Submit) sur toutes les mutations, et vérification des headers `Origin`/`Referer`.',
          deepDive: `# Pourquoi \`HttpOnly\` + \`SameSite\` fonctionnent ensemble

- \`HttpOnly\` empêche un script XSS de lire le cookie via \`document.cookie\`.
- \`SameSite=Lax\` empêche l'envoi automatique du cookie sur les requêtes POST cross-site (bloquant la majorité des CSRF).
- \`Secure\` garantit que le cookie ne transite jamais en HTTP clair.`,
        },
        {
          id: 'sec-4',
          question: 'Comment fonctionne réellement CORS dans le navigateur et quelles erreurs de configuration éviter ?',
          i18n: { en: { question: 'How does CORS actually work in browsers and which misconfigurations must be avoided?' } },
          answer:
            'CORS (*Cross-Origin Resource Sharing*) est une **politique appliquée par le navigateur** (en complément de la *Same-Origin Policy*) pour décider si le JavaScript d\'une origine A peut lire la réponse d\'une origine B. Ce n\'est pas un pare-feu serveur (`curl` ou un script backend ignore CORS).\n\nPour les requêtes non simples (`PUT`, `DELETE`, header `Authorization` ou `application/json`), le navigateur envoie d\'abord une requête **preflight `OPTIONS`**. Deux erreurs graves à éviter : renvoyer `Access-Control-Allow-Origin: *` combiné à `Allow-Credentials: true` (refusé par les navigateurs), ou **refléter aveuglément** le header `Origin` entrant sans le comparer à une liste blanche exacte.',
          deepDive: `# CORS n'est pas de l'authentification

Une requête non-preflight (comme un formulaire POST) peut tout de même atteindre votre serveur et modifier l'état même si le navigateur bloque ensuite la lecture de la réponse côté JS. L'autorisation et la protection CSRF restent donc indispensables côté serveur.`,
        },
      ],
    },
    {
      id: 'sec-auth-crypto',
      title: 'Authentification, Tokens & Cryptographie',
      i18n: { en: { title: 'Authentication, Tokens & Cryptography' } },
      questions: [
        {
          id: 'sec-1',
          question: 'Quelle différence entre Authentification, Autorisation (RBAC/ABAC) et Sessions vs JWT ?',
          i18n: { en: { question: 'What is the difference between Authentication, Authorization (RBAC/ABAC), and Sessions vs JWT?' } },
          answer:
            '- **Authentification (AuthN)** vérifie *qui* est l\'utilisateur (`401` si échec).\n- **Autorisation (AuthZ)** vérifie *ce qu\'il a le droit de faire* (`403` si refus) : par rôle (**RBAC** : `admin`, `editor`) ou par attributs/propriété (**ABAC** : l\'utilisateur est-il propriétaire du document ?).\n\n**Session serveur (Redis + cookie `HttpOnly`)** : révocation instantanée, payload minimal, idéale pour la majorité des apps web. **JWT stateless** : auto-porteur et vérifiable sans appel DB par plusieurs microservices, mais **impossible à révoquer** avant expiration sans maintenir une liste de révocation ou utiliser des access tokens très courts.',
          deepDive: `# Le pattern BFF (Backend for Frontend)

Pour une SPA qui consomme des microservices JWT, le pattern BFF garde les tokens OAuth côté serveur (en session chiffrée derrière un cookie \`HttpOnly; Secure; SameSite=Lax\`), afin qu'aucun token ne soit jamais exposé au JavaScript du navigateur.`,
        },
        {
          id: 'sec-6',
          question: 'Comment fonctionne un JWT en détail et quelles sont les règles de sécurité autour des Access et Refresh Tokens ?',
          i18n: { en: { question: 'How does a JWT work internally and what are the security rules for Access and Refresh Tokens?' } },
          answer:
            'Un JWT comporte trois segments Base64URL séparés par des points : `Header.Payload.Signature`. Attention : le payload est **encodé, pas chiffré** — n\'y placez jamais de secret ou de donnée sensible. La signature (HMAC HS256 ou asymétrique RS256/EdDSA) garantit uniquement l\'intégrité.\n\nArchitecture saine :\n- **Access Token** : durée de vie courte (**5 à 15 min**).\n- **Refresh Token** : durée plus longue, stocké en cookie `HttpOnly` avec **rotation à chaque usage** et détection de réutilisation (si un refresh token déjà consommé est rejoué, révoquez immédiatement toute la famille de sessions).\n- Vérifiez toujours explicitement l\'algorithme attendu côté serveur (pour bloquer l\'attaque `alg: none`), `exp`, `iss` et `aud`.',
          deepDive: `# Pourquoi préférer RS256/ES256 en microservices

Avec un algorithme asymétrique, seul le service d'authentification possède la **clé privée** de signature ; tous les autres microservices vérifient les tokens avec la **clé publique** (exposée via \`/.well-known/jwks.json\`) sans jamais partager de secret symétrique.`,
        },
        {
          id: 'sec-7',
          question: 'Comment fonctionne OAuth 2.0 + OpenID Connect avec Authorization Code + PKCE ?',
          i18n: { en: { question: 'How do OAuth 2.0 and OpenID Connect work with Authorization Code + PKCE?' } },
          answer:
            '**OAuth 2.0** gère la délégation d\'autorisation (obtenir un *Access Token* pour appeler une API). **OpenID Connect (OIDC)** s\'appuie dessus pour l\'authentification en ajoutant un **`id_token`** (JWT contenant l\'identité utilisateur).\n\nPour les SPA et applications mobiles, le flux recommandé est **Authorization Code + PKCE** (l\'ancien *Implicit Flow* est déprécié) :\n1. Le client génère un `code_verifier` secret et envoie son hash SHA-256 (`code_challenge`) + un `state` anti-CSRF lors de la redirection.\n2. Le fournisseur renvoie un code d\'autorisation court.\n3. Le client échange ce code + le `code_verifier` initial contre les tokens : même si le code est intercepté dans l\'URL de redirection, il est inutilisable sans le `code_verifier`.',
          deepDive: `# Rôle du paramètre \`state\` et \`nonce\`

- **\`state\`** : lié à la session navigateur pour bloquer les attaques Login CSRF (forcer une victime à se connecter sur le compte de l'attaquant).
- **\`nonce\`** (OIDC) : inclus dans l'\`id_token\` signé pour empêcher le rejeu d'un ancien token.`,
        },
        {
          id: 'sec-10',
          question: 'Comment stocker les mots de passe de manière sécurisée et comment fonctionne HTTPS / TLS 1.3 ?',
          i18n: { en: { question: 'How should passwords be stored securely and how does HTTPS / TLS 1.3 work?' } },
          answer:
            '**Mots de passe** : jamais en clair, jamais chiffrés de façon réversible, et jamais avec SHA-256 seul (beaucoup trop rapide sur GPU). Utilisez une fonction de dérivation **lente et gourmande en mémoire** comme **Argon2id** (recommandation OWASP, ou `bcrypt`/`scrypt`) avec un **sel aléatoire unique par utilisateur** (intégré automatiquement) pour neutraliser les *rainbow tables*.\n\n**TLS 1.3** : lors du handshake (1 seul aller-retour), le serveur prouve son identité via son certificat X.509 (cryptographie asymétrique) et les deux parties négocient une **clé de session éphémère** via Diffie-Hellman (assurant la **Forward Secrecy** : compromettre la clé privée du serveur plus tard ne permet pas de déchiffrer le trafic passé), puis tout le trafic est chiffré symétriquement (AES-GCM / ChaCha20).',
          deepDive: `# HSTS et chiffrement en transit

Activez le header \`Strict-Transport-Security: max-age=31536000; includeSubDomains\` (HSTS) pour forcer le navigateur à n'utiliser que HTTPS et empêcher les attaques de rétrogradation (SSL stripping).`,
        },
      ],
    },
  ],
};