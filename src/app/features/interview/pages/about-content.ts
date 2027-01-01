import type { Locale } from '@shared/i18n/translations';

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

export const ABOUT_PRINCIPLES: Readonly<Record<Locale, readonly EditorialPrinciple[]>> = {
  fr: [
    {
      icon: 'check_circle',
      title: 'Réponses orientées entretien',
      body: 'Chaque question commence par une synthèse structurée et directement formulable à l’oral, complétée par des exemples concrets et du code vérifié.',
    },
    {
      icon: 'school',
      title: 'Fiches Deep Dive approfondies',
      body: 'Pour les questions à fort enjeu, un article détaillé explore le fonctionnement interne, les pièges classiques et les arbitrages de production.',
    },
    {
      icon: 'psychology',
      title: 'Mémorisation active',
      body: 'Le mode Flashcard, les simulations chronométrées et la révision espacée favorisent le rappel actif plutôt que la relecture passive.',
    },
  ],
  en: [
    {
      icon: 'check_circle',
      title: 'Interview-ready answers',
      body: 'Every question opens with a concise, structured summary you can deliver out loud, backed by concrete examples and verified code.',
    },
    {
      icon: 'school',
      title: 'In-depth Deep Dive guides',
      body: 'For high-stakes topics, a detailed article unpacks internals, common pitfalls, and real-world production trade-offs.',
    },
    {
      icon: 'psychology',
      title: 'Active recall practice',
      body: 'Flashcard mode, timed mock interviews, and spaced repetition reinforce retrieval instead of passive rereading.',
    },
  ],
};

export const ABOUT_SOURCES: Readonly<Record<Locale, readonly TechnicalSource[]>> = {
  fr: [
    { name: 'OpenJDK & Java Language Specification', scope: 'JVM, mémoire, concurrence et évolutions Java' },
    { name: 'Spring Framework & Spring Boot Reference', scope: 'IoC, transactions, JPA/Hibernate et sécurité' },
    { name: 'Angular Documentation', scope: 'Signals, zoneless, formulaires réactifs et SSR' },
    { name: 'PostgreSQL Documentation', scope: 'MVCC, indexation, requêtes et plans d’exécution' },
    { name: 'RFC HTTP (9110/9457) & OWASP ASVS', scope: 'API REST, OAuth 2.1, OpenID Connect et sécurité' },
    { name: 'Docker & Kubernetes Documentation', scope: 'Conteneurs, orchestration et livraison continue' },
  ],
  en: [
    { name: 'OpenJDK & Java Language Specification', scope: 'JVM, memory, concurrency, and modern Java features' },
    { name: 'Spring Framework & Spring Boot Reference', scope: 'IoC, transactions, JPA/Hibernate, and security' },
    { name: 'Angular Documentation', scope: 'Signals, zoneless, reactive forms, and SSR' },
    { name: 'PostgreSQL Documentation', scope: 'MVCC, indexing, queries, and execution plans' },
    { name: 'HTTP RFCs (9110/9457) & OWASP ASVS', scope: 'REST APIs, OAuth 2.1, OpenID Connect, and security' },
    { name: 'Docker & Kubernetes Documentation', scope: 'Containers, orchestration, and continuous delivery' },
  ],
};

export const ABOUT_FAQS: Readonly<Record<Locale, readonly AboutFaqItem[]>> = {
  fr: [
    {
      question: 'Faut-il créer un compte pour réviser sur Prism ?',
      answer: 'Non. Toutes les questions corrigées, les exemples de code, les fiches Deep Dive et le mode Flashcard sont accessibles librement sans inscription. La création d’un compte sert uniquement à synchroniser votre progression, vos favoris et vos notes entre appareils.',
    },
    {
      question: 'Comment préparer efficacement un entretien technique avec Prism ?',
      answer: 'Commencez par un domaine ciblé (Java, Spring Boot, Angular, SQL ou System Design), activez le mode Flashcard pour pratiquer le rappel actif, approfondissez les sujets sensibles via les fiches Deep Dive, puis validez vos acquis avec le parcours guidé ou une simulation chronométrée.',
    },
    {
      question: 'Quelle est la différence entre une réponse courte et une fiche Deep Dive ?',
      answer: 'La réponse courte fournit une formulation claire et structurée directement utilisable à l’oral en entretien, accompagnée d’un exemple concret. La fiche Deep Dive détaille les mécanismes internes, les cas limites et les arbitrages d’architecture attendus aux niveaux confirmé et senior.',
    },
    {
      question: 'À quel niveau d’expérience s’adressent les questions ?',
      answer: 'Le catalogue couvre les fondamentaux attendus en entretien développeur junior et confirmé jusqu’aux compromis d’architecture, de performance et de sécurité évalués pour des postes senior et tech lead.',
    },
  ],
  en: [
    {
      question: 'Do I need an account to study on Prism?',
      answer: 'No. Every question, code example, Deep Dive guide, and Flashcard mode is freely accessible without signing up. Creating an account is only needed to sync your progress, bookmarks, and notes across devices.',
    },
    {
      question: 'How should I prepare for a technical interview with Prism?',
      answer: 'Start with a focused domain (Java, Spring Boot, Angular, SQL, or System Design), switch on Flashcard mode for active recall, dive deeper into key topics with Deep Dive guides, then test yourself using the guided path or a timed mock interview.',
    },
    {
      question: 'What is the difference between a short answer and a Deep Dive?',
      answer: 'The short answer gives you a clear, structured explanation you can speak out loud in an interview, paired with a concrete example. The Deep Dive covers internal mechanics, edge cases, and architectural trade-offs expected at mid and senior levels.',
    },
    {
      question: 'What experience levels are the questions aimed at?',
      answer: 'The catalog spans fundamentals expected in junior and mid-level developer interviews all the way to architecture, performance, and security trade-offs evaluated for senior and tech lead roles.',
    },
  ],
};
