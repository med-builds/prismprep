import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ABOUT_FAQS,
  ABOUT_PRINCIPLES,
  ABOUT_SOURCES,
  DICTIONARIES,
  SHORTCUT_ITEMS,
  translate,
  type TranslationKey,
} from '../src/app/shared/i18n/translations';
import { formatAuthError } from '../src/app/core/services/auth-error';
import { categoryEditorialIntro } from '../src/app/features/interview/data/category-seo';
import { buildLearningPath, getTracks } from '../src/app/features/interview/state/learning-path';
import type { InterviewCategory } from '../src/app/core/models/interview.models';

test('FR and EN dictionaries have identical keys and non-empty values', () => {
  const frKeys = Object.keys(DICTIONARIES.fr).sort();
  const enKeys = Object.keys(DICTIONARIES.en).sort();
  assert.deepEqual(enKeys, frKeys);

  for (const key of frKeys as TranslationKey[]) {
    assert.ok(DICTIONARIES.fr[key].trim().length > 0, `Empty FR value for ${key}`);
    assert.ok(DICTIONARIES.en[key].trim().length > 0, `Empty EN value for ${key}`);
  }
});

test('FR and EN placeholder parameters match for every translation key', () => {
  const placeholderRe = /\{([a-zA-Z0-9_]+)\}/g;
  const extract = (text: string) => [...text.matchAll(placeholderRe)].map(m => m[1]).sort();

  for (const key of Object.keys(DICTIONARIES.fr) as TranslationKey[]) {
    const frParams = extract(DICTIONARIES.fr[key]);
    const enParams = extract(DICTIONARIES.en[key]);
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

test('structured About and Shortcuts datasets match cardinality in FR and EN', () => {
  assert.equal(ABOUT_PRINCIPLES.en.length, ABOUT_PRINCIPLES.fr.length);
  assert.equal(ABOUT_SOURCES.en.length, ABOUT_SOURCES.fr.length);
  assert.equal(ABOUT_FAQS.en.length, ABOUT_FAQS.fr.length);
  assert.equal(SHORTCUT_ITEMS.en.length, SHORTCUT_ITEMS.fr.length);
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
