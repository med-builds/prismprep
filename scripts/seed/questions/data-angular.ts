import type { InterviewCategory } from '@core/models/interview.models';

export const angularCategory: InterviewCategory = {
  "id": "angular",
  "title": "Angular",
  "color": "background: var(--color-error); color: white",
  "description": "Composants, services, routing",
  "sections": [
    {
      "id": "ng-fondamentaux",
      "title": "Fondamentaux",
      "questions": [
        {
          "id": "ng-1",
          "question": "Comment Angular structure-t-il une application web ?",
          "answer": "Angular organise l’interface en composants avec templates et styles. Les services et l’injection de dépendances permettent de partager des capacités sans coupler les composants. Le routing, les formulaires et le client HTTP fournissent des outils du framework pour les parcours courants. Je conçois des composants centrés sur l’interface et des données dérivées de l’état plutôt que dupliquer des valeurs entre plusieurs services.",
          "deepDive": "Les applications modernes privilégient les composants standalone. Le framework permet aussi le rendu serveur et la génération statique : il ne se limite pas aux SPA. La frontière des composants suit les responsabilités et la réutilisation réelle, pas une règle imposant un composant pour chaque élément HTML.\n\nSource : [Documentation de référence](https://angular.dev/guide/components)"
        },
        {
          "id": "ng-2",
          "question": "Comment distinguer interpolation, property binding et event binding ?",
          "answer": "L’interpolation affiche une valeur dans le template. Le property binding met une propriété DOM ou un input de composant à jour. L’event binding réagit aux événements de l’interface. Le two-way binding combine une entrée et une notification de changement pour un contrôle bidirectionnel. Les signaux lus dans un template notifient Angular lorsque leur valeur change.",
          "code": "import { Component, signal } from '@angular/core';\n@Component({\n  selector: 'app-example',\n  template: `<p>{{ count() }}</p>\n    <button (click)=\"count.update(increment)\">Ajouter</button>`\n})\nexport class Example {\n  readonly count = signal(0);\n  readonly increment = (n: number) => n + 1;\n}",
          "language": "typescript",
          "deepDive": "Pour afficher un nom, {{ name() }} lit le signal ; [disabled]=\"saving()\" contrôle le bouton ; (click)=\"save()\" appelle l’action. Pour les attributs qui n’ont pas de propriété DOM correspondante, utilisez attr.*, notamment selon le besoin ARIA. La logique complexe appartient à des fonctions ou à des computed, plutôt qu’à une expression répétée.\n\nSource : [Documentation de référence](https://angular.dev/guide/templates/binding)"
        },
        {
          "id": "ng-3",
          "question": "Quand extraire la logique d’un composant dans un service Angular ?",
          "answer": "Un service est utile si une responsabilité a son propre contrat, par exemple lire les données d’une API, gérer une session, ou partager un état entre pages. Injectable et l’injection de dépendances permettent d’en contrôler la création. providedIn root convient aux services partagés à l’échelle de l’application ; un provider local permet une instance limitée au sous-arbre.",
          "code": "import { Injectable, inject } from '@angular/core';\nimport { HttpClient } from '@angular/common/http';\n@Injectable({ providedIn: 'root' })\nexport class UsersService {\n  private readonly http = inject(HttpClient);\n  list() { return this.http.get<readonly { name: string }[]>('/api/users'); }\n}",
          "language": "typescript",
          "deepDive": "Je conserve dans le composant les décisions spécifiques à son affichage. Un service global n’est pas requis pour chaque action ou signal : cela éloigne inutilement la logique de son usage. Les tests peuvent substituer les dépendances injectées via Angular TestBed.\n\nSource : [Documentation de référence](https://angular.dev/guide/di)"
        },
        {
          "id": "ng-8",
          "question": "À quel moment Angular appelle-t-il les hooks de cycle de vie ?",
          "answer": "ngOnChanges réagit aux changements d’inputs, ngOnInit intervient après l’initialisation des inputs, et ngAfterViewInit après l’initialisation de la vue. ngOnDestroy permet le nettoyage avant la destruction. Je privilégie les signaux et computed pour les valeurs dérivées, et les hooks pour les opérations qui relèvent réellement du cycle de vie.",
          "deepDive": "Le constructeur sert à initialiser les champs ou injecter les dépendances ; il ne faut pas supposer que les inputs sont déjà disponibles. Pour observer le DOM après rendu, les callbacks de rendu appropriés sont préférables aux changements d’état dans un hook de vérification. DestroyRef permet d’associer un nettoyage à la destruction du contexte.\n\nSource : [Documentation de référence](https://angular.dev/guide/components/lifecycle)"
        },
        {
          "id": "ng-12",
          "question": "Pourquoi utiliser les composants standalone dans Angular moderne ?",
          "answer": "Un composant standalone déclare directement ses dépendances de template via imports, sans être déclaré dans un NgModule. Il peut être chargé par une route et testé de manière autonome. Cela réduit la configuration intermédiaire. Pour les applications existantes, les NgModules restent un mécanisme de compatibilité et une migration doit respecter les dépendances et fournisseurs actuels.",
          "code": "import { Component } from '@angular/core';\n@Component({ selector: 'app-card', template: '<p>Profil</p>' })\nexport class Card {}\n@Component({\n  selector: 'app-profile',\n  imports: [Card],\n  template: '<app-card />'\n})\nexport class Profile {}",
          "language": "typescript",
          "deepDive": "Depuis Angular 19, standalone est le comportement par défaut des composants, directives et pipes ; les exemples modernes n’ont donc pas forcément besoin de standalone: true. Un composant standalone peut importer un NgModule qui expose des directives ou composants nécessaires. Une migration n’implique pas de remplacer la logique métier.\n\nSource : [Documentation de référence](https://angular.dev/guide/components/importing)"
        }
      ]
    },
    {
      "id": "ng-forms",
      "title": "Formulaires",
      "questions": [
        {
          "id": "ng-9",
          "question": "Comment choisir entre formulaires réactifs et formulaires pilotés par le template ?",
          "answer": "Un formulaire réactif représente les contrôles et leurs validateurs dans le code TypeScript, ce qui facilite les formulaires complexes, dynamiques et testables. Un formulaire template-driven repose davantage sur les directives du template et peut suffire pour une saisie simple. Je choisis selon la complexité et le contrat de données, et j’évalue séparément les nouvelles API de formulaires signal selon leur stabilité.",
          "code": "import { FormControl, FormGroup, Validators } from '@angular/forms';\nexport const form = new FormGroup({\n  email: new FormControl('', {\n    nonNullable: true, validators: [Validators.required, Validators.email]\n  })\n});",
          "language": "typescript",
          "deepDive": "La validation côté client améliore le retour immédiat mais ne remplace pas la validation serveur. Un formulaire doit associer ses erreurs aux champs, garder la saisie après un échec et bloquer les doubles soumissions. Évitez de maintenir plusieurs modèles concurrents du même formulaire.\n\nSource : [Documentation de référence](https://angular.dev/guide/forms)"
        }
      ]
    },
    {
      "id": "ng-routing",
      "title": "Navigation et accès",
      "questions": [
        {
          "id": "ng-4",
          "question": "Comment protéger une route et à quoi servent les différents guards ?",
          "answer": "CanActivate contrôle l’accès à une route, CanDeactivate permet de décider si l’on peut la quitter, et CanMatch contrôle si une configuration de route peut correspondre à l’URL. Les guards fonctionnels sont l’approche moderne. Un guard peut retourner une décision ou une redirection ; pour précharger des données, j’utilise un resolver séparé. Le backend vérifie toujours les permissions.",
          "deepDive": "CanMatch peut permettre au routeur d’essayer une autre route en cas de false. CanLoad est déprécié ; privilégiez CanMatch. Pour une session absente, retournez un UrlTree ou RedirectCommand au lieu de retourner false puis naviguer séparément. Les guards côté client améliorent le parcours utilisateur, ils ne protègent pas une API.\n\nSource : [Documentation de référence](https://angular.dev/guide/routing/route-guards)"
        },
        {
          "id": "ng-5",
          "question": "Quand charger une route Angular de manière différée ?",
          "answer": "Le lazy loading sépare le code d’une route du chargement initial. Angular peut charger un composant standalone via loadComponent ou un ensemble de routes via loadChildren avec un import dynamique. Je l’utilise pour les zones non nécessaires au premier écran, tout en évitant de découper excessivement des éléments utilisés ensemble. La stratégie doit être validée avec les mesures de chargement.",
          "deepDive": "Une zone administration rarement visitée se prête au lazy loading. Découper chaque petit composant peut au contraire multiplier les requêtes et retarder la navigation. Une stratégie de préchargement peut préparer des routes après le chargement initial si cela correspond aux besoins et au réseau de l’utilisateur.\n\nSource : [Documentation de référence](https://angular.dev/guide/routing/loading-strategies)"
        }
      ]
    },
    {
      "id": "ng-avance",
      "title": "Avancé",
      "questions": [
        {
          "id": "ng-6",
          "question": "Quand utiliser un intercepteur HTTP Angular ?",
          "answer": "Un intercepteur traite les requêtes et réponses passant par HttpClient, par exemple pour ajouter l’autorisation vers une API de confiance, observer les erreurs ou appliquer une politique de retry. Les intercepteurs fonctionnels sont recommandés pour leur ordre prévisible. Je garde la logique spécifique à un écran dans cet écran ou dans son service.",
          "code": "import { HttpInterceptorFn } from '@angular/common/http';\nexport const timingInterceptor: HttpInterceptorFn = (req, next) => {\n  // Exemple : ajouter un en-tête seulement à une API de confiance.\n  return next(req.url.startsWith('/api/')\n    ? req.clone({ setHeaders: { 'X-Client': 'prism' } })\n    : req);\n};",
          "language": "typescript",
          "deepDive": "Les requêtes HTTP sont immuables pour leurs propriétés habituelles : clone permet de les modifier. Ne transmettez pas un token à toutes les destinations sans vérifier l’origine. Une politique de retry doit tenir compte de l’idempotence de la requête, des erreurs transitoires et de l’annulation.\n\nSource : [Documentation de référence](https://angular.dev/guide/http/interceptors)"
        },
        {
          "id": "ng-7",
          "question": "Quelle différence entre Promise, Observable et signal Angular ?",
          "answer": "Une Promise représente un résultat futur unique. Un Observable représente une suite de notifications et peut être chaud ou froid, fini ou continu ; une souscription peut être désabonnée. Un signal représente une valeur courante synchrone et suit ses dépendances. Je choisis selon le besoin : valeur d’interface pour un signal, flux ou composition asynchrone pour Observable, résultat unique pour Promise.",
          "deepDive": "Désabonner un Observable arrête les notifications au souscripteur, mais l’arrêt réel du travail dépend de la source. Une Promise n’a pas de mécanisme intrinsèque d’annulation ; une opération sous-jacente peut utiliser AbortController. Angular propose des ponts entre RxJS et signaux ; évitez de maintenir deux états identiques inutilement.\n\nSource : [Documentation de référence](https://angular.dev/ecosystem/rxjs-interop)"
        },
        {
          "id": "ng-10",
          "question": "Comment Angular sait-il qu’un composant OnPush doit être vérifié ?",
          "answer": "OnPush permet à Angular de sauter des sous-arbres lorsqu’aucune notification pertinente ne nécessite leur vérification. De nouveaux inputs, événements dans le sous-arbre, notifications de l’AsyncPipe ou changements de signaux lus dans le template peuvent déclencher une mise à jour. Je préfère des mises à jour explicites et lisibles ; OnPush ne dispense pas de mesurer les performances.",
          "code": "import { ChangeDetectionStrategy, Component, signal } from '@angular/core';\n@Component({\n  selector: 'app-counter',\n  changeDetection: ChangeDetectionStrategy.OnPush,\n  template: `<p>{{ count() }}</p><button (click)=\"increment()\">+1</button>`\n})\nexport class Counter {\n  readonly count = signal(0);\n  increment() { this.count.update(n => n + 1); }\n}",
          "language": "typescript",
          "deepDive": "Muter un objet sans remplacer sa référence ne notifie pas automatiquement les consommateurs de cet objet. Un signal appelle ses consommateurs lorsque la valeur change selon sa fonction d’égalité. Le rendu sans Zone.js s’appuie aussi sur des notifications du framework ; n’utilisez pas un timer ou une requête comme garantie que toute la vue sera revérifiée.\n\nSource : [Documentation de référence](https://angular.dev/guide/signals)"
        },
        {
          "id": "ng-11",
          "question": "Comment choisir entre switchMap, concatMap, mergeMap et exhaustMap ?",
          "answer": "switchMap abandonne la souscription précédente lorsqu’une nouvelle arrive ; c’est utile pour une recherche dont seul le dernier résultat compte. concatMap séquence les traitements ; mergeMap permet la concurrence ; exhaustMap ignore les nouvelles émissions pendant un traitement en cours. Le choix dépend de l’ordre, de la concurrence et de la politique d’annulation souhaités.",
          "code": "import { Observable, debounceTime, distinctUntilChanged, switchMap } from 'rxjs';\nexport function results(query$: Observable<string>,\n  search: (term: string) => Observable<readonly string[]>) {\n  return query$.pipe(\n    debounceTime(300), distinctUntilChanged(), switchMap(search)\n  );\n}",
          "language": "typescript",
          "deepDive": "Pour des mises à jour successives qui doivent rester ordonnées, concatMap est une option mais sa file peut grandir. Pour un bouton de soumission qui ne doit pas lancer deux traitements parallèles, exhaustMap est adapté si les clics ignorés sont acceptables. switchMap ne garantit pas l’annulation d’un effet serveur déjà exécuté.\n\nSource : [Documentation de référence](https://rxjs.dev/guide/operators)"
        },
        {
          "id": "ng-13",
          "question": "Comment fonctionnent les scopes de l’injection de dépendances Angular ?",
          "answer": "Angular résout les dépendances en parcourant les injecteurs applicables. Un service fourni au niveau racine est partagé dans cet environnement ; un provider de composant peut créer une instance propre à ce composant et ses descendants. Les routes peuvent également définir des providers d’environnement. Je choisis le scope selon la durée de vie et la responsabilité de l’état.",
          "code": "import { InjectionToken, inject } from '@angular/core';\nexport const API_URL = new InjectionToken<string>('API_URL');\nexport const providers = [{ provide: API_URL, useValue: '/api' }];\n// Cette fonction doit être appelée dans un contexte d’injection.\nexport function apiUrl() { return inject(API_URL); }",
          "language": "typescript",
          "deepDive": "Un service HTTP partagé peut vivre à la racine, tandis que l’état temporaire d’un formulaire peut appartenir à sa page. Un service fourni à plusieurs niveaux peut avoir plusieurs instances. Les tokens d’injection permettent d’injecter une configuration ou un contrat sans classe concrète exposée ; inject doit être utilisé dans un contexte d’injection valide.\n\nSource : [Documentation de référence](https://angular.dev/guide/di/hierarchical-dependency-injection)"
        }
      ]
    }
  ]
};
