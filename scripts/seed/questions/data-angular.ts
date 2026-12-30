import type { InterviewCategory } from '@core/models/interview.models';

export const angularCategory: InterviewCategory = {
  id: 'angular',
  title: 'Angular',
  color: 'background: var(--mat-sys-error); color: var(--mat-sys-on-error)',
  description: 'Composants, TypeScript, Signals, formulaires, HTTP, RxJS, tests et rendu',
  i18n: {
    en: {
      title: 'Angular',
      description: 'Components, TypeScript, Signals, forms, HTTP, RxJS, testing and rendering',
    },
  },
  sections: [
    {
      id: 'ng-reactivity',
      title: 'Composants, TypeScript, DI & Réactivité',
      i18n: {
        en: {
          title: 'Components, TypeScript, DI & Reactivity',
        },
      },
      questions: [
        {
          id: 'ng-v4-event-loop',
          question:
            'Quel ordre affichera un script qui écrit A, planifie B via Promise.then, planifie C avec setTimeout(0), puis écrit D ?',
          i18n: {
            en: {
              question:
                'What is the output order when a script logs A, schedules B via Promise.then, schedules C via setTimeout(0), then logs D?',
            },
          },
          answer:
            'Le code synchrone s’exécute d’abord. La continuation Promise.then est une microtâche ; elle est traitée avant le prochain timer éligible. setTimeout ne garantit pas une exécution immédiate, même avec zéro.',
          example: 'Le fragment affiche A, D, B, puis C.',
          deepDive:
            'Un long traitement synchrone retarde à la fois les microtâches et les timers. Une boucle de microtâches peut retarder le rendu ; mesurez les longues tâches.',
          language: 'typescript',
          code: "console.log('A');\nPromise.resolve().then(() => console.log('B'));\nsetTimeout(() => console.log('C'), 0);\nconsole.log('D');",
        },
        {
          id: 'ng-v3-typescript',
          question:
            'Comment le narrowing et les unions discriminées sécurisent-ils un état TypeScript ?',
          i18n: {
            en: {
              question: 'How do narrowing and discriminated unions make TypeScript state safe?',
            },
          },
          answer:
            "Une union discriminée associe un champ littéral commun à des variantes possédant leurs propres données. Un test ou switch réduit le type. Avec strict, le compilateur détecte les accès non valides et permet un contrôle d'exhaustivité via never.",
          example:
            'État loading, success avec items, ou error avec message, plutôt que trois champs optionnels incohérents.',
          code: "type State<T> =\n  | { kind: 'loading' }\n  | { kind: 'success'; value: T }\n  | { kind: 'error'; message: string };\n\nfunction render(s: State<string>): string {\n  switch (s.kind) {\n    case 'loading': return 'Chargement';\n    case 'success': return s.value;\n    case 'error': return s.message;\n    default: {\n      const exhaustive: never = s;\n      throw new Error('État inattendu : ' + exhaustive);\n    }\n  }\n}",
          language: 'typescript',
          deepDive:
            "Ajoutez une variante { kind: 'empty' } et observez l’erreur sur exhaustive tant que le switch ne la traite pas. Le type TypeScript est effacé à l’exécution : validez les réponses externes.",
        },
        {
          id: 'ng-v4-runtime-types',
          question:
            'Une API renvoie un champ manquant malgré un type TypeScript : comment éviter le crash ?',
          i18n: {
            en: {
              question:
                'An API response omits a field despite a TypeScript type: how do you prevent a crash?',
            },
          },
          answer:
            'Les types TypeScript ne valident pas les réponses à l’exécution. Traitez les données externes comme unknown et validez les champs nécessaires au contrat avant de les utiliser. Préservez un état d’erreur explicite si le format est invalide.',
          example:
            'Un objet { name: null } ne satisfait pas le contrat d’un profil dont name est une chaîne. Affichez une erreur plutôt que d’appeler trim() sur null.',
          deepDive:
            'Pour un contrat complexe utilisez une validation de schéma centralisée. Ne contournez pas strict avec as User ou ! sans preuve.',
          language: 'typescript',
          code: "type User = { name: string };\nfunction isUser(value: unknown): value is User {\n  return typeof value === 'object' && value !== null &&\n    'name' in value && typeof value.name === 'string';\n}",
        },
        {
          id: 'ng-v3-components',
          question: 'Comment découper une fonctionnalité en composants Angular réutilisables ?',
          i18n: {
            en: {
              question: 'How do you split a feature into reusable Angular components?',
            },
          },
          answer:
            "Un composant de présentation reçoit des inputs et émet des événements ; l'écran ou un service gère l'état et les interactions avec les données. Réutilisez un composant seulement lorsqu'un motif réel se répète, en gardant un contrat étroit.",
          example:
            'Une liste de commandes reçoit les commandes à afficher et émet selectOrder ; le parent décide de la navigation.',
          deepDive:
            "Testez la même liste avec données, chargement et vide. Une interface commune n'impose pas de dupliquer la logique des permissions ni du backend.",
        },
        {
          id: 'ng-v3-binding',
          question:
            'Quelle différence entre interpolation, property binding, event binding et two-way binding ?',
          i18n: {
            en: {
              question:
                'What is the difference between interpolation, property, event, and two-way binding?',
            },
          },
          answer:
            "L'interpolation insère une valeur textuelle ; [property] affecte une propriété ; (event) écoute une émission ; [(...)] associe les deux directions lorsque l'API expose la paire valeur/changement, par exemple ngModel ou model().",
          example: '[disabled] relie le bouton à un état ; (click) déclenche une action.',
          code: '<button [disabled]="loading()" (click)="save()">\n  {{ label() }}\n</button>',
          language: 'html',
          deepDive:
            "Évitez d'attribuer des propriétés DOM via des chaînes HTML interpolées. Le binding doit exprimer le type attendu par la directive ou le composant.",
        },
        {
          id: 'ng-13',
          question:
            "Comment fonctionne l'injection de dépendances hiérarchique et le rôle d'inject() ?",
          i18n: {
            en: {
              question:
                'How does hierarchical Dependency Injection work and what is the role of inject()?',
            },
          },
          answer:
            "Angular résout les dépendances dans la hiérarchie des ElementInjector puis des EnvironmentInjector. Les providers de composant peuvent créer une instance locale, tandis que providedIn: 'root' partage normalement une instance de service dans l'injecteur racine. inject() fonctionne dans un contexte d'injection.",
          deepDive:
            'Un appel inject() dans un callback arbitraire hors contexte échoue. Utilisez InjectionToken pour une configuration et optional/self/skipSelf pour exprimer le périmètre de résolution.',
          example:
            'Deux formulaires avec un provider local StockService ont potentiellement des états séparés.',
        },
        {
          id: 'ng-12',
          question:
            'Comment fonctionnent les Standalone Components et le modèle réactif par Signals dans Angular moderne ?',
          i18n: {
            en: {
              question:
                'How do Standalone Components and the Signals reactivity model work in modern Angular?',
            },
          },
          answer:
            "Un composant standalone importe directement les composants, directives et pipes utilisés dans son template. Les signals représentent un état synchrone : signal pour l'écriture, computed pour les dérivations, linkedSignal pour un état réinitialisable, effect pour des effets externes. output() est un émetteur, pas un signal.",
          code: "readonly query = signal('');\nreadonly items = input.required<Item[]>();\nreadonly filtered = computed(() => {\n  const q = this.query().trim().toLowerCase();\n  return q ? this.items().filter(i => i.name.toLowerCase().includes(q)) : this.items();\n});",
          language: 'typescript',
          deepDive:
            'Réservez effect à un effet de bord tel que la synchronisation avec une API externe. Les composants peuvent aussi consommer des services et des flux RxJS.',
          example:
            'Une recherche filtre une liste reçue avec input.required et computed sans abonnements manuels.',
        },
        {
          id: 'ng-10',
          question:
            "Comment fonctionne ChangeDetectionStrategy.OnPush et qu'apporte le mode Zoneless ?",
          i18n: {
            en: {
              question:
                'How does ChangeDetectionStrategy.OnPush work and what does Zoneless mode bring?',
            },
          },
          answer:
            "OnPush permet d'ignorer des sous-arbres inchangés. Nouveau input, événement du sous-arbre, signal lu dans le template, AsyncPipe ou markForCheck peuvent déclencher une vérification. Depuis Angular 21, zoneless est le défaut ; les versions récentes adoptent OnPush par défaut. Vérifiez la version du projet.",
          deepDive:
            "Angular peut traverser les ancêtres et vérifier d'autres vues concernées ; zoneless ne garantit pas zéro vérification. Testez le rafraîchissement après une tâche asynchrone.",
          example:
            'Muter un tableau reçu sans changer sa référence ne notifie pas automatiquement le composant ; produisez une nouvelle référence ou une notification adaptée.',
        },
      ],
    },
    {
      id: 'ng-templates-routing',
      title: 'Templates, Formulaires & Routing',
      i18n: {
        en: {
          title: 'Templates, Forms & Routing',
        },
      },
      questions: [
        {
          id: 'ng-2',
          question:
            "Qu'apportent le nouveau control flow (@if, @for, @defer) et le data binding moderne ?",
          i18n: {
            en: {
              question:
                'What do built-in control flow (@if, @for, @defer) and modern data binding improve?',
            },
          },
          answer:
            '@if, @for et @switch sont intégrés au template ; @for exige une clé track. @defer permet de différer le chargement de dépendances éligibles, avec des déclencheurs et états placeholder/loading/error. Les bindings relient propriétés, événements et valeurs bidirectionnelles.',
          code: '@defer (on viewport) {\n  <app-analytics-chart [data]="stats()" />\n} @placeholder (minimum 200ms) {\n  <div class="chart-skeleton"></div>\n}',
          language: 'html',
          deepDive:
            '@for exige une clé track stable et unique. @defer permet le découpage en code différé seulement pour les dépendances éligibles ; gérez loading et error. Le chargement progressif ne remplace ni une navigation au clavier ni un indicateur accessible.',
          example:
            "Une liste track item.id conserve l'identité des lignes pendant un tri ; un graphique hors écran utilise @defer (on viewport).",
        },
        {
          id: 'ng-9',
          question: 'Comment choisir entre Reactive Forms, Template-driven Forms et Signal Forms ?',
          i18n: {
            en: {
              question:
                'How do you choose between Reactive Forms, Template-driven Forms, and Signal Forms?',
            },
          },
          answer:
            'Template-driven forms convient aux formulaires simples ; Reactive Forms offre un modèle explicite et typé, des validateurs et FormArray. Signal Forms lie un signal modèle à un schéma et des FieldTree. Son API et niveau de stabilité dépendent de la version Angular : utilisez la documentation correspondant à la version installée.',
          code: "// Fragment de composant : signal, form, required et email importés.\nreadonly model = signal({ email: '', password: '' });\nreadonly loginForm = form(this.model, (schema) => {\n  required(schema.email, { message: 'Email requis' });\n  email(schema.email, { message: 'Format invalide' });\n  required(schema.password, { message: 'Mot de passe requis' });\n});",
          language: 'typescript',
          deepDive:
            "Testez saisie, erreurs de validation, soumission, erreurs serveur et focus. Les contraintes frontend améliorent l'UX mais ne remplacent pas la validation backend.",
          example:
            'Les contrôles email et mot de passe ont chacun une règle obligatoire ; le serveur reste seul responsable de la vérification des identifiants.',
        },
        {
          id: 'ng-4',
          question: 'Comment fonctionnent le lazy loading et les guards de navigation Angular ?',
          i18n: {
            en: {
              question: 'How do lazy loading and route guards work in Angular?',
            },
          },
          answer:
            "loadComponent et loadChildren différencient chargement et navigation. canActivate vérifie l'activation d'une route ; canMatch peut faire essayer une autre route si false est renvoyé. Un guard ne protège ni les données ni le code client ; l'autorisation doit être vérifiée par le serveur. withComponentInputBinding peut lier les données de route aux inputs.",
          code: "export const adminGuard: CanMatchFn = () => {\n  const auth = inject(AuthService);\n  return auth.isAdmin() ? true : inject(Router).createUrlTree(['/']);\n};",
          language: 'typescript',
          deepDive:
            'Les chunks peuvent être préchargés selon la stratégie. Un guard est une règle de navigation, pas une frontière de confidentialité. Retournez un UrlTree ou RedirectCommand pour rediriger.',
          example:
            "Une route admin est masquée/redirigée pour un utilisateur non autorisé ; une requête directe à l'API admin doit également être refusée.",
        },
        {
          id: 'ng-8',
          question:
            "Quels hooks de cycle de vie et primitives de rendu (afterNextRender, DestroyRef) utilisez-vous aujourd'hui ?",
          i18n: {
            en: {
              question:
                'Which lifecycle hooks and render primitives (afterNextRender, DestroyRef) do you use today?',
            },
          },
          answer:
            "Les hooks Angular restent utiles pour initialiser et observer le cycle de vie. computed dérive un état sans ngOnChanges. afterNextRender planifie un travail DOM après rendu côté navigateur et demande un contexte d'injection ou un injecteur. DestroyRef et takeUntilDestroyed nettoient les ressources.",
          code: 'private readonly destroyRef = inject(DestroyRef);\n\nconstructor() {\n  afterNextRender(() => this.searchInput()?.nativeElement.focus());\n  this.stream$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(v => this.value.set(v));\n}',
          language: 'typescript',
          deepDive:
            "afterNextRender ne s'exécute pas durant SSR/prerender. Évitez les lectures/écritures DOM intercalées quand des phases de rendu conviennent.",
          example:
            'Un champ de recherche reçoit le focus après son rendu ; un abonnement se termine à la destruction du composant.',
        },
        {
          id: 'ng-v4-accessible-form',
          question:
            'Un formulaire signale ses erreurs uniquement par des bordures rouges : comment le rendre accessible ?',
          i18n: {
            en: {
              question:
                'A form reports errors only using red borders: how do you make it accessible?',
            },
          },
          answer:
            'Utilisez un label associé, un message textuel relié au contrôle, et une indication d’état non fondée uniquement sur la couleur. Au submit invalide, placez le focus sur le premier contrôle invalide ou un résumé utile. Conservez la navigation au clavier.',
          example:
            'Angular Material mat-form-field avec mat-label et mat-error fournit la base ; vérifiez au clavier et au lecteur d’écran que le message est associé au champ.',
          deepDive:
            'Sur une réponse serveur invalide, distinguez l’erreur métier d’une erreur réseau, conservez la saisie et évitez des annonces répétées. Testez zoom et contraste.',
        },
      ],
    },
    {
      id: 'ng-di-rxjs-perf',
      title: 'HTTP, RxJS, Tests & Performance',
      i18n: {
        en: {
          title: 'HTTP, RxJS, Testing & Performance',
        },
      },
      questions: [
        {
          id: 'ng-v3-rxjs',
          question:
            'Quelle différence entre un observable chaud et froid, et comment nettoyer un abonnement ?',
          i18n: {
            en: {
              question:
                'What is the difference between hot and cold observables, and how do you clean subscriptions?',
            },
          },
          answer:
            'Un observable froid crée généralement une exécution par abonnement (HttpClient). Un flux chaud partage une source déjà active (événements). AsyncPipe, takeUntilDestroyed et la désinscription explicite gèrent les abonnements selon le contexte.',
          example:
            'Deux abonnements à un même HTTP froid peuvent déclencher deux requêtes ; shareReplay peut mutualiser selon sa configuration.',
          deepDive:
            "La mise en cache et la durée de vie du partage sont des choix distincts. Vérifiez que le flux ne conserve pas de données de l'utilisateur précédent.",
        },
        {
          id: 'ng-11',
          question:
            "Quand utiliser switchMap, mergeMap, concatMap ou exhaustMap en RxJS (et comment l'articuler avec les Signals) ?",
          i18n: {
            en: {
              question:
                'When should you use switchMap, mergeMap, concatMap, or exhaustMap in RxJS, and how do they pair with Signals?',
            },
          },
          answer:
            "switchMap désabonne le précédent flux interne ; concatMap les enchaîne ; mergeMap permet leur concurrence ; exhaustMap ignore les nouveaux événements pendant le traitement. Les signals conviennent à l'état synchronisé, les observables à certains flux asynchrones. Un observable peut être chaud ou froid.",
          deepDive:
            "Une désinscription peut annuler une requête HttpClient en cours sans annuler une mutation déjà exécutée sur le serveur. Comparez les résultats d'événements rapprochés.",
          example:
            "Recherche : switchMap évite de traiter l'ancienne réponse. Paiement : exhaustMap peut éviter un double clic, mais le serveur doit rester idempotent.",
        },
        {
          id: 'ng-v3-resource',
          question: 'Quand utiliser httpResource et quand préférer HttpClient ou RxJS ?',
          i18n: {
            en: {
              question: 'When should you use httpResource versus HttpClient or RxJS?',
            },
          },
          answer:
            "httpResource expose via des signals les états d'une lecture réactive, dont valeur, erreur et chargement. Une dépendance signal modifiée déclenche une nouvelle requête. HttpClient et RxJS conviennent aux mutations et aux orchestrations explicites. Vérifiez l'API de la version installée.",
          example:
            'Un ID de produit signal alimente une lecture réactive ; une sauvegarde POST reste une action explicite qui traite le résultat.',
          deepDive:
            "L'annulation de la lecture précédente ne garantit pas le rollback serveur. N'utilisez pas httpResource comme mécanisme automatique de POST.",
        },
        {
          id: 'ng-6',
          question:
            'Comment sécuriser un intercepteur HTTP Angular et gérer le renouvellement des jetons ?',
          i18n: {
            en: {
              question: 'How do you secure an Angular HTTP interceptor and handle token refresh?',
            },
          },
          answer:
            "Un interceptor fonctionnel peut ajouter Authorization et traiter les erreurs HTTP. Il doit limiter le jeton aux URLs de confiance (origine exacte, chemin autorisé). En cas de 401, mutualisez un refresh si le contrat l'autorise, excluez l'endpoint de refresh et bornez la relance. Une erreur persistante doit terminer le flux proprement.",
          code: "export const authInterceptor: HttpInterceptorFn = (req, next) => {\n  const api = inject(API_BASE_URL);\n  let target: URL;\n  try { target = new URL(req.url); }\n  catch { return next(req); } // URL API absolue explicite\n  const allowed = new URL(api);\n  if (target.origin !== allowed.origin ||\n      !target.pathname.startsWith('/api/')) return next(req);\n  // Exclure les endpoints login/refresh selon le contrat.\n  if (['/api/auth/login', '/api/auth/refresh'].includes(target.pathname)) {\n    return next(req);\n  }\n  const token = inject(AuthService).accessToken();\n  return next(token ? req.clone({\n    setHeaders: { Authorization: 'Bearer ' + token }\n  }) : req);\n};",
          language: 'typescript',
          deepDive:
            "Testez les deux origines, le refresh concurrent et la récursion. Un HttpContextToken peut déclarer une exemption, mais ne remplace pas l'allowlist.",
          example:
            "Une requête interne reçoit le token ; une requête CDN ou domaine ressemblant n'en reçoit pas.",
        },
        {
          id: 'ng-v3-tests',
          question: 'Comment tester un composant, un service HTTP et une navigation Angular ?',
          i18n: {
            en: {
              question: 'How do you test an Angular component, HTTP service, and navigation?',
            },
          },
          answer:
            'TestBed crée le contexte d’injection et le composant. Testez le DOM et les interactions observables, avec les component harnesses pour Angular Material. HttpTestingController inspecte la méthode et l’URL, puis simule le résultat ; un test de route peut utiliser RouterTestingHarness.',
          example:
            "Une recherche affiche le chargement, puis la réponse simulée et l'état d'erreur ; aucun appel réel ne part.",
          deepDive:
            "Vérifiez les requêtes inattendues avec verify. Testez l'intercepteur d'auth sur origine autorisée et externe, sans dépendre de l'implémentation privée.",
        },
        {
          id: 'ng-v3-ssr',
          question: 'Quelle différence entre CSR, SSR, prerendering et hydration en Angular ?',
          i18n: {
            en: {
              question:
                'What is the difference between CSR, SSR, prerendering, and hydration in Angular?',
            },
          },
          answer:
            "CSR rend dans le navigateur ; SSR produit le HTML lors de la requête ; le prerender construit le HTML à l'avance. Hydration réutilise le DOM serveur pour activer Angular côté client. Le bon choix dépend du caractère public/dynamique, du cache et des besoins d'authentification.",
          example:
            'Un catalogue public peut être pré-rendu ; un écran personnel reste client ou rendu serveur avec isolation adaptée.',
          deepDive:
            "Ne lisez pas window/document directement pendant SSR. Assurez que le HTML serveur et le premier état client correspondent ; vérifiez l'absence de fuite de données entre utilisateurs.",
        },
        {
          id: 'perf-6',
          question:
            "Quels sont les principaux leviers pour optimiser les temps de chargement et les Core Web Vitals d'une SPA ?",
          i18n: {
            en: {
              question:
                'What are the main levers to optimize load time and Core Web Vitals in a SPA?',
            },
          },
          answer:
            'Mesurez LCP, INP et CLS au 75e percentile des visites réelles ; les seuils bons sont respectivement ≤2,5 s, ≤200 ms et ≤0,1. Identifiez le chemin de rendu, le JavaScript initial et les longues tâches. Optimisez selon les traces : route lazy, images, stabilité de layout, SSR/prerender si pertinent.',
          deepDive:
            "Un squelette ne prouve pas une amélioration LCP. Comparez les mêmes profils laboratoire et, si disponibles, les données terrain ; mesurez aussi l'interactivité et le poids réseau.",
          example:
            "Un LCP dépendant d'un fetch catalogue et du JavaScript initial peut bénéficier du prerender de contenu public.",
        },
        {
          id: 'ng-v4-derived-state',
          question:
            'Un filtre de recherche et une liste sont synchronisés par deux effects : comment simplifier l’état ?',
          i18n: {
            en: {
              question:
                'A search filter and list are synchronized using two effects: how do you simplify the state?',
            },
          },
          answer:
            'Conservez seulement les sources modifiables (liste et filtre). Dérivez la liste filtrée avec computed, qui suit ses dépendances et mémorise le résultat. Évitez de copier un état calculable dans un second signal via effect.',
          example:
            'Changer le filtre ou remplacer la liste recalcule visibleItems sans synchronisation manuelle.',
          deepDive:
            'Si la source devient une API, l’annulation des lectures obsolètes et l’état de chargement appartiennent au flux de lecture. Ne supposez pas qu’un objet muté en place déclenche une notification.',
          language: 'typescript',
          code: "readonly items = signal<string[]>(['Paris', 'Rabat', 'Lyon']);\nreadonly query = signal('');\nreadonly visibleItems = computed(() => {\n  const q = this.query().trim().toLowerCase();\n  return this.items().filter(item => item.toLowerCase().includes(q));\n});",
        },
      ],
    },
  ],
};
