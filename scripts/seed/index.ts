import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  InterviewCategory,
  QuestionContentPack,
} from '@core/models/interview.models';
import { javaCategory } from './questions/data-java';
import { springCategory } from './questions/data-spring';
import { angularCategory } from './questions/data-angular';
import { databasesCategory } from './questions/data-databases';
import { architectureCategory } from './questions/data-architecture';
import { systemDesignCategory } from './questions/data-system-design';
import { restApiCategory } from './questions/data-rest-api';
import { securityCategory } from './questions/data-security';
import { devopsCategory } from './questions/data-devops';
import { gitCategory } from './questions/data-git';
import { aiCategory } from './questions/data-ai';
import { behavioralCategory } from './questions/data-behavioral';

const EN_CONTENT_DIR = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../../public/content/en',
);

function attachEnglishContent(category: InterviewCategory): InterviewCategory {
  const packPath = resolve(EN_CONTENT_DIR, `${category.id}.json`);
  const pack = JSON.parse(readFileSync(packPath, 'utf8')) as QuestionContentPack;

  return {
    ...category,
    sections: category.sections.map((section) => ({
      ...section,
      questions: section.questions.map((question) => {
        const entry = pack[question.id];
        if (!entry) return question;
        return {
          ...question,
          i18n: {
            ...question.i18n,
            en: {
              ...question.i18n?.en,
              ...(entry.answer ? { answer: entry.answer } : {}),
              ...(entry.example ? { example: entry.example } : {}),
              ...(entry.deepDive ? { deepDive: entry.deepDive } : {}),
            },
          },
        };
      }),
    })),
  };
}

export const interviewCategories: InterviewCategory[] = [
  javaCategory,
  gitCategory,
  databasesCategory,
  restApiCategory,
  securityCategory,
  springCategory,
  angularCategory,
  architectureCategory,
  systemDesignCategory,
  devopsCategory,
  aiCategory,
  behavioralCategory,
].map(attachEnglishContent);

/**
 * Maps retired duplicate/merged question IDs from the v1 21-category catalog to
 * their surviving canonical IDs so user bookmarks, notes, and progress migrate
 * cleanly without data loss.
 */
export const RETIRED_QUESTION_REMAP: Readonly<Record<string, string>> = {
  // Architecture / OOP / Design Patterns merges
  'arch-2': 'arch-3',
  'arch-6': 'arch-5',
  'arch-7': 'sd-6',
  'oop-1': 'arch-5',
  'oop-5': 'oop-8',
  'oop-9': 'oop-8',
  'dp-1': 'dp-8',
  'dp-2': 'dp-7',
  'dp-3': 'dp-7',
  'dp-4': 'dp-5',
  'dp-6': 'dp-5',
  // Databases & SQL merges
  'db-3': 'sql-11',
  'db-4': 'sql-12',
  'db-8': 'db-1',
  'sql-2': 'sql-1',
  'sql-6': 'sql-5',
  // System Design / Microservices / Performance merges
  'ms-1': 'arch-1',
  'ms-2': 'arch-1',
  'ms-3': 'arch-1',
  'ms-8': 'ms-7',
  'ms-9': 'sd-6',
  'sd-4': 'sd-1',
  'sd-7': 'sd-6',
  'perf-3': 'perf-1',
  'perf-4': 'sd-3',
  'perf-5': 'sd-2',
  'perf-7': 'ng-4',
  // API & Security merges
  'api-4': 'api-2',
  'api-8': 'sd-12',
  'api-9': 'sec-4',
  'api-11': 'sec-1',
  'sec-5': 'sec-2',
  'sec-9': 'sec-8',
  'sec-11': 'sec-10',
  // DevOps / Cloud / Linux merges
  'dv-1': 'dv-2',
  'dv-10': 'dv-9',
  'cloud-5': 'dv-8',
  'cloud-6': 'cloud-8',
  'cloud-7': 'cloud-8',
  'linux-3': 'linux-2',
  // Git & Methodology merges
  'git-5': 'git-12',
  'git-7': 'git-9',
  'git-8': 'git-9',
  'git-10': 'git-9',
  'git-16': 'git-12',
  'git-19': 'git-9',
  'git-20': 'git-12',
  'git-21': 'git-12',
  'meth-1': 'meth-2',
  'meth-4': 'meth-2',
  'meth-9': 'beh-10',
  // Java / Spring / Angular merges
  'java-3': 'java-5',
  'java-6': 'java-5',
  'java-7': 'java-10',
  'java-11': 'java-13',
  'java-12': 'java-13',
  'java-21': 'java-22',
  'java-23': 'java-22',
  'java-25': 'java-20',
  'sp-1': 'sp-14',
  'sp-4': 'sp-2',
  'sp-5': 'sp-2',
  'sp-6': 'sp-14',
  'sp-8': 'sp-20',
  'sp-13': 'sp-17',
  'sp-15': 'sp-17',
  'ng-1': 'ng-12',
  'ng-3': 'ng-13',
  'ng-5': 'ng-4',
  'ng-7': 'ng-11',
  // Behavioral & HR merges
  'rh-3': 'rh-11',
  'rh-25': 'beh-2',
  'rh-28': 'rh-13',
  'beh-4': 'beh-3',
  'beh-6': 'beh-10',
  'beh-7': 'beh-5',
  'beh-9': 'beh-5',
  'beh-11': 'beh-10',
  'beh-12': 'beh-5',
};

export type {
  InterviewCategory,
  InterviewSection,
  InterviewQuestion,
} from '@core/models/interview.models';
