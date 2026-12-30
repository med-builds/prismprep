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
            "## Suivre l'ordre des files de travail\n\nUne tâche de script commence ; les instructions synchrones affichent A puis D. La continuation de la Promise résolue est une microtâche. Avant de traiter la prochaine tâche, l'exécution effectue les checkpoints de microtâches prévus, ce qui affiche B. Le timer éligible s'exécute ensuite dans une autre tâche, affichant C. Un `setTimeout(0)` ne signifie pas zéro milliseconde ni priorité supérieure au rendu.\n\n```typescript\nconsole.log('A');\nPromise.resolve().then(() => console.log('B'));\nsetTimeout(() => console.log('C'), 0);\nconsole.log('D'); // ordre global: A D B C\n```\n\nUne longue tâche de calcul bloque les interactions et peut retarder le rendu. Une chaîne qui programme continuellement de nouvelles microtâches peut aussi affamer les tâches suivantes. Découper un traitement selon un budget ou déporter le calcul dans un Web Worker peut aider ; une Promise seule ne rend pas le calcul CPU non bloquant. Dans Angular, observez les traces de longues tâches, non uniquement de change detection. Les spécificités de l'event loop Node.js doivent être étudiées séparément.\n\n[Référence](https://html.spec.whatwg.org/multipage/webappapis.html)",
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
            "## Rendre les états invalides difficiles à représenter\n\nAu lieu de `loading: boolean`, `items?: Item[]`, `error?: string`, définissez une union avec `kind: 'loading' | 'success' | 'error'`. Les propriétés de chaque variante sont obligatoires exactement dans cette variante. TypeScript réduit le type à partir d'une condition sur le discriminant ; le compilateur peut signaler un accès à `items` avant succès. Un `default` qui assigne l'état restant à `never` détecte l'ajout d'une variante non traitée.\n\nUne assertion `value as State` n'effectue aucune validation à l'exécution. Une réponse réseau doit être reçue en `unknown` ou vérifiée selon un schéma, puis convertie vers le type interne. Une fonction de garde doit contrôler réellement toutes les propriétés sur lesquelles le type garanti repose.\n\n**Cas :** ajoutez `kind: 'empty'` à l'union et observez le diagnostic d'exhaustivité. Traitez ce cas dans le template plutôt que créer un faux résultat `success` avec `null`. Les types décrivent un contrat de compilation, pas une permission ni la validité des données venant du serveur.\n\n[Référence](https://www.typescriptlang.org/docs/handbook/2/narrowing)",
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
            "## À la frontière réseau, le type n'est pas une preuve\n\n`http.get<Profile>()` fournit au compilateur le type attendu, mais HttpClient ne vérifie pas automatiquement que le corps JSON le respecte. Si le serveur renvoie `{name:null}`, un appel à `profile.name.trim()` peut échouer malgré un build vert. Recevez `unknown`, contrôlez objet non null, présence des champs et types utiles, puis retournez une valeur interne ou un état d'erreur.\n\nPour quelques champs, une garde explicite peut suffire. Pour un contrat volumineux imbriqué, choisissez une validation de schéma centralisée plutôt que des assertions répétées `as`. Distinguez champ optionnel autorisé, valeur nullable prévue et donnée invalide ; une valeur de repli vide ne doit pas masquer une réponse métier incorrecte.\n\nTestez une réponse conforme, un champ manquant, un type incorrect, `null` et un tableau inattendu. Renvoyez un message utilisateur exploitable et journalisez les détails avec précaution. Les permissions demeurent contrôlées côté serveur, quels que soient les types du frontend.\n\n[Référence](https://www.typescriptlang.org/docs/handbook/2/narrowing)",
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
            "## Découper selon les changements réels\n\nUne page de commandes charge les données, choisit les filtres et coordonne navigation et sauvegarde. Un composant `OrderList` reçoit les commandes par `input.required`, expose un événement `selected` et affiche son état. Il ne refait pas la requête du parent et ne possède pas une deuxième copie de l'état. Un `computed` peut dériver les informations purement visuelles du contrat d'entrée.\n\nUn composant réutilisable n'a pas besoin de connaître la route, l'authentification ni le repository. Un service se justifie pour le chargement ou l'état partagé ; une interface générique à dix paramètres juste pour anticiper un besoin futur rend l'API plus difficile à comprendre. Gardez les décisions d'autorisation dans leur frontière réelle.\n\n**Évaluation :** simulez la même liste avec données, chargement, erreur et vide. Remplacez la page parent dans un second contexte : le composant n'exige-t-il que les inputs et events annoncés ? Découpez après avoir repéré une responsabilité ou un motif répété, pas d'après un nombre arbitraire de lignes.\n\n[Référence](https://angular.dev/guide/signals)",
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
            '## Choisir le sens de circulation des données\n\n`{{ name() }}` affiche une valeur textuelle ; `[disabled]="saving()"` attribue une propriété booléenne du bouton ; `(click)="save()"` exécute une action en réponse à un événement. Un binding bidirectionnel est un raccourci pour une entrée et un événement de changement compatibles. Pour un composant personnalisé, `model()` peut déclarer une valeur modifiable et son output de changement ; elle ne doit pas remplacer toutes les entrées en lecture seule.\n\n```html\n<input [value]="query()" (input)="onQueryInput($event)">\n<button [disabled]="saving()" (click)="save()">Enregistrer</button>\n```\n\nLe gestionnaire valide le type réel de la cible d\'événement ; pour un formulaire complexe, utilisez le système de formulaires plutôt que réécrire tous les bindings manuellement. Les attributs ARIA qui n\'existent pas comme propriétés DOM peuvent nécessiter `[attr.aria-label]`. Ne concaténez pas du HTML non fiable pour présenter une valeur utilisateur : préférez les bindings sûrs du framework et la sanitisation appropriée.\n\n[Référence](https://angular.dev/guide/signals)',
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
            "## La visibilité d'un service dépend de son injecteur\n\nAngular cherche d'abord dans la hiérarchie des injecteurs d'éléments puis, si nécessaire, dans celle des injecteurs d'environnement. `providedIn: 'root'` rend normalement le service partagé à l'échelle de l'application ; `providers: [EditorStore]` dans un composant crée un store pour cette instance et ses descendants concernés. Deux éditeurs peuvent ainsi garder des brouillons indépendants. Ce choix affecte cycle de vie, mémoire et partage, pas simplement la syntaxe de DI.\n\nPour une configuration sans classe, utilisez un `InjectionToken` avec un provider explicite. `inject()` doit être exécuté dans un contexte d'injection valide (initialiseur de champ, constructeur, factory ou contexte explicitement fourni) ; dans un callback arbitraire plus tard, capturez le service en amont. `self`, `skipSelf` et `optional` expriment des règles précises, mais ne doivent pas masquer une dépendance obligatoire mal enregistrée.\n\nTestez qu'une instance locale est réellement détruite lorsque le composant disparaît et qu'une instance partagée ne conserve pas par erreur des données d'un compte précédent.\n\n[Référence](https://angular.dev/guide/di/hierarchical-dependency-injection)",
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
            "## Source d'état, dérivation et effets\n\nUn writable signal représente une source modifiable ; `computed` calcule automatiquement une valeur dérivée, en suivant les signaux réellement lus. Par exemple `filteredOrders = computed(() => orders().filter(...))` évite une liste filtrée synchronisée manuellement. Une `linkedSignal` est utile lorsqu'un état doit pouvoir être modifié tout en restant lié à une source, comme une sélection qui doit rester valide après un rechargement. `effect` est réservé aux interactions avec une API externe ou un effet de bord, pas au calcul ordinaire.\n\nLe tracking est dynamique : si une branche conditionnelle ne lit plus un signal, elle ne dépend plus de lui pour ce calcul. Les valeurs d'objets mutées en place ne provoquent pas automatiquement une notification ; publiez une nouvelle valeur lorsque le contenu change. Les signaux n'annulent pas tous les besoins des observables (HTTP, flux d'événements et composition asynchrone).\n\nAvec des composants standalone, importez précisément les directives, pipes et composants utilisés. Ne dupliquez pas un store global dans chaque composant ; adoptez une seule source d'autorité cohérente et testez les transitions d'état.\n\n[Référence](https://angular.dev/guide/signals)",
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
            'OnPush, stratégie par défaut depuis Angular 22, évite de vérifier les sous-arbres inchangés. Nouveau input, événement du sous-arbre, signal lu dans le template, AsyncPipe ou markForCheck peuvent notifier Angular. Zoneless, par défaut depuis v21, planifie ces vérifications sans dépendre de Zone.js.',
          deepDive:
            "## Quand le template se rafraîchit-il ?\n\nOnPush permet d'éviter des vérifications de sous-arbres lorsqu'aucune notification pertinente ne les concerne. Un nouvel input, un événement géré dans la vue, une lecture de signal qui change, AsyncPipe ou `markForCheck` peuvent informer Angular. En zoneless, le framework s'appuie sur ces notifications plutôt que sur le déclenchement général par Zone.js. OnPush ne veut pas dire que le composant ne sera vérifié qu'une fois ; les ancêtres et les sous-arbres concernés peuvent être visités.\n\nSi un parent transmet un tableau et fait seulement `items.push(newItem)`, la référence d'entrée reste la même et aucun signal ne publie de valeur. Une nouvelle référence (`items.update(old => [...old, newItem])`) exprime le changement. Les versions modernes ont fait évoluer les valeurs par défaut de zoneless/OnPush ; vérifiez celle de votre projet au lieu d'imposer une ancienne configuration.\n\nProfilez une interaction réelle avant de micro-optimiser. Un template avec beaucoup de calculs coûteux peut rester lent même sous OnPush. Déplacez les dérivations pertinentes dans `computed` et gardez les clés `track` stables pour éviter de recréer inutilement les éléments.\n\n[Référence](https://angular.dev/best-practices/skipping-subtrees)",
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
          question: 'Comment utiliser @if, @for et @defer dans les templates Angular ?',
          i18n: { en: { question: 'How do you use @if, @for and @defer in Angular templates?' } },
          answer:
            '@if conditionne l’affichage ; @for parcourt une collection et associe chaque ligne à une clé track ; @switch sélectionne une variante. @defer diffère le chargement de dépendances éligibles jusqu’à un déclencheur (viewport, interaction…). Les blocs placeholder/loading/error permettent de représenter les états.',
          code: '@defer (on viewport) {\n  <app-analytics-chart [data]="stats()" />\n} @placeholder (minimum 200ms) {\n  <div class="chart-skeleton"></div>\n}',
          language: 'html',
          deepDive:
            "## Identité des lignes et chargement différé\n\n`@for (item of items(); track item.id)` associe les nœuds DOM aux mêmes identités lorsque les données sont triées ou remplacées. Utiliser `$index` pour une liste évolutive peut déplacer l'état du DOM (focus, saisie) vers une autre ligne. Une clé changeante ou dupliquée oblige Angular à résoudre une correspondance ambiguë. Pour une liste statique, l'index peut être suffisant.\n\n`@if` conditionne le rendu d'un bloc ; `@defer` peut séparer des dépendances éligibles dans un morceau JavaScript chargé plus tard, avec déclencheur et états placeholder/loading/error. Une dépendance référencée avec empressement dans le même fichier n'est pas forcément déchargeable. Une requête HTTP lancée trop tôt dans un service reste lancée tôt malgré un template différé.\n\n**Scénario :** reportez un graphique secondaire sous la ligne de flottaison et réservez son espace pour éviter un décalage. Ne différez pas le titre ou la première action essentielle. Testez le parcours avec réseau lent, navigation au clavier et erreur de chargement.\n\n[Référence](https://angular.dev/guide/templates/control-flow)",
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
            'Template-driven forms convient aux formulaires simples ; Reactive Forms offre un modèle explicite et typé (FormControl, FormGroup, FormArray). Signal Forms, stable depuis Angular 22, lie un signal modèle à un schéma de validation et des FieldTree. Le choix dépend de la version, des contrôles existants et de la complexité, pas de la nouveauté.',
          code: "// Fragment de composant : signal, form, required et email importés.\nreadonly model = signal({ email: '', password: '' });\nreadonly loginForm = form(this.model, (schema) => {\n  required(schema.email, { message: 'Email requis' });\n  email(schema.email, { message: 'Format invalide' });\n  required(schema.password, { message: 'Mot de passe requis' });\n});",
          language: 'typescript',
          deepDive:
            "## Validation, soumission et gestion d'état\n\nLes formulaires réactifs représentent des contrôles typés et une structure explicite (FormGroup/FormArray). Les template-driven forms peuvent suffire à une petite saisie. Signal Forms associe un modèle signal à un schéma de champs (`form`, `FieldTree`, binding de champ) et expose des états réactifs. Son API et sa maturité doivent être vérifiées selon la version Angular installée, particulièrement lors d'une migration d'un formulaire existant.\n\nUne validation locale évite des allers-retours inutiles, mais le serveur doit encore contrôler les règles. Au submit, désactivez la répétition de l'action pendant l'appel, gardez la saisie lors d'une erreur réseau et associez les erreurs de champ à leurs contrôles. Un email syntaxiquement correct ne prouve ni l'identité ni l'existence du compte. Les validations asynchrones demandent une politique de déclenchement et de gestion de réponses périmées.\n\nTestez le formulaire vide, les valeurs invalides, une soumission valide et un rejet serveur. Le focus doit être accessible et les messages compréhensibles sans uniquement la couleur. Ne migrez pas un formulaire stable vers une nouvelle API uniquement pour le réécrire.\n\n[Référence](https://angular.dev/guide/forms)",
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
            'loadComponent charge un composant de route et loadChildren charge un ensemble de routes à la demande (sauf stratégie de préchargement adaptée). canActivate décide de l’activation ; canMatch peut faire essayer une autre route si false est renvoyé. Un guard organise la navigation mais ne protège jamais les données côté serveur.',
          code: "export const adminGuard: CanMatchFn = () => {\n  const auth = inject(AuthService);\n  return auth.isAdmin() ? true : inject(Router).createUrlTree(['/']);\n};",
          language: 'typescript',
          deepDive:
            "## Navigation, téléchargement et sécurité sont distincts\n\nUn `loadComponent` ou `loadChildren` permet le découpage du code. `canMatch` peut empêcher qu'une configuration de route corresponde et laisser le routeur examiner d'autres routes ; `canActivate` décide si l'activation doit se poursuivre. Pour rediriger, renvoyez un résultat de redirection (`UrlTree`, `RedirectCommand`) plutôt que déclencher une navigation incohérente depuis le guard.\n\nUne stratégie de préchargement peut télécharger des chunks avant la navigation. Le code distribué au navigateur n'est jamais une frontière de confidentialité, et un utilisateur peut appeler l'API directement même sans afficher la route. Vérifiez donc l'autorisation côté serveur pour chaque donnée/opération. Le guard peut améliorer l'expérience (éviter d'ouvrir un écran inaccessible), pas protéger seul.\n\n**Test :** visite directe d'une URL privée, connexion puis retour à la destination initiale, compte sans permission et appel HTTP direct refusé. Pour une route devenue invalide, affichez le résultat métier réel et évitez des boucles d'authentification. Un guard asynchrone nécessite un état de résolution plutôt qu'un rôle temporairement supposé.\n\n[Référence](https://angular.dev/guide/routing/route-guards)",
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
            'ngOnInit convient à l’initialisation et ngOnChanges aux changements d’inputs ; computed peut dériver un état sans recopier ces données. afterNextRender planifie du travail DOM après rendu côté navigateur dans un contexte d’injection. DestroyRef ou takeUntilDestroyed nettoient les ressources au moment de la destruction.',
          code: 'private readonly destroyRef = inject(DestroyRef);\n\nconstructor() {\n  afterNextRender(() => this.searchInput()?.nativeElement.focus());\n  this.stream$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(v => this.value.set(v));\n}',
          language: 'typescript',
          deepDive:
            "## Choisir le bon moment et nettoyer\n\nLe constructeur crée l'instance et offre un contexte d'injection ; `ngOnInit` sert à l'initialisation dépendant des entrées initiales. Une dérivation de signal comme un total n'a pas besoin de `ngOnChanges` manuel. Les hooks liés au contenu/vue ont des contrats distincts ; modifier un état contrôlé au mauvais moment peut produire des incohérences de vérification.\n\n`afterNextRender` programme un travail après un rendu navigateur, par exemple mesurer une zone ou placer le focus ; il ne s'exécute pas pendant SSR/prerender. Pour du DOM, utilisez les phases de lecture/écriture lorsque cela réduit l'alternance de mesures et mutations. Veillez à ce que l'élément ciblé existe réellement et n'imposez pas le focus sans raison.\n\n`DestroyRef` permet d'attacher un nettoyage au cycle de vie ; `takeUntilDestroyed` termine des subscriptions dans le contexte approprié. Un listener natif, un timer, un flux WebSocket ou un observer peuvent nécessiter leur propre fermeture. Testez ouvrir-fermer-réouvrir pour détecter les doubles appels, les callbacks tardifs et les ressources qui survivent à la vue.\n\n[Référence](https://angular.dev/guide/components/lifecycle)",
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
            "## Un message doit être utilisable sans voir la couleur\n\nChaque champ reçoit un label associé et une indication d'erreur textuelle. Une bordure rouge seule ne dit pas ce qui est invalide à une personne daltonienne ou au lecteur d'écran. Avec Angular Material, `mat-label` et `mat-error` fournissent les conventions de base, mais vérifiez l'association réelle et les messages annoncés : un custom control doit respecter son contrat d'accessibilité. `aria-invalid` indique l'état lorsque pertinent ; un message associé par `aria-describedby` donne la cause.\n\nAu submit invalide, aidez à trouver le premier problème (focus sur le premier contrôle invalide ou un résumé navigable). Ne déplacez pas le focus à chaque frappe et ne répétez pas la même annonce chaque milliseconde. Une erreur de réseau doit conserver la saisie et proposer de réessayer ; un rejet serveur par champ doit être distingué du transport.\n\nTestez clavier seul, zoom, contrastes et lecteur d'écran : label, erreur, ordre Tab, récupération et succès. Une conformité déduite d'un thème ou d'une bibliothèque seule est insuffisante ; le comportement complet est celui que l'utilisateur doit pouvoir accomplir.\n\n[Référence](https://www.w3.org/TR/WCAG22/)",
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
            "## Exécution et durée de vie\n\nUn Observable froid crée généralement une exécution par abonnement. Deux souscriptions à `http.get(...)` peuvent donc envoyer deux requêtes. Un flux partagé comme les événements d'un WebSocket peut produire des valeurs indépendamment de l'arrivée d'un abonné. Le caractère chaud/froid décrit cette relation entre source et abonnement ; il ne décrit pas à lui seul un cache durable.\n\n`shareReplay` peut partager et rejouer des valeurs selon ses paramètres et la durée de vie de la source. Un cache partagé entre sessions peut exposer des données périmées du compte précédent si son périmètre et son invalidation sont incorrects. Pour un usage template, AsyncPipe libère la subscription quand la vue est détruite ; pour un effet, utilisez un mécanisme de terminaison adapté à la durée de vie, comme `takeUntilDestroyed`.\n\nVérifiez le nombre réel de requêtes avec HttpTestingController et testez le démontage puis la réouverture d'un composant. Une désinscription peut annuler une lecture HTTP en cours côté client, mais ne constitue pas un rollback serveur ni une garantie de non-exécution distante.\n\n[Référence](https://rxjs.dev/guide/observable)",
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
            'switchMap désabonne le précédent flux interne ; concatMap les enchaîne ; mergeMap permet leur concurrence ; exhaustMap ignore de nouvelles entrées tant qu’un flux interne est actif. Les signals servent à dériver un état synchrone ; RxJS convient aux flux asynchrones dont l’ordre et la concurrence comptent.',
          deepDive:
            "## Opérateurs de composition et intentions métier\n\n| Intention | Opérateur | Risque à vérifier |\n|---|---|---|\n| Garder la recherche la plus récente | `switchMap` | une mutation ancienne peut avoir déjà eu lieu |\n| Traiter toutes les actions une à une | `concatMap` | la file peut grossir si la source est rapide |\n| Lancer plusieurs lectures indépendantes | `mergeMap` | l'ordre de fin n'est pas celui du départ |\n| Ignorer une répétition pendant l'action | `exhaustMap` | une nouvelle intention peut être perdue |\n\nLe choix dépend de ce qui doit arriver si une action A est en cours quand B survient, non de l'habitude de l'équipe. `switchMap` désabonne le précédent observable interne, sans garantir l'annulation d'un effet déjà exécuté par le serveur. Pour un paiement ou une création, l'idempotence serveur reste essentielle même avec exhaustMap.\n\nLes signaux conviennent à l'état synchrone dérivé ; RxJS convient à certaines séquences temporelles. Ne maintenez pas un Subject et un signal contenant la même information. Testez deux actions rapprochées, erreur d'un flux interne, désabonnement et ordre des résultats avec un scheduler ou backend contrôlé.\n\n[Référence](https://rxjs.dev/guide/operators)",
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
            'httpResource (stable depuis Angular 22) lance une lecture HTTP réactive et expose valeur, chargement, erreur et statut via des signals. Les paramètres réactifs déclenchent une nouvelle requête. HttpClient expose des observables froids et convient aux mutations et orchestrations explicites. Ne pilotez pas un POST non idempotent par une dépendance réactive.',
          example:
            'Un ID de produit signal alimente une lecture réactive ; une sauvegarde POST reste une action explicite qui traite le résultat.',
          deepDive:
            "## Lecture réactive versus commande\n\nUn `httpResource` dérive une requête d'inputs signal (par exemple id de produit). Quand cet id change, une nouvelle lecture est demandée ; les états de valeur, chargement et erreur sont exposés comme signaux. Utilisez les gardes de valeur prévues par l'API : lire une valeur en état d'erreur peut déclencher une exception. Vérifiez le comportement de la version Angular installée et les conditions d'activation de la requête si l'id manque.\n\nPour un POST de commande, l'intention vient d'une action explicite et ne doit pas se répéter parce qu'un signal dérivé change. HttpClient, une orchestration observable adaptée ou une méthode asynchrone claire conviennent aux mutations. Gérez la validation, le résultat et l'idempotence ; annuler une attente de réponse ne revient pas à annuler une mutation serveur.\n\nTestez sélectionner A puis B rapidement : une réponse tardive de A ne doit pas remplacer B. Testez erreur, retry et absence d'identifiant. Évitez de multiplier effects et subscriptions pour copier `resource.value()` vers un deuxième état, sauf besoin d'édition indépendante clairement défini.\n\n[Référence](https://angular.dev/guide/http/http-resource)",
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
            'Un intercepteur fonctionnel peut ajouter Authorization seulement vers une origine et un chemin approuvés. Pour traiter 401, mutualisez un refresh si le serveur le permet, excluez l’endpoint de refresh et bornez la relance ; utilisez la même intention pour une mutation. Le fragment illustre seulement l’ajout contrôlé du token.',
          code: "// Fragment : API_BASE_URL désigne une origine HTTPS approuvée.\n// Contrat : tous les endpoints authentifiés sont sous /api/.\nexport const authInterceptor: HttpInterceptorFn = (req, next) => {\n  const api = new URL(inject(API_BASE_URL));\n  let target: URL;\n  try { target = new URL(req.url); }\n  catch { return next(req); } // URL API absolue explicite\n  if (target.origin !== api.origin || target.protocol !== 'https:' ||\n      !target.pathname.startsWith('/api/')) return next(req);\n  if (['/api/auth/login', '/api/auth/refresh'].includes(target.pathname)) {\n    return next(req);\n  }\n  const token = inject(AuthService).accessToken();\n  return next(token ? req.clone({\n    setHeaders: { Authorization: 'Bearer ' + token }\n  }) : req);\n};",
          language: 'typescript',
          deepDive:
            "## Le jeton ne doit voyager qu'au bon serveur\n\nUn intercepteur fonctionnel transforme la requête clonée avant son passage au prochain handler. Avant d'ajouter Authorization, vérifiez une origine exacte (schéma, host et port), un périmètre de chemin autorisé et le contrat de l'API. Une comparaison `startsWith('https://api.example')` est insuffisante : elle pourrait accepter un domaine ressemblant. Prévoyez explicitement le cas des URLs relatives selon l'application ; une exemption HttpContext est utile mais ne remplace pas l'allowlist.\n\nNe joignez pas le token aux endpoints publics d'un CDN, ni au renouvellement s'il ne doit pas le recevoir. Si le contrat prévoit un refresh en cas de 401, mutualisez une seule tentative concurrente et bornez la relance par requête ; un 403 n'est habituellement pas un token expiré. Sur refresh impossible, revenez à une session non authentifiée ou à une erreur explicite. Un intercepteur d'envoi n'est pas une mise en œuvre complète de refresh.\n\nTestez origine exacte et domaine trompeur, redirection selon la politique du client, absence de token, échec répété et deux 401 simultanés. L'API doit encore vérifier issuer, audience et droits, indépendamment du comportement du navigateur.\n\n[Référence](https://angular.dev/guide/http/interceptors)",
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
            'Pour une recherche, simulez la réponse HTTP avec HttpTestingController.flush : vérifiez séparément le chargement puis les résultats, et dans un autre test une réponse d’erreur. verify() détecte les requêtes inattendues encore ouvertes.',
          deepDive:
            "## Vérifier des comportements observables\n\nPour un composant de recherche, simulez la saisie, observez l'état de chargement, fournissez la réponse et vérifiez le DOM. Un test du rendu doit couvrir aussi le vide et l'erreur, ainsi que l'accessibilité des interactions essentielles. Les component harnesses de Angular Material évitent de dépendre de classes CSS internes. Un test de logique sans DOM peut suffire pour un calcul pur.\n\nAvec `provideHttpClient()` avant `provideHttpClientTesting()`, HttpTestingController capture les requêtes. Vérifiez méthode, URL, paramètres, headers pertinents, simulez réponse/erreur avec `flush`, puis appelez `verify()` pour détecter les demandes inattendues. Un mock du repository ne prouve pas qu'un intercepteur protège correctement l'envoi du token.\n\nPour la navigation, RouterTestingHarness permet de tester une vraie configuration de routes et des redirections. Testez changement de route pendant une lecture et une réponse tardive ; la vue ne doit pas afficher les données de l'ancien identifiant. Favorisez les assertions sur le résultat public, pas sur le nombre de variables réactives internes.\n\n[Référence](https://angular.dev/guide/http/testing)",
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
            "## Choisir le mode de rendu par route\n\nCSR télécharge le code puis construit la vue dans le navigateur. SSR produit le HTML de chaque requête traitée côté serveur ; le prerender génère des pages au moment du build. L'hydratation rattache Angular au HTML serveur pour éviter de recréer inutilement le DOM. Une page publique de lecture est une candidate au prerender si la fraîcheur des données et la stratégie de rebuild sont maîtrisées ; un tableau personnel peut rester CSR ou être rendu serveur avec isolation correcte.\n\nLe serveur n'a pas les mêmes API que le navigateur. Évitez les accès directs à `window`, à des données locales ou à des mesures DOM pendant le rendu serveur ; exécutez le code navigateur dans le bon cycle de rendu. Le premier état client doit correspondre au HTML généré. Évitez de mettre en cache une réponse personnalisée pour d'autres utilisateurs, y compris via transfert d'état ou CDN.\n\nTestez navigation directe, HTML initial, titre, erreurs, hydratation sans mismatch et état après authentification. Comparez LCP et INP en conditions réelles ; SSR ne garantit pas que l'hydratation sera peu coûteuse. Utilisez le mode le plus simple qui satisfait les besoins de contenu et de confidentialité.\n\n[Référence](https://angular.dev/guide/ssr)",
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
            'Mesurez au 75e percentile Largest Contentful Paint (LCP : ≤2,5 s), Interaction to Next Paint (INP : ≤200 ms) et Cumulative Layout Shift (CLS : ≤0,1). Analysez le rendu, le JavaScript initial et les longues tâches avant de différer le code, optimiser images, réserver les dimensions ou choisir SSR/prerender.',
          deepDive:
            "## L'expérience mesurée, pas seulement la taille du JS\n\nLCP mesure le temps d'apparition du plus grand élément de contenu éligible, INP la réactivité des interactions sur la visite, CLS les décalages de mise en page. Les seuils de bonne expérience considérés au 75e percentile sont respectivement 2,5 s, 200 ms et 0,1. Un profil de laboratoire aide à diagnostiquer ; le terrain indique la distribution réelle multi-appareils et réseaux.\n\nPour un catalogue dont le titre attend JavaScript et un fetch, mesurez TTFB, découverte de la ressource, temps de téléchargement et délai de rendu. Prerender/SSR ou une stratégie de cache adaptée peuvent enlever un chemin critique ; diviser un script inutilement en centaines de chunks n'est pas une garantie. Les longues tâches JS et les recalculs DOM peuvent retarder INP. Réserver les dimensions des images et contenus différés aide à limiter CLS.\n\nRejouez le même parcours et le même profil avant/après, puis suivez p75 réel lorsque disponible. Un squelette affiché plus tôt ne prouve pas un LCP meilleur ; le bon élément doit s'afficher et l'utilisateur doit pouvoir agir.\n\n[Référence](https://web.dev/articles/vitals)",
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
            "## Supprimer un double état synchronisé\n\nUne liste `items` et une recherche `query` sont deux sources. Le résultat filtré est une fonction pure de ces sources : `filtered = computed(() => items().filter(item => item.name.toLowerCase().includes(query().trim().toLowerCase())))`. Un effect qui copie le résultat vers un signal supplémentaire introduit une mise à jour intermédiaire ; un deuxième effect qui tente de le corriger peut produire des cycles ou un affichage transitoire incohérent.\n\nSi la sélection peut changer librement et doit être remise à jour lorsque la liste change, une `linkedSignal` permet d'exprimer ce cas sans recopier l'état. Ne transformez pas une édition utilisateur indépendante en computed en lecture seule ; distinguez draft et valeur confirmée. Pour un flux HTTP réactif, utilisez la primitive adaptée au chargement, sans copier chaque résultat manuellement.\n\n**Test :** changer la requête, puis remplacer les items. Le résultat suit immédiatement la combinaison pertinente, sans subscription ni effet de bord. Ajoutez un seul effect pour un effet réel tel que la conservation d'une préférence locale, avec le bon scope de compte.\n\n[Référence](https://angular.dev/guide/signals)",
          language: 'typescript',
          code: "readonly items = signal<string[]>(['Paris', 'Rabat', 'Lyon']);\nreadonly query = signal('');\nreadonly visibleItems = computed(() => {\n  const q = this.query().trim().toLowerCase();\n  return this.items().filter(item => item.toLowerCase().includes(q));\n});",
        },
      ],
    },
  ],
};
