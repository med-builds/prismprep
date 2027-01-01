export type Locale = 'fr' | 'en';

export interface QuestionTranslation {
  question?: string;
  answer?: string;
  example?: string;
  deepDive?: string;
  /** Build-time, content-addressed public English article; absent for live rows. */
  deepDiveHref?: string;
}

export type QuestionContentPack = Readonly<
  Record<string, Pick<QuestionTranslation, 'answer' | 'example' | 'deepDive'>>
>;

export interface SectionTranslation {
  title?: string;
}

export interface CategoryTranslation {
  title?: string;
  description?: string;
}

export type LocalizedMap<T> = Partial<Record<Exclude<Locale, 'fr'>, T>>;

export interface InterviewQuestion {
  id: string;
  question: string;
  answer: string;
  example?: string;
  code?: string;
  language?: string;
  deepDive?: string;
  /** Build-time, content-addressed public article; absent for live rows. */
  deepDiveHref?: string;
  i18n?: LocalizedMap<QuestionTranslation>;
}

export interface InterviewSection {
  id: string;
  title: string;
  questions: InterviewQuestion[];
  i18n?: LocalizedMap<SectionTranslation>;
}

export interface InterviewCategory {
  id: string;
  title: string;
  color: string;
  description: string;
  sections: InterviewSection[];
  i18n?: LocalizedMap<CategoryTranslation>;
}

export function localizeCategory(
  category: InterviewCategory,
  locale: Locale,
  fallbackEn?: QuestionContentPack,
): InterviewCategory {
  if (locale === 'fr') return category;
  const catTr = category.i18n?.[locale];
  return {
    ...category,
    title: catTr?.title ?? category.title,
    description: catTr?.description ?? category.description,
    sections: category.sections.map((section) => {
      const secTr = section.i18n?.[locale];
      return {
        ...section,
        title: secTr?.title ?? section.title,
        questions: section.questions.map((q) => {
          const dbTr = q.i18n?.[locale];
          const fb = locale === 'en' ? fallbackEn?.[q.id] : undefined;
          const dbHasDeepDive = Boolean(dbTr?.deepDive?.trim() || dbTr?.deepDiveHref);
          const mergedTr: QuestionTranslation | undefined =
            dbTr || fb
              ? {
                  ...dbTr,
                  answer: dbTr?.answer?.trim() ? dbTr.answer : fb?.answer,
                  example: dbTr?.example?.trim() ? dbTr.example : fb?.example,
                  deepDive: dbHasDeepDive ? dbTr?.deepDive : (fb?.deepDive ?? dbTr?.deepDive),
                }
              : undefined;
          const hasLocalizedDeepDive = Boolean(mergedTr?.deepDive?.trim());
          const localizedDeepDiveHref =
            dbTr?.deepDiveHref ?? (hasLocalizedDeepDive ? undefined : q.deepDiveHref);
          return {
            ...q,
            question: mergedTr?.question ?? q.question,
            answer: mergedTr?.answer ?? q.answer,
            example: mergedTr?.example ?? q.example,
            deepDive: mergedTr?.deepDive ?? (dbTr?.deepDiveHref ? undefined : q.deepDive),
            deepDiveHref: localizedDeepDiveHref,
            i18n: mergedTr ? { ...q.i18n, [locale]: mergedTr } : q.i18n,
          };
        }),
      };
    }),
  };
}