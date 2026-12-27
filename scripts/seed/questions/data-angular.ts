import type { InterviewCategory } from '@core/models/interview.models';

export const angularCategory: InterviewCategory = {
  id: 'angular',
  title: 'Angular',
  color: 'background: var(--mat-sys-error); color: var(--mat-sys-on-error)',
  description: 'Signals, OnPush/Zoneless, control flow, formulaires, routing et RxJS',
  i18n: {
    en: {
      title: 'Angular',
      description: 'Signals, OnPush/Zoneless, control flow, forms, routing, and RxJS',
    },
  },
  sections: [
    {
      id: 'ng-reactivity',
      title: 'Architecture & Réactivité (Signals)',
      i18n: { en: { title: 'Architecture & Reactivity (Signals)' } },
      questions: [
        {
          id: 'ng-12',
          question: 'Comment fonctionnent les Standalone Components et le modèle réactif par Signals dans Angular moderne ?',
          i18n: { en: { question: 'How do Standalone Components and the Signals reactivity model work in modern Angular?' } },
          answer:
            'Depuis Angular 19+, les composants sont **standalone par défaut** : ils déclarent directement leurs dépendances dans `imports`, ce qui supprime la lourdeur des `NgModule` et facilite le tree-shaking et le lazy loading au niveau du composant.\n\nCôté état, les **Signals** forment un graphe réactif synchrone et sans fuite d\'abonnement : `signal()` porte l\'état mutable, `computed()` dérive des valeurs mémoïsées paresseusement, `linkedSignal()` crée un état local réinitialisé quand une source change, et `effect()` synchronise un effet de bord (DOM, `localStorage`).',
          code: `readonly query = signal('');
readonly items = input.required<Item[]>();
readonly filtered = computed(() => {
  const q = this.query().trim().toLowerCase();
  return q ? this.items().filter(i => i.name.toLowerCase().includes(q)) : this.items();
});`,
          language: 'typescript',
          deepDive: `# Graphe de dépendances des Signals

## Pourquoi \`computed()\` est plus sûr qu'un \`effect()\`

Un \`computed()\` est paresseux (recalculé uniquement s'il est lu et qu'une dépendance a changé) et pur. Réservez \`effect()\` aux effets de bord externes (logging, synchro \`localStorage\`, appel d'API impérative DOM) ; si vous écrivez un \`effect()\` juste pour mettre à jour un autre signal, remplacez-le par \`computed()\` ou \`linkedSignal()\`.

## Entrées et requêtes en signals

Préférez \`input()\`, \`output()\`, \`model()\`, \`viewChild()\` et \`contentChild()\` aux anciens décorateurs : ils s'intègrent directement dans \`computed()\` sans implémenter \`ngOnChanges\`.`,
        },
        {
          id: 'ng-10',
          question: 'Comment fonctionne ChangeDetectionStrategy.OnPush et qu\'apporte le mode Zoneless ?',
          i18n: { en: { question: 'How does ChangeDetectionStrategy.OnPush work and what does Zoneless mode bring?' } },
          answer:
            'En stratégie par défaut avec `Zone.js`, n\'importe quel événement asynchrone (`setTimeout`, requête HTTP, mouvement souris) déclenche une vérification de tout l\'arbre de composants.\n\nAvec **`OnPush`**, un composant n\'est vérifié que si une référence `input()` change, un événement de son template se déclenche, un pipe `async` émet ou un **Signal lu dans le template** est modifié. En mode **Zoneless**, Angular supprime totalement `Zone.js` (bundle plus léger, stack traces propres, aucune détection superflue) et planifie la mise à jour ciblée directement à partir des notifications de Signals et d\'événements.',
          deepDive: `# Du modèle Zone.js au rendu ciblé par Signals

## Granularité du rafraîchissement

Quand un signal lu dans un template \`OnPush\` change, Angular marque uniquement le composant consommateur comme sale (et ses ancêtres en traversée) sans re-vérifier les sous-arbres frères inchangés.

## Ce qui casse en \`OnPush\` / Zoneless

Muter un tableau ou un objet en place (\`this.items.push(x)\`) sans mettre à jour le signal (\`this.items.update(list => [...list, x])\`) ne déclenche pas de mise à jour. Travaillez toujours avec des mises à jour immuables.`,
        },
        {
          id: 'ng-8',
          question: 'Quels hooks de cycle de vie et primitives de rendu (afterNextRender, DestroyRef) utilisez-vous aujourd\'hui ?',
          i18n: { en: { question: 'Which lifecycle hooks and render primitives (afterNextRender, DestroyRef) do you use today?' } },
          answer:
            'Avec les inputs en signals, `ngOnChanges` et `ngOnInit` deviennent souvent superflus au profit de `computed()` et `effect()`.\n\nDeux primitives modernes remplacent les anciens réflexes : **`afterNextRender()`** (et `afterRenderEffect()`) pour manipuler le DOM après le rendu (focus, mesure d\'élément, intégration d\'une lib tierce) de façon compatible SSR, et **`DestroyRef`** (`inject(DestroyRef).onDestroy(...)` ou l\'opérateur `takeUntilDestroyed()`) pour nettoyer timers, observers et abonnements RxJS sans implémenter `OnDestroy`.',
          code: `private readonly destroyRef = inject(DestroyRef);

constructor() {
  afterNextRender(() => this.searchInput()?.nativeElement.focus());
  this.stream$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(v => this.value.set(v));
}`,
          language: 'typescript',
          deepDive: `# Remplacer les anciens hooks

| Ancien réflexe | Alternative moderne |
|---|---|
| \`ngOnChanges\` pour dériver une valeur | \`computed()\` |
| \`ngAfterViewInit\` + \`setTimeout(..., 0)\` | \`afterNextRender()\` |
| \`Subject + takeUntil + ngOnDestroy\` | \`takeUntilDestroyed()\` / \`DestroyRef\` |`,
        },
      ],
    },
    {
      id: 'ng-templates-routing',
      title: 'Templates, Formulaires & Routing',
      i18n: { en: { title: 'Templates, Forms & Routing' } },
      questions: [
        {
          id: 'ng-2',
          question: 'Qu\'apportent le nouveau control flow (@if, @for, @defer) et le data binding moderne ?',
          i18n: { en: { question: 'What do built-in control flow (@if, @for, @defer) and modern data binding improve?' } },
          answer:
            'Le control flow intégré (`@if`, `@for`, `@switch`) remplace `*ngIf` / `*ngFor` sans rien importer (`CommonModule` devient inutile). `@for` impose une expression **`track`** obligatoire, ce qui évite de détruire et recréer les nœuds DOM lors des mises à jour de liste, et offre un bloc `@empty` natif.\n\n**`@defer`** permet de charger paresseusement un bloc lourd de template (graphique, éditeur) uniquement à l\'entrée dans le viewport (`on viewport`) ou à l\'interaction (`on interaction`), avec des états `@placeholder` et `@loading` intégrés.',
          code: `@defer (on viewport) {
  <app-analytics-chart [data]="stats()" />
} @placeholder (minimum 200ms) {
  <div class="chart-skeleton"></div>
}`,
          language: 'html',
          deepDive: `# Optimisation de rendu avec \`track\` et \`@defer\`

## Choisir la bonne clé \`track\`

Utilisez toujours un identifiant stable (\`track item.id\`). N'utilisez \`track $index\` que pour des listes statiques jamais réordonnées ni filtrées, sinon Angular réutilise les instances de composants sur les mauvaises données.

## \`model()\` pour le two-way binding

\`readonly value = model('')\` génère automatiquement la paire \`[value]\` / \`(valueChange)\` compatible avec \`[(value)]\`, sans déclarer séparément \`input()\` et \`output()\`.`,
        },
        {
          id: 'ng-9',
          question: 'Comment choisir entre Reactive Forms, Template-driven Forms et Signal Forms ?',
          i18n: { en: { question: 'How do you choose between Reactive Forms, Template-driven Forms, and Signal Forms?' } },
          answer:
            '- **Template-driven (`ngModel`)** : rapide pour un formulaire trivial de 1 à 2 champs, mais logique dispersée dans le HTML et peu typée.\n- **Reactive Forms (`FormGroup` / `FormBuilder`)** : mature, fortement typé depuis Angular 14, adapté aux formulaires dynamiques complexes (`FormArray`), validations croisées et tests unitaires.\n- **Signal Forms (`@angular/forms/signals`)** : approche moderne orientée Signals qui relie directement un modèle signal à un schéma de validation déclaratif (`form()`, `required()`, `submit()`) avec moins de boilerplate et une réactivité fine.',
          code: `readonly model = signal({ email: '', password: '' });
readonly loginForm = form(this.model, (schema) => {
  required(schema.email, { message: 'Email requis' });
  email(schema.email, { message: 'Format invalide' });
});`,
          language: 'typescript',
          deepDive: `# Validation et accessibilité des formulaires

## Affichage des erreurs sans frustrer l'utilisateur

Affichez les messages \`<mat-error>\` uniquement lorsque le champ est \`touched()\` (après perte de focus ou tentative de soumission) et ajoutez \`novalidate\` sur \`<form>\` afin d'éviter que les bulles natives du navigateur ne court-circuitent la validation applicative.`,
        },
        {
          id: 'ng-4',
          question: 'Comment fonctionnent le lazy loading, les Guards fonctionnels et withComponentInputBinding() ?',
          i18n: { en: { question: 'How do lazy loading, functional Guards, and withComponentInputBinding() work?' } },
          answer:
            'Le **lazy loading** découpe l\'application en chunks chargés à la demande via `loadComponent` ou `loadChildren` dans la configuration de routes, réduisant la taille du bundle initial.\n\nLes **guards fonctionnels** (`canActivate`, `canMatch`) sont de simples fonctions utilisant `inject()` : `canMatch` empêche même le téléchargement du chunk admin pour un utilisateur non autorisé. Avec **`withComponentInputBinding()`**, le routeur lie directement les paramètres de route (`:id`) et query params (`?q=`) aux `input()` du composant, supprimant le boilerplate `ActivatedRoute`.',
          code: `export const adminGuard: CanMatchFn = () => {
  const auth = inject(AuthService);
  return auth.isAdmin() ? true : inject(Router).createUrlTree(['/']);
};`,
          language: 'typescript',
          deepDive: `# \`canActivate\` vs \`canMatch\`

- **\`canActivate\`** charge d'abord le module/composant lazy, puis autorise ou redirige.
- **\`canMatch\`** évalue l'accès avant de matcher la route : si elle retourne \`false\`, le bundle protégé n'est même pas téléchargé et le routeur peut passer à la route suivante.`,
        },
      ],
    },
    {
      id: 'ng-di-rxjs-perf',
      title: 'DI, RxJS & Performance Frontend',
      i18n: { en: { title: 'DI, RxJS & Frontend Performance' } },
      questions: [
        {
          id: 'ng-13',
          question: 'Comment fonctionne l\'injection de dépendances hiérarchique et le rôle d\'inject() ?',
          i18n: { en: { question: 'How does hierarchical Dependency Injection work and what is the role of inject()?' } },
          answer:
            'Angular résout les dépendances en remontant deux hiérarchies d\'injecteurs : d\'abord l\'**ElementInjector** (composants ancêtres), puis l\'**EnvironmentInjector** (route, puis racine `providedIn: \'root\'`). Fournir un service dans `providers` d\'un composant crée une instance isolée pour ce sous-arbre et détruite avec lui.\n\nLa fonction **`inject()`** remplace l\'injection par constructeur : elle fonctionne dans les fonctions (guards, interceptors, helpers réutilisables), préserve l\'inférence TypeScript et évite de propager les dépendances dans les constructeurs d\'héritage.',
          deepDive: `# Modificateurs de résolution et InjectionToken

- \`inject(Token, { optional: true })\` : renvoie \`null\` si absent.
- \`inject(Token, { self: true })\` / \`skipSelf: true\` : contrôle précisément l'étage de l'arbre où chercher le service.
- \`InjectionToken<T>\` : indispensable pour injecter une configuration, une interface ou une valeur primitive non représentée par une classe.`,
        },
        {
          id: 'ng-11',
          question: 'Quand utiliser switchMap, mergeMap, concatMap ou exhaustMap en RxJS (et comment l\'articuler avec les Signals) ?',
          i18n: { en: { question: 'When should you use switchMap, mergeMap, concatMap, or exhaustMap in RxJS, and how do they pair with Signals?' } },
          answer:
            'Les quatre opérateurs d\'aplatissement gèrent les requêtes asynchrones concurrentes selon des règles précises :\n\n- **`switchMap`** : annule la requête précédente (recherche en temps réel, changement d\'onglet).\n- **`exhaustMap`** : ignore les nouveaux déclenchements tant que l\'appel en cours n\'est pas terminé (bouton de paiement ou soumission de formulaire).\n- **`concatMap`** : exécute séquentiellement en respectant l\'ordre (sauvegardes ordonnées).\n- **`mergeMap`** : exécute en parallèle sans ordre garanti.\n\nDans Angular moderne, utilisez les **Signals** pour l\'état synchrone et l\'UI, et **RxJS** pour les flux d\'événements asynchrones complexes, reliés par `toSignal()` et `toObservable()`.',
          deepDive: `# Observables vs Promises

Une **Promise** résout une seule valeur et n'est pas annulable nativement. Un **Observable** émet 0 à N valeurs dans le temps, est paresseux jusqu'à l'abonnement et **annulable** : c'est ce qui permet à \`switchMap\` d'abandonner une requête HTTP obsolète et d'éviter les *race conditions* où une réponse ancienne écrase une réponse plus récente.`,
        },
        {
          id: 'ng-6',
          question: 'Comment implémenter un HTTP Interceptor fonctionnel (authentification, refresh token, gestion d\'erreurs) ?',
          i18n: { en: { question: 'How do you implement a functional HTTP Interceptor for auth headers, token refresh, and error handling?' } },
          answer:
            'Un `HttpInterceptorFn` intercepte toutes les requêtes `HttpClient` dans l\'ordre où il est enregistré dans `provideHttpClient(withInterceptors([...]))`. Les requêtes `HttpRequest` étant immuables, on les clone (`req.clone(...)`) pour injecter un header `Authorization: Bearer ...` ou un identifiant de corrélation.\n\nSur une erreur `401`, on peut rafraîchir le token une seule fois en mutualisant la requête de refresh (via `shareReplay(1)`) pour éviter que 5 appels parallèles expirés ne lancent 5 refresh simultanés.',
          code: `export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).accessToken();
  const authed = token ? req.clone({ setHeaders: { Authorization: \`Bearer \${token}\` } }) : req;
  return next(authed);
};`,
          language: 'typescript',
          deepDive: `# Ordre d'exécution et \`HttpContext\`

Les interceptors s'exécutent dans l'ordre du tableau à l'aller et en ordre inverse au retour de la réponse. Pour exempter une route publique (ex. \`/auth/login\`) d'un interceptor sans tester l'URL par regex, attachez un \`HttpContextToken<boolean>\` sur l'appel \`HttpClient\`.`,
        },
        {
          id: 'perf-6',
          question: 'Quels sont les principaux leviers pour optimiser les temps de chargement et les Core Web Vitals d\'une SPA ?',
          i18n: { en: { question: 'What are the main levers to optimize load time and Core Web Vitals in a SPA?' } },
          answer:
            'Les trois métriques **Core Web Vitals** guident les priorités :\n\n- **LCP** (*Largest Contentful Paint* < 2,5 s) : réduire le JS initial (lazy loading des routes, `@defer`), servir les images en AVIF/WebP avec `NgOptimizedImage` et `priority` sur l\'image hero, activer Brotli et HTTP/2.\n- **INP** (*Interaction to Next Paint* < 200 ms) : découper les calculs lourds, utiliser `OnPush`/Signals et la virtualisation (`cdk-virtual-scroll-viewport`) pour les longues listes.\n- **CLS** (*Cumulative Layout Shift* < 0,1) : réserver les dimensions (`width`/`height`, `aspect-ratio`) des images, bannières et squelettes avant chargement.',
          deepDive: `# Audit et budgets de performance

## Budgets dans \`angular.json\`

Définissez des budgets stricts sur le bundle initial et les feuilles de style composants : la CI échoue automatiquement si un import maladroit (ex. toute une bibliothèque d'icônes ou \`moment.js\`) fait exploser la taille du bundle.

## Polices et rendu critique

Auto-hébergez les polices variables avec \`font-display: swap\` et évitez les chaînes de requêtes bloquantes (CSS externe lourd ou appels API en cascade avant le premier rendu).`,
        },
      ],
    },
  ],
};