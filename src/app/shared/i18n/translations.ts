export type Locale = 'fr' | 'en';

export interface EditorialPrinciple {
  readonly icon: string;
  readonly title: string;
  readonly body: string;
}

export interface TechnicalSource {
  readonly name: string;
  readonly scope: string;
}

export interface AboutFaqItem {
  readonly question: string;
  readonly answer: string;
}

export interface ShortcutCopy {
  readonly keys: readonly string[];
  readonly label: string;
}

export const FR = {
  // Global & app shell
  'app.skipToMain': 'Passer au contenu principal',
  'app.close': 'Fermer',
  'app.retry': 'Réessayer',
  'app.localStorageUnavailable': 'Stockage local indisponible.',
  'app.syncingProgress': 'Synchronisation de la progression…',
  'app.navigating': 'Navigation en cours',

  // Language switcher
  'lang.code': 'FR',
  'lang.switchToOther': 'Switch to English',
  'lang.switchLabel': 'Changer de langue (actuellement français)',
  'lang.sectionTitle': 'Langue',
  'lang.sectionHint': 'Choisissez la langue de l’interface et des questions.',
  'lang.fr': 'Français',
  'lang.en': 'English',

  // Theme
  'theme.switchToLight': 'Passer en mode clair',
  'theme.switchToDark': 'Passer en mode sombre',
  'theme.toggleAria': 'Basculer le thème',
  'theme.light': 'Clair',
  'theme.lightDesc': 'Mode jour lumineux sur papier chaud.',
  'theme.dark': 'Sombre',
  'theme.darkDesc': 'Mode nuit doux et reposant pour les yeux.',
  'theme.system': 'Système',
  'theme.systemDesc': 'S’adapte automatiquement au réglage de votre appareil.',

  // Navigation & account
  'nav.brandHome': 'Prism — Accueil',
  'nav.main': 'Navigation principale',
  'nav.navigation': 'Navigation',
  'nav.destinations': 'Destinations principales',
  'nav.drawerAria': 'Navigation et catégories',
  'nav.study': 'Étudier',
  'nav.practice': 'Pratiquer',
  'nav.saved': 'Favoris',
  'nav.path': 'Parcours',
  'nav.signIn': 'Connexion',
  'nav.signOut': 'Déconnexion',
  'nav.accountMenu': 'Menu du compte',
  'nav.preferences': 'Préférences',
  'nav.admin': 'Admin',
  'nav.categories': 'Catégories',
  'nav.openCategories': 'Ouvrir la liste des catégories',
  'nav.myStack': 'Ma stack',
  'nav.otherCategories': 'Autres catégories',
  'nav.allCategories': 'Toutes les catégories',
  'nav.completed': 'Terminée',
  'nav.shortcuts': 'Raccourcis clavier (?)',
  'nav.shortcutsAria': 'Afficher les raccourcis clavier',
  'nav.pinCategory': 'Épingler {title} dans Ma stack',
  'nav.unpinCategory': 'Retirer {title} de Ma stack',
  'nav.changeCategory': 'Changer de catégorie : {title}',

  // Home page
  'home.heroPrefix': 'Préparez vos ',
  'home.heroAccent': 'entretiens',
  'home.heroSuffix': ' techniques',
  'home.heroLeadLoaded': '{total} questions corrigées sur {categories} domaines, avec exemples de code, fiches Deep Dive et révision espacée.',
  'home.heroLeadFallback': 'Questions corrigées avec exemples de code, fiches Deep Dive et révision espacée, accessibles sans inscription.',
  'home.searchPlaceholder': 'Rechercher Java, Signals, SQL, OAuth…',
  'home.mobileSearchPlaceholder': 'Rechercher Java, SQL, Angular…',
  'home.searchAria': 'Rechercher une question ou un thème',
  'home.searchMobileOpen': 'Rechercher une question',
  'home.searchSubmit': 'Lancer la recherche',
  'home.searchClose': 'Fermer la recherche',
  'home.resumeCta': 'Reprendre · {title}',
  'home.startShort': 'Commencer',
  'home.startExtended': ' à étudier',
  'home.guidedCta': 'Parcours guidé',
  'home.overallProgressAria': 'Progression globale',
  'home.viewedSummary': 'vues ({percent}%)',
  'home.freeAccessNote': 'Accès libre sans compte · Flashcards actives et raccourcis clavier',
  'home.legalNavAria': 'Informations légales et méthodologie',
  'home.methodology': 'Méthodologie',
  'home.privacy': 'Confidentialité',
  'home.terms': 'Conditions d’utilisation',
  'home.domainsTitle': 'Domaines',
  'home.domainsSubtitle': 'Choisissez un thème pour ouvrir les questions',
  'home.domainsLoading': 'Chargement du catalogue…',
  'home.domainsLoadingAria': 'Chargement des domaines',
  'home.domainsPagesAria': 'Afficher une page de domaines',
  'home.domainsPageGroupAria': 'Pages de domaines',
  'home.domainsPageRangeAria': 'Afficher les domaines {start} à {end}',
  'home.domainDoneAria': 'Catégorie terminée',
  'home.domainDone': 'Terminé',
  'home.domainViewed': '{viewed}/{total} vues',
  'home.domainQuestions': '{total} questions',

  // Express card
  'express.label': 'Question express',
  'express.shuffleAria': 'Autre question express',
  'express.shuffleTooltip': 'Autre question',
  'express.showQuestion': 'Voir la question',
  'express.showAnswer': 'Voir la réponse',
  'express.open': 'Ouvrir',

  // Study workspace & header
  'study.searchPlaceholder': 'Rechercher une question, réponse ou thème…',
  'study.searchAria': 'Rechercher dans les questions, réponses et thèmes',
  'study.clearSearch': 'Effacer la recherche',
  'study.clear': 'Effacer',
  'study.loadingQuestions': 'Chargement des questions…',
  'study.loadingQuestionsAria': 'Chargement des questions',
  'study.notFoundTitle': 'Cette question ou catégorie est introuvable.',
  'study.backHome': 'Retour à l’accueil',
  'study.noQuestions': 'Aucune question disponible.',
  'study.backToQuestions': 'Retour aux questions',
  'study.searchMinChars': 'Tapez au moins 2 caractères pour rechercher',
  'study.searchResultsOne': '1 résultat pour « {query} »',
  'study.searchResultsMany': '{count} résultats pour « {query} »',
  'study.goToCategory': 'Aller directement à la catégorie',
  'study.noSearchResults': 'Aucun résultat dans les questions, réponses ou thèmes.',
  'study.loadingResults': 'Chargement des résultats',
  'study.searchResultsAria': 'Résultats de recherche',
  'study.savedTitle': 'Favoris',
  'study.savedDesc': 'Toutes vos questions mises en favoris à travers les {count} catégories.',
  'study.savedCountAria': 'Nombre de favoris',
  'study.savedUnitOne': 'enregistrée',
  'study.savedUnitMany': 'enregistrées',
  'study.savedExitFlashcard': 'Quitter Flashcard',
  'study.savedStartFlashcard': 'Réviser en Flashcard',
  'study.savedEmpty': 'Vous n’avez pas encore de question en favoris.',
  'study.browseQuestions': 'Parcourir les questions',
  'study.practiceModeAria': 'Mode de pratique',
  'study.practiceDaily': 'Défi du jour',
  'study.practiceMock': 'Simulation',
  'study.loadingPath': 'Chargement du parcours',
  'study.dailySubtitle': '{date} — 5 questions aléatoires',
  'study.mockTitle': 'Simulation d’entretien',
  'study.mockSubtitle': '{category} — Question {current} sur {total}',
  'study.mockPause': 'Pause',
  'study.mockStart': 'Démarrer',
  'study.mockProgressAria': 'Progression de la simulation',
  'study.prev': 'Précédent',
  'study.next': 'Suivant',
  'study.finish': 'Terminer',
  'study.sectionNavAria': 'Navigation entre les sections',
  'study.prevSection': 'Précédente',
  'study.nextSection': 'Suivante',
  'study.nextCategory': 'Catégorie suivante',
  'study.allViewedTitle': 'Toutes les questions sont déjà vues !',
  'study.noFilterResultsTitle': 'Aucune question dans ce filtre.',
  'study.showAllQuestions': 'Afficher toutes les questions',
  'study.goToNextCategory': 'Passer à {title}',
  'study.deepDivePaneAria': 'Lecture Deep Dive',
  'study.scrollTopTooltip': 'Haut de page',
  'study.scrollTopAria': 'Revenir en haut',

  // Study header controls
  'header.pin': 'Épingler dans Ma stack',
  'header.unpin': 'Retirer de Ma stack',
  'header.options': 'Options d’étude',
  'header.shuffle': 'Mélanger les questions',
  'header.catalogOrder': 'Ordre du catalogue',
  'header.refreshUnviewed': 'Actualiser les non vues',
  'header.questionsViewed': '{viewed} / {total} questions vues',
  'header.resume': 'Reprendre',
  'header.start': 'Commencer',
  'header.progressAria': 'Questions vues dans la catégorie',
  'header.nextCategory': 'Suivant · {title}',
  'header.filterAria': 'Filtrer les questions',
  'header.filterAll': 'Toutes',
  'header.filterUnviewed': 'Non vues',
  'header.filterDeepDive': 'Deep Dive',
  'header.flashcards': 'Flashcards',
  'header.revealedCount': '{revealed} / {total} révélées',
  'header.revealAll': 'Tout révéler',
  'header.hideAll': 'Tout masquer',
  'header.allSections': 'Toutes les sections',
  'header.sectionAria': 'Section : {title}',
  'header.allSectionsCurrentAria': 'Toutes les sections, actuellement affichées',
  'header.sectionItemAria': '{title}, {count} questions',
  'header.sectionItemCurrentAria': '{title}, {count} questions, section actuelle',

  // Snackbars
  'toast.flashcardOn': 'Mode Flashcard activé (touche F)',
  'toast.flashcardOff': 'Mode Flashcard désactivé',
  'toast.savedFlashcardsOn': 'Mode Flashcard activé sur vos favoris',
  'toast.pinned': '« {title} » épinglée dans Ma stack',
  'toast.unpinned': '« {title} » retirée de Ma stack',
  'toast.shuffled': 'Questions mélangées',
  'toast.orderReset': 'Ordre du catalogue rétabli',
  'toast.allRevealed': 'Toutes les réponses de la catégorie sont révélées',
  'toast.allHidden': 'Réponses masquées',

  // Question card, flashcard, note, code, example
  'card.viewed': 'Vue',
  'card.bookmarkAdd': 'Ajouter aux favoris',
  'card.bookmarkRemove': 'Retirer des favoris',
  'card.note': 'Note',
  'card.reveal': 'Révéler',
  'card.deepDive': 'Deep Dive',
  'card.answerInFrench': 'Réponse actuellement en français',
  'flashcard.showAnswer': 'Afficher la réponse',
  'flashcard.hint': 'Formulez votre réponse, puis révélez',
  'flashcard.spaceKey': 'Espace',
  'note.label': 'Notes personnelles',
  'note.placeholder': 'Ajoutez vos repères, pièges ou exemples personnels…',
  'note.saved': 'Enregistré',
  'note.clear': 'Effacer',
  'code.copy': 'Copier',
  'code.copied': 'Copié !',
  'code.copyAria': 'Copier le code',
  'code.copiedAria': 'Code copié',
  'example.label': 'Exemple',

  // Deep Dive pane & content
  'deepDive.closeAria': 'Fermer le Deep Dive',
  'deepDive.readingTime': '{minutes} min de lecture',
  'deepDive.readingTimeHeader': 'Deep Dive · {minutes} min de lecture',
  'deepDive.closeSearch': 'Fermer la recherche',
  'deepDive.searchTooltip': 'Rechercher (/ ou Ctrl+F)',
  'deepDive.searchAria': 'Rechercher dans le Deep Dive',
  'deepDive.searchPlaceholder': 'Rechercher dans le Deep Dive…',
  'deepDive.matchesOne': '1 occurrence',
  'deepDive.matchesMany': '{count} occurrences',
  'deepDive.sectionsAria': 'Sections du Deep Dive',
  'deepDive.breadcrumbAria': 'Fil d’Ariane',
  'deepDive.home': 'Accueil',
  'deepDive.loadingAria': 'Chargement du Deep Dive',
  'deepDive.loadError': 'Impossible de charger le Deep Dive.',
  'deepDive.loadErrorRefresh': 'Impossible de charger le Deep Dive. Actualisez la page.',
  'deepDive.loadingText': 'Chargement du Deep Dive…',
  'deepDive.continueAria': 'Continuer la révision',
  'deepDive.relatedHeading': 'Questions liées',
  'deepDive.allCategoryQuestions': 'Toutes les questions {category}',
  'deepDive.inFrenchNote': 'Fiche Deep Dive actuellement en français',

  // Guided study
  'guided.title': 'Votre parcours',
  'guided.trackAria': 'Parcours de préparation',
  'guided.loading': 'Chargement de votre parcours…',
  'guided.roadmap': 'Programme',
  'guided.assessedCount': '{assessed} / {total} évaluées',
  'guided.phaseProgressAria': '{phase} : questions évaluées',
  'guided.storageError': 'Stockage local indisponible. Vos évaluations ne seront pas conservées après avoir quitté cette page.',
  'guided.dueReview': 'Révision prévue',
  'guided.nextQuestion': 'Question suivante',
  'guided.howDidYouAnswer': 'Comment avez-vous répondu ?',
  'guided.selfAssessmentAria': 'Auto-évaluation de votre réponse',
  'guided.rateAgain': 'À revoir',
  'guided.delayAgain': 'Demain',
  'guided.rateHard': 'Hésitant',
  'guided.delayHard': 'Dans 3 jours',
  'guided.rateGood': 'À l’aise',
  'guided.delayGood': 'Dans 7 jours',
  'guided.recallHint': 'Répondez à voix haute avant de révéler la réponse.',
  'guided.upToDate': 'Vous êtes à jour',
  'guided.emptyTrack': 'Aucune question dans ce parcours',
  'guided.nextReview': 'Prochaine révision : {date}.',
  'guided.explore': 'Explorer les questions',
  'guided.deviceNote': 'Les auto-évaluations sont conservées sur cet appareil.',

  // Mock summary
  'mockSummary.done': 'Simulation terminée',
  'mockSummary.title': 'Bilan — {category}',
  'mockSummary.elapsedAria': 'Temps écoulé',
  'mockSummary.mastered': 'Maîtrisées',
  'mockSummary.review': 'À revoir',
  'mockSummary.skipped': 'Passées',
  'mockSummary.retryMissed': 'Revoir les {count} à revoir',
  'mockSummary.bookmarkMissed': 'Mettre en favoris',
  'mockSummary.newMock': 'Nouvelle simulation',
  'mockSummary.backToStudy': 'Retour à l’étude',

  // Category picker sheet
  'sheet.closeCategories': 'Fermer les catégories',
  'sheet.filterPlaceholder': 'Filtrer les {count} catégories…',
  'sheet.filterAria': 'Filtrer les catégories',
  'sheet.clearFilter': 'Effacer le filtre',
  'sheet.chooseCategory': 'Choisir une catégorie',
  'sheet.noMatch': 'Aucune catégorie trouvée pour « {filter} ».',

  // Study footer
  'footer.domainContextAria': 'Présentation du domaine',
  'footer.relatedAria': 'Domaines complémentaires',
  'footer.relatedLabel': 'Domaines complémentaires :',
  'footer.outlineSummary': 'Sommaire · {count} questions',
  'footer.outlineNavAria': 'Sommaire des questions',
  'footer.stats': 'Prism · {questions} questions · {categories} catégories',
  'footer.completedPercent': '{percent}% complété',

  // Shortcuts dialog
  'shortcuts.title': 'Raccourcis clavier',

  // Not found page
  'notFound.title': 'Page introuvable',
  'notFound.desc': 'Cette page n’existe pas ou a été déplacée.',
  'notFound.cta': 'Revenir aux questions',
  'notFound.seoDesc': 'Cette page est introuvable sur Prism.',

  // Auth modal
  'auth.closeAria': 'Fermer la fenêtre d’authentification',
  'auth.modeAria': 'Choisir le mode d’authentification',
  'auth.signIn': 'Connexion',
  'auth.signUp': 'Créer un compte',
  'auth.newPassword': 'Nouveau mot de passe',
  'auth.forgotTitle': 'Mot de passe oublié',
  'auth.recoverySubtitle': 'Choisissez un nouveau mot de passe d’au moins {min} caractères.',
  'auth.resetSubtitle': 'Recevez un lien sécurisé par email pour réinitialiser votre accès.',
  'auth.signUpSubtitle': 'Synchronisez progression, favoris et notes sur tous vos appareils.',
  'auth.signInSubtitle': 'Retrouvez votre progression, vos favoris et vos notes.',
  'auth.hidePassword': 'Masquer le mot de passe',
  'auth.showPassword': 'Afficher le mot de passe',
  'auth.hideConfirm': 'Masquer la confirmation',
  'auth.showConfirm': 'Afficher la confirmation',
  'auth.lengthValid': 'Longueur validée ({length} caractères)',
  'auth.lengthRemaining': '{length} / {min} caractères minimum',
  'auth.confirmNewPassword': 'Confirmer le nouveau mot de passe',
  'auth.confirmPassword': 'Confirmer le mot de passe',
  'auth.email': 'Email',
  'auth.emailPlaceholder': 'vous@example.com',
  'auth.fullName': 'Nom complet',
  'auth.namePlaceholder': 'Votre nom',
  'auth.password': 'Mot de passe',
  'auth.forgotBtn': 'Mot de passe oublié ?',
  'auth.backToSignIn': 'Retour à la connexion',
  'auth.googleLoading': 'Connexion avec Google…',
  'auth.googleContinue': 'Continuer avec Google',
  'auth.or': 'ou',
  'auth.creating': 'Création…',
  'auth.signingIn': 'Connexion…',
  'auth.createAccount': 'Créer mon compte',
  'auth.signInAction': 'Se connecter',
  'auth.saving': 'Enregistrement…',
  'auth.savePassword': 'Enregistrer le mot de passe',
  'auth.sending': 'Envoi…',
  'auth.sendLink': 'Envoyer le lien',
  'auth.errRequired': 'Champ requis',
  'auth.errEmail': 'Email invalide',
  'auth.errMinLength': '{min} caractères minimum',
  'auth.errMismatch': 'Mots de passe différents',
  'auth.errInvalidField': '{label} invalide',
  'auth.announceSignUp': 'Mode créer un compte affiché.',
  'auth.announceSignIn': 'Mode connexion affiché.',
  'auth.announceReset': 'Formulaire de réinitialisation du mot de passe affiché.',
  'auth.announceBackSignIn': 'Retour au formulaire de connexion.',
  'auth.announcePwdVisible': 'Mot de passe visible.',
  'auth.announcePwdHidden': 'Mot de passe masqué.',
  'auth.announceConfirmVisible': 'Confirmation du mot de passe visible.',
  'auth.announceConfirmHidden': 'Confirmation du mot de passe masquée.',
  'auth.announceGoogle': 'Connexion avec Google en cours.',
  'auth.announceGoogleCancelled': 'Connexion Google annulée.',
  'auth.passwordUpdated': 'Mot de passe mis à jour !',
  'auth.resetSent': 'Si un compte existe pour cette adresse, un lien de réinitialisation vient d’être envoyé.',
  'auth.accountCreated': 'Compte créé ! Vérifiez votre boîte mail pour confirmer votre inscription.',
  'auth.genericFailure': 'Connexion impossible. Réessayez.',

  // Preferences modal
  'prefs.title': 'Préférences',
  'prefs.closeAria': 'Fermer les préférences',
  'prefs.tabProfile': 'Profil',
  'prefs.tabAppearance': 'Apparence',
  'prefs.tabStack': 'Stack',
  'prefs.nameRequired': 'Le nom est requis',
  'prefs.notEditable': 'Non modifiable',
  'prefs.save': 'Enregistrer',
  'prefs.saving': 'Enregistrement…',
  'prefs.saved': 'Enregistré',
  'prefs.profileUpdated': 'Profil mis à jour !',
  'prefs.themeTitle': 'Thème',
  'prefs.themeHint': 'Choisissez l’apparence de Prism. Votre choix est synchronisé avec votre compte.',
  'prefs.themeAria': 'Choix du thème',
  'prefs.languageAria': 'Choix de la langue',
  'prefs.stackHint': 'Sélectionnez vos domaines prioritaires — les autres restent accessibles.',
  'prefs.selected': 'Sélectionnées',
  'prefs.selectedAria': 'Technologies sélectionnées',
  'prefs.others': 'Autres',
  'prefs.othersAria': 'Autres technologies',
  'prefs.stackEmpty': 'Aucune sélection — toutes les catégories sont affichées.',
  'prefs.showAll': 'Tout afficher',

  // Data & service errors
  'error.loadQuestions': 'Impossible de charger les questions. Vérifiez votre connexion puis réessayez.',
  'error.loadProgress': 'Impossible de charger votre progression. Réessayez.',
  'error.syncProgress': 'Progression non synchronisée. Réessayez.',
  'error.sessionTimeout': 'La vérification de votre session prend trop de temps.',
  'error.sessionWatch': 'Impossible de suivre votre session.',
  'error.popupBlocked': 'Autorisez les fenêtres contextuelles pour vous connecter avec Google.',
  'error.invalidRecovery': 'Session de récupération non valide.',
  'error.themeLocalOnly': 'Le thème est enregistré sur cet appareil uniquement.',
  'error.localeLocalOnly': 'La langue est enregistrée sur cet appareil uniquement.',
  'error.signOutFailed': 'Impossible de vous déconnecter. Réessayez.',

  // About page
  'about.breadcrumb': 'Méthodologie & À propos',
  'about.title': 'Méthodologie & approche éditoriale',
  'about.lead': 'Prism est une plateforme bilingue de préparation aux entretiens techniques logiciels. Chaque fiche est conçue pour aller à l’essentiel en entretien — réponse claire, exemple concret et analyse approfondie — sans nécessiter de compte pour commencer à réviser.',
  'about.principlesHeading': 'Comment sont conçues les fiches',
  'about.sourcesHeading': 'Sources et références techniques',
  'about.sourcesIntro': 'Les réponses et fiches Deep Dive s’appuient sur la documentation officielle des langages, frameworks et standards de l’industrie afin d’éviter les idées reçues et les informations obsolètes.',
  'about.domainsHeading': 'Domaines couverts ({questions} questions sur {categories} thèmes)',
  'about.faqHeading': 'Questions fréquentes',
  'about.footerBrand': 'Prism — Préparation aux entretiens techniques',
  'about.footerLinksAria': 'Liens utiles',
  'about.seoTitle': 'Méthodologie & À propos',
  'about.seoDescLoaded': 'Méthodologie éditoriale de Prism : {total} questions d’entretien sur {categories} domaines, documentations officielles et révision active.',
  'about.seoDescFallback': 'Découvrez la méthodologie éditoriale de Prism : fiches d’entretien technique vérifiées, exemples de code et révision active.',
  'about.seoImageAlt': 'Méthodologie éditoriale de Prism pour les entretiens techniques',

  // SEO
  'seo.defaultTitle': 'Prism — Préparez vos entretiens techniques Java, Angular et SQL',
  'seo.defaultDesc': 'Entraînez-vous aux entretiens techniques avec des questions Java, Spring, Angular, SQL, System Design et plus.',
  'seo.homeDescLoaded': 'Préparez vos entretiens techniques : {total} questions corrigées sur {categories} domaines (Java, Spring, Angular, SQL, System Design), code et Deep Dives.',
  'seo.homeDescFallback': 'Préparez vos entretiens techniques en Java, Spring Boot, Angular, SQL, Git et System Design avec réponses, exemples et parcours guidés.',
  'seo.homeImageAlt': 'Prism — Préparation aux entretiens techniques Java, Spring Boot, Angular et SQL',
  'seo.homeDomainsListName': 'Domaines de préparation aux entretiens techniques',
  'seo.missingDesc': 'Cette question ou catégorie est introuvable sur Prism.',
  'seo.questionFallbackDesc': 'Préparez vos entretiens techniques avec des questions détaillées et des réponses approfondies.',
  'seo.categoryDesc': '{count} questions d’entretien en français, avec réponses et exemples. {description}.',
  'seo.categoryCollectionName': '{title} — Questions d’entretien',
  'seo.categoryImageAlt': '{title} — Questions d’entretien sur Prism',
  'seo.shellDefaultDescLoaded': 'Préparez vos entretiens techniques avec {total} questions corrigées en Java, Spring Boot, Angular, SQL, Git et System Design. Exemples, Deep Dives et parcours guidés.',
  'seo.shellDefaultDescFallback': 'Préparez vos entretiens techniques en Java, Spring Boot, Angular, SQL, Git et System Design avec réponses, exemples et parcours guidés.',
} as const;

export type TranslationKey = keyof typeof FR;

let englishDictionary: Readonly<Record<TranslationKey, string>> | null = null;

export function registerEnglishDictionary(
  dictionary: Readonly<Record<TranslationKey, string>>,
): void {
  englishDictionary = dictionary;
}

export function hasEnglishDictionary(): boolean {
  return englishDictionary !== null;
}

export function translate(
  locale: Locale,
  key: TranslationKey,
  params?: Readonly<Record<string, string | number>>,
): string {
  let text = (locale === 'en' ? englishDictionary?.[key] : undefined) ?? FR[key];
  if (!params) return text;
  for (const [name, value] of Object.entries(params)) {
    text = text.replaceAll(`{${name}}`, String(value));
  }
  return text;
}

/** Reads the active document locale without requiring DI (safe in SSR and core services). */
export function getActiveLocale(): Locale {
  return globalThis.document?.documentElement?.lang === 'en' ? 'en' : 'fr';
}
