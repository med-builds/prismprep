export type Locale = 'fr' | 'en';

export interface QuestionTranslation {
  question?: string;
  answer?: string;
  example?: string;
  deepDive?: string;
}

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

export function localizeCategory(category: InterviewCategory, locale: Locale): InterviewCategory {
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
          const qTr = q.i18n?.[locale];
          return {
            ...q,
            question: qTr?.question ?? q.question,
            answer: qTr?.answer ?? q.answer,
            example: qTr?.example ?? q.example,
            deepDive: qTr?.deepDive ?? q.deepDive,
          };
        }),
      };
    }),
  };
}