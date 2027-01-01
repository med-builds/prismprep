import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FR,
  registerEnglishDictionary,
  translate,
  type TranslationKey,
} from '../src/app/shared/i18n/translations';
import { EN } from '../src/app/shared/i18n/en';
import {
  ABOUT_FAQS,
  ABOUT_PRINCIPLES,
  ABOUT_SOURCES,
} from '../src/app/features/interview/pages/about-content';
import { formatAuthError } from '../src/app/core/services/auth-error';
import { categoryEditorialIntro } from '../src/app/features/interview/data/category-seo';
import { buildLearningPath, getTracks } from '../src/app/features/interview/state/learning-path';
import { readFileSync } from 'node:fs';
import {
  localizeCategory,
  type InterviewCategory,
  type QuestionContentPack,
} from '../src/app/core/models/interview.models';
import { interviewCategories } from './seed/index';
import {
  aboutRoutePath,
  categoryRoutePath,
  homeRoutePath,
  isEnglishUrl,
  localizeRouterUrl,
  questionPathSegments,
  questionRoutePath,
  questionUrlPath,
  slugifyQuestion,
} from '../src/app/shared/utils/slug';

registerEnglishDictionary(EN);

test('FR and EN dictionaries have identical keys and non-empty values', () => {
  const frKeys = Object.keys(FR).sort();
  const enKeys = Object.keys(EN).sort();
  assert.deepEqual(enKeys, frKeys);

  for (const key of frKeys as TranslationKey[]) {
    assert.ok(FR[key].trim().length > 0, `Empty FR value for ${key}`);
    assert.ok(EN[key].trim().length > 0, `Empty EN value for ${key}`);
  }
});

test('FR and EN placeholder parameters match for every translation key', () => {
  const placeholderRe = /\{([a-zA-Z0-9_]+)\}/g;
  const extract = (text: string) => [...text.matchAll(placeholderRe)].map(m => m[1]).sort();

  for (const key of Object.keys(FR) as TranslationKey[]) {
    const frParams = extract(FR[key]);
    const enParams = extract(EN[key]);
    assert.deepEqual(enParams, frParams, `Placeholder mismatch on key "${key}"`);
  }
});

test('translate interpolates named parameters accurately in both locales', () => {
  assert.equal(
    translate('fr', 'study.mockSubtitle', { category: 'Java', current: 2, total: 10 }),
    'Java — Question 2 sur 10',
  );
  assert.equal(
    translate('en', 'study.mockSubtitle', { category: 'Java', current: 2, total: 10 }),
    'Java — Question 2 of 10',
  );
  assert.equal(translate('en', 'lang.code'), 'EN');
  assert.equal(translate('fr', 'lang.code'), 'FR');
});

test('structured About datasets match cardinality in FR and EN', () => {
  assert.equal(ABOUT_PRINCIPLES.en.length, ABOUT_PRINCIPLES.fr.length);
  assert.equal(ABOUT_SOURCES.en.length, ABOUT_SOURCES.fr.length);
  assert.equal(ABOUT_FAQS.en.length, ABOUT_FAQS.fr.length);
});

test('formatAuthError returns localized messages for FR and EN', () => {
  assert.equal(formatAuthError('Invalid login credentials', 'fr'), 'Email ou mot de passe incorrect.');
  assert.equal(formatAuthError('Invalid login credentials', 'en'), 'Incorrect email or password.');
  assert.equal(formatAuthError('Network request failed', 'en'), 'Network error. Please check your connection and try again.');
  assert.equal(formatAuthError('', 'en'), null);
});

test('categoryEditorialIntro returns localized editorial copy for known and fallback categories', () => {
  const frIntro = categoryEditorialIntro('java', 'Java', 30, 5, 'fr');
  const enIntro = categoryEditorialIntro('java', 'Java', 30, 5, 'en');
  assert.match(frIntro, /Parcours structuré en 5 thèmes \(30 questions corrigées\)\./);
  assert.match(enIntro, /Structured across 5 topics \(30 curated questions\)\./);

  const enSingle = categoryEditorialIntro('unknown-id', 'Custom', 4, 1, 'en');
  assert.match(enSingle, /This Custom guide/);
  assert.match(enSingle, /1 topic \(4 curated questions\)/);
});

test('learning-path tracks and phase titles localize cleanly', () => {
  const frTracks = getTracks('fr');
  const enTracks = getTracks('en');
  assert.equal(enTracks.length, frTracks.length);
  assert.equal(enTracks[0]?.ariaLabel, 'Full-stack Java and Angular');

  const mockCategories: InterviewCategory[] = [
    {
      id: 'java',
      title: 'Java',
      description: 'Java',
      color: '#2563eb',
      sections: [
        {
          id: 'java-jvm',
          title: 'JVM & Memory',
          questions: [{ id: 'q-1', question: 'What is GC?', answer: 'Garbage collection.' }],
        },
      ],
    },
  ];

  const frPath = buildLearningPath(mockCategories, 'fullstack', 'fr');
  const enPath = buildLearningPath(mockCategories, 'fullstack', 'en');
  assert.equal(frPath[0]?.title, 'Fondamentaux');
  assert.equal(enPath[0]?.title, 'Foundations');
});

test('every category has a complete, well-formed English content pack covering all 291 questions', () => {
  let totalQuestions = 0;

  for (const cat of interviewCategories) {
    const pack = JSON.parse(
      readFileSync(`public/content/en/${cat.id}.json`, 'utf8'),
    ) as QuestionContentPack;
    const expectedIds = cat.sections.flatMap(sec => sec.questions.map(q => q.id));
    const packIds = Object.keys(pack);

    assert.deepEqual(
      [...packIds].sort(),
      [...expectedIds].sort(),
      `Pack public/content/en/${cat.id}.json keys must match category questions`,
    );

    for (const qId of expectedIds) {
      const entry = pack[qId];
      assert.ok(entry?.answer?.trim(), `${cat.id}/${qId} missing English answer`);
      assert.ok(entry?.example?.trim(), `${cat.id}/${qId} missing English example`);
      assert.ok(entry?.deepDive?.trim(), `${cat.id}/${qId} missing English deepDive`);
      assert.match(entry.deepDive!, /^## .+/m, `${cat.id}/${qId} deepDive missing markdown heading`);
      assert.match(
        entry.deepDive!,
        /\[Reference\]\(https:\/\/[^)]+\)$/,
        `${cat.id}/${qId} deepDive missing [Reference](https://...) link`,
      );
      totalQuestions += 1;
    }
  }

  assert.equal(totalQuestions, 291);
});

test('localizeCategory prefers DB i18n.en over static fallback pack and clears FR deepDiveHref', () => {
  const baseCategory: InterviewCategory = {
    id: 'java',
    title: 'Java FR',
    description: 'Desc FR',
    color: '#000',
    i18n: { en: { title: 'Java EN', description: 'Desc EN' } },
    sections: [
      {
        id: 'sec-1',
        title: 'Section FR',
        i18n: { en: { title: 'Section EN' } },
        questions: [
          {
            id: 'q-static',
            question: 'Question FR ?',
            answer: 'Réponse FR',
            example: 'Exemple FR',
            deepDiveHref: '/catalog-snapshots/fr.json',
            i18n: { en: { question: 'Question EN?' } },
          },
          {
            id: 'q-db',
            question: 'DB FR ?',
            answer: 'Réponse DB FR',
            example: 'Exemple DB FR',
            deepDiveHref: '/catalog-snapshots/fr-db.json',
            i18n: {
              en: {
                question: 'DB EN?',
                answer: 'Admin DB Answer EN',
                example: 'Admin DB Example EN',
                deepDiveHref: '/catalog-snapshots/en-db.json',
              },
            },
          },
        ],
      },
    ],
  };

  const fallbackPack: QuestionContentPack = {
    'q-static': {
      answer: 'Static Pack Answer EN',
      example: 'Static Pack Example EN',
      deepDive: '## Static EN Deep Dive',
    },
    'q-db': {
      answer: 'Static Overridden Answer',
      example: 'Static Overridden Example',
      deepDive: '## Static Overridden Deep Dive',
    },
  };

  const localized = localizeCategory(baseCategory, 'en', fallbackPack);
  const [qStatic, qDb] = localized.sections[0]!.questions;

  assert.equal(qStatic?.answer, 'Static Pack Answer EN');
  assert.equal(qStatic?.example, 'Static Pack Example EN');
  assert.equal(qStatic?.deepDive, '## Static EN Deep Dive');
  assert.equal(qStatic?.deepDiveHref, undefined);
  assert.equal(qStatic?.i18n?.en?.deepDive, '## Static EN Deep Dive');

  assert.equal(qDb?.answer, 'Admin DB Answer EN');
  assert.equal(qDb?.example, 'Admin DB Example EN');
  assert.equal(qDb?.deepDiveHref, '/catalog-snapshots/en-db.json');
});

test('English slugification strips English stop words while keeping French slugs unchanged', () => {
  assert.equal(
    slugifyQuestion('Quels sont les types primitifs et que coûte l’autoboxing en Java ?', 'fr'),
    'types-primitifs-coute-autoboxing-java',
  );
  assert.equal(
    slugifyQuestion('What are primitive types and what are the costs of autoboxing in Java?', 'en'),
    'primitive-types-costs-autoboxing-java',
  );
  assert.deepEqual(
    questionPathSegments('java-v6-primitives', 'What are primitive types and what are the costs of autoboxing in Java?', 'en'),
    ['/en', 'question', 'java-v6-primitives', 'primitive-types-costs-autoboxing-java'],
  );
  assert.equal(
    questionRoutePath('java-v6-primitives', 'What are primitive types and what are the costs of autoboxing in Java?', 'en'),
    'en/question/java-v6-primitives/primitive-types-costs-autoboxing-java',
  );
  assert.equal(
    questionUrlPath('java-v6-primitives', 'What are primitive types and what are the costs of autoboxing in Java?', 'en'),
    '/en/question/java-v6-primitives/primitive-types-costs-autoboxing-java',
  );
});

test('localizeRouterUrl maps cleanly between French root and English /en trees', () => {
  assert.equal(homeRoutePath('fr'), '');
  assert.equal(homeRoutePath('en'), 'en');
  assert.equal(aboutRoutePath('fr'), 'a-propos');
  assert.equal(aboutRoutePath('en'), 'en/about');
  assert.equal(categoryRoutePath('java', 'fr'), 'java');
  assert.equal(categoryRoutePath('java', 'en'), 'en/java');

  assert.equal(isEnglishUrl('/en'), true);
  assert.equal(isEnglishUrl('/en/java?q=gc'), true);
  assert.equal(isEnglishUrl('/java'), false);
  assert.equal(isEnglishUrl('/engineering'), false);

  assert.equal(localizeRouterUrl('/', 'en'), '/en');
  assert.equal(localizeRouterUrl('/en', 'fr'), '/');
  assert.equal(localizeRouterUrl('/a-propos', 'en'), '/en/about');
  assert.equal(localizeRouterUrl('/en/about', 'fr'), '/a-propos');
  assert.equal(localizeRouterUrl('/java?q=gc', 'en'), '/en/java?q=gc');
  assert.equal(localizeRouterUrl('/en/java?q=gc', 'fr'), '/java?q=gc');
  assert.equal(localizeRouterUrl('/question/db-1/old-slug', 'en'), '/en/question/db-1');
  assert.equal(localizeRouterUrl('/en/question/db-1/en-slug', 'fr'), '/question/db-1');
  assert.equal(localizeRouterUrl('/admin/questions', 'en'), null);
});

test('English SEO snippets and slugs are unique and well-sized across all 291 questions', () => {
  const enPaths = new Set<string>();
  for (const cat of interviewCategories) {
    for (const sec of cat.sections) {
      for (const q of sec.questions) {
        const enTitle = q.i18n?.en?.question?.trim();
        const enAnswer = q.i18n?.en?.answer?.trim();
        assert.ok(enTitle, `Missing EN question title for ${q.id}`);
        assert.ok(enAnswer, `Missing EN answer for ${q.id}`);
        const enPath = questionUrlPath(q.id, enTitle, 'en');
        assert.ok(!enPaths.has(enPath), `Duplicate EN question URL: ${enPath}`);
        enPaths.add(enPath);
        const plain = enAnswer.replace(/[*#`_\n]+/g, ' ').replace(/\s+/g, ' ').trim();
        const snippet = plain.length <= 160 ? plain : plain.slice(0, 157).replace(/\s+\S*$/, '').trimEnd() + '…';
        assert.ok(
          snippet.length >= 70 && snippet.length <= 160,
          `EN description out of 70-160 char SEO window (${snippet.length}) for ${q.id}`,
        );
      }
    }
  }
  assert.equal(enPaths.size, 291);
});

