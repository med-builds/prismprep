import type { InterviewCategory, Locale } from '@core/models/interview.models';
import { slugifyQuestion } from '@shared/utils/slug';
import type { DeepDiveLink } from '../components/deep-dive-pane/deep-dive-pane.component';

export interface DeepDiveNavigation {
  category: DeepDiveLink;
  prev: DeepDiveLink | null;
  next: DeepDiveLink | null;
  related: readonly DeepDiveLink[];
}

const EDITORIAL_INTROS: Readonly<Record<Locale, Readonly<Record<string, string>>>> = {
  fr: {
    java: 'Ce parcours Java couvre le fonctionnement interne de la JVM, la gestion mémoire et les garbage collectors, la concurrence moderne (virtual threads, locks), les collections et les évolutions récentes du langage attendues en entretien backend.',
    spring: 'Ce guide Spring Boot regroupe les mécanismes essentiels évalués en entretien : conteneur IoC et cycle de vie des beans, transactions déclaratives, performances Hibernate/JPA (N+1, fetch), Spring Security et tests d’intégration.',
    angular: 'Cette sélection Angular aborde l’architecture moderne sans zone.js : Signals, détection de changement OnPush, formulaires réactifs, RxJS, rendu hybride SSR/hydratation et optimisation des performances frontend.',
    databases: 'Ce dossier SQL et PostgreSQL met l’accent sur les sujets décisifs en production : indexation B-Tree et composites, lecture des plans EXPLAIN ANALYZE, niveaux d’isolation MVCC, verrous, modélisation relationnelle et requêtes analytiques.',
    git: 'Ce recueil Git prépare aux scénarios quotidiens et délicats d’équipe : modèle interne des commits, stratégies merge vs rebase, résolution de conflits, bissect, reflog et récupération sécurisée d’historique.',
    'rest-api': 'Ce module API REST et HTTP détaille la conception d’interfaces durables : sémantique des méthodes et codes de statut, idempotence, pagination, cache HTTP (ETag, Cache-Control), gestion des erreurs RFC 9457 et versioning.',
    security: 'Ce parcours sécurité applicative traite les menaces prioritaires OWASP et l’authentification moderne : OAuth 2.1, OpenID Connect, JWT, sessions, protection XSS/CSRF/SQLi, CORS, gestion des secrets et défense en profondeur.',
    architecture: 'Ce guide d’architecture logicielle relie principes SOLID, Domain-Driven Design, architecture hexagonale, Clean Architecture et design patterns classiques à des arbitrages concrets de maintenabilité et de testabilité.',
    'system-design': 'Cette section System Design structure la conception de systèmes distribués à grande échelle : estimation de charge, caches, files de messages, partitionnement, réplication, résilience, observabilité et compromis CAP.',
    devops: 'Ce parcours DevOps couvre le cycle de livraison moderne : conteneurisation Docker multi-stage, orchestration Kubernetes, pipelines CI/CD, déploiements sans interruption, Infrastructure as Code et télémétrie.',
    ai: 'Ce dossier IA et LLM explique les briques de l’ingénierie générative en production : architecture Transformer, embeddings, pipelines RAG, chunking, évaluation de la pertinence, latence, coûts et garde-fous de sécurité.',
    behavioral: 'Ce guide comportemental aide à structurer des retours d’expérience convaincants avec la méthode STAR : leadership technique, gestion de désaccords, incidents en production, priorisation et progression de carrière.',
  },
  en: {
    java: 'This Java track covers JVM internals, memory management and garbage collectors, modern concurrency (virtual threads, locks), collections, and recent language features expected in backend interviews.',
    spring: 'This Spring Boot guide brings together the core mechanisms tested in interviews: IoC container and bean lifecycle, declarative transactions, Hibernate/JPA performance (N+1, fetch), Spring Security, and integration testing.',
    angular: 'This Angular collection focuses on modern zoneless architecture: Signals, OnPush change detection, reactive forms, RxJS, hybrid SSR/hydration, and frontend performance optimization.',
    databases: 'This SQL and PostgreSQL guide highlights production-critical topics: B-Tree and composite indexing, reading EXPLAIN ANALYZE plans, MVCC isolation levels, locking, relational modeling, and analytical queries.',
    git: 'This Git handbook prepares you for everyday and high-stakes team workflows: internal commit graph, merge vs rebase strategies, conflict resolution, bisect, reflog, and safe history recovery.',
    'rest-api': 'This REST API and HTTP module details how to design durable APIs: method semantics and status codes, idempotency, pagination, HTTP caching (ETag, Cache-Control), RFC 9457 error handling, and versioning.',
    security: 'This application security track covers top OWASP threats and modern authentication: OAuth 2.1, OpenID Connect, JWTs, sessions, XSS/CSRF/SQLi defense, CORS, secret management, and defense in depth.',
    architecture: 'This software architecture guide connects SOLID principles, Domain-Driven Design, Hexagonal and Clean Architecture, and classic design patterns to pragmatic maintainability and testability trade-offs.',
    'system-design': 'This System Design section structures large-scale distributed systems: capacity estimation, caching, message queues, sharding, replication, resilience, observability, and CAP trade-offs.',
    devops: 'This DevOps track covers the modern delivery lifecycle: multi-stage Docker builds, Kubernetes orchestration, CI/CD pipelines, zero-downtime deployments, Infrastructure as Code, and telemetry.',
    ai: 'This AI and LLM dossier explains the building blocks of production generative engineering: Transformer architecture, embeddings, RAG pipelines, chunking, relevance evaluation, latency, cost, and safety guardrails.',
    behavioral: 'This behavioral guide helps you structure compelling stories with the STAR method: technical leadership, navigating disagreements, production incidents, prioritization, and career growth.',
  },
};

export function categoryEditorialIntro(
  categoryId: string,
  title: string,
  questionCount: number,
  sectionCount: number,
  locale: Locale = 'fr',
): string {
  if (locale === 'en') {
    const lead =
      EDITORIAL_INTROS.en[categoryId] ??
      `This ${title} guide gathers the core concepts frequently assessed in technical interviews, with concise answers, concrete examples, and Deep Dive articles.`;
    const sectionLabel = sectionCount === 1 ? '1 topic' : `${sectionCount} topics`;
    return `${lead} Structured across ${sectionLabel} (${questionCount} curated questions).`;
  }
  const lead =
    EDITORIAL_INTROS.fr[categoryId] ??
    `Ce guide ${title} rassemble les notions clés fréquemment évaluées lors des entretiens techniques, avec réponses synthétiques, exemples concrets et fiches Deep Dive.`;
  const sectionLabel = sectionCount > 1 ? `${sectionCount} thèmes` : `${sectionCount} thème`;
  return `${lead} Parcours structuré en ${sectionLabel} (${questionCount} questions corrigées).`;
}

export function buildDeepDiveNavigation(
  category: InterviewCategory,
  questionId: string,
  locale: Locale = 'fr',
): DeepDiveNavigation {
  const ordered = category.sections.flatMap(section =>
    section.questions.map(q => ({ id: q.id, label: q.question, sectionId: section.id })),
  );
  const currentIndex = ordered.findIndex(item => item.id === questionId);
  const current = currentIndex >= 0 ? ordered[currentIndex] : undefined;
  const prevItem = currentIndex > 0 ? ordered[currentIndex - 1] : undefined;
  const nextItem = currentIndex >= 0 && currentIndex < ordered.length - 1 ? ordered[currentIndex + 1] : undefined;

  const excluded = new Set<string>([questionId]);
  if (prevItem) excluded.add(prevItem.id);
  if (nextItem) excluded.add(nextItem.id);

  const sameSection = current
    ? ordered.filter(item => item.sectionId === current.sectionId && !excluded.has(item.id))
    : [];
  const otherSections = ordered.filter(item => (!current || item.sectionId !== current.sectionId) && !excluded.has(item.id));
  const related = [...sameSection, ...otherSections]
    .slice(0, 3)
    .map(({ id, label }): DeepDiveLink => ({ id, label, slug: slugifyQuestion(label, locale) }));

  return {
    category: { id: category.id, label: category.title },
    prev: prevItem ? { id: prevItem.id, label: prevItem.label, slug: slugifyQuestion(prevItem.label, locale) } : null,
    next: nextItem ? { id: nextItem.id, label: nextItem.label, slug: slugifyQuestion(nextItem.label, locale) } : null,
    related,
  };
}

const RELATED_CATEGORY_GRAPH: Readonly<Record<string, readonly string[]>> = {
  java: ['spring', 'architecture', 'databases', 'system-design'],
  spring: ['java', 'databases', 'rest-api', 'security'],
  angular: ['rest-api', 'security', 'architecture', 'git'],
  databases: ['java', 'spring', 'system-design', 'architecture'],
  git: ['devops', 'architecture', 'behavioral', 'security'],
  'rest-api': ['security', 'spring', 'angular', 'system-design'],
  security: ['rest-api', 'spring', 'devops', 'ai'],
  architecture: ['java', 'spring', 'system-design', 'databases'],
  'system-design': ['databases', 'devops', 'architecture', 'rest-api'],
  devops: ['system-design', 'security', 'git', 'databases'],
  ai: ['system-design', 'security', 'rest-api', 'architecture'],
  behavioral: ['architecture', 'system-design', 'git', 'devops'],
};

export function relatedCategories(
  categoryId: string,
  allCategories: readonly InterviewCategory[],
  limit = 4,
): readonly InterviewCategory[] {
  const byId = new Map(allCategories.map(cat => [cat.id, cat]));
  const preferred = RELATED_CATEGORY_GRAPH[categoryId] ?? [];
  const selected: InterviewCategory[] = [];
  const seen = new Set<string>([categoryId]);

  for (const id of preferred) {
    const match = byId.get(id);
    if (match && !seen.has(match.id)) {
      selected.push(match);
      seen.add(match.id);
    }
    if (selected.length >= limit) return selected;
  }

  for (const cat of allCategories) {
    if (!seen.has(cat.id)) {
      selected.push(cat);
      seen.add(cat.id);
    }
    if (selected.length >= limit) break;
  }
  return selected;
}
