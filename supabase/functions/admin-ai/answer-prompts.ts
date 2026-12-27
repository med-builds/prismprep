export type AnswerAction = 'format' | 'rewrite' | 'expand' | 'review' | 'code';

const EDITORIAL_STANDARD = `Editorial rules:
- Write like a senior engineer speaking directly in an interview: concrete, precise, zero filler.
- Preserve the original language (French or English). If French, use proper accents and typography everywhere.
- Never use generic AI clichés ("crucial", "essentiel", "incontournable", "robuste", "en résumé", "dans le monde moderne").
- Avoid em-dash spam and double-underscore emphasis (__text__).
- Output only the final content with no preamble or commentary.`;

export function formatAnswer(answer: string): string {
  return `You are a senior technical editor. Format this interview answer for clarity and scannability.

Rules:
- Keep paragraphs short and separated by blank lines
- Ensure inline code uses backticks and fenced code blocks declare their language
- Remove redundant phrasing without dropping technical facts
${EDITORIAL_STANDARD}

Content to format:
${answer}`;
}

export function rewriteAnswer(answer: string): string {
  return `You are a senior technical editor. Rewrite this interview answer so a candidate can deliver it clearly in 60–90 seconds.

Rules:
- Open with the direct answer, then explain trade-offs or a concrete production scenario
- Replace vague buzzwords with concrete mechanisms and examples
- Keep code snippets minimal and modern
${EDITORIAL_STANDARD}

Content to rewrite:
${answer}`;
}

export function expandAnswer(answer: string): string {
  return `You are a senior technical editor. Add meaningful engineering depth to this answer.

Rules:
- Add concrete trade-offs, edge cases, or production failure modes
- Explain the "why" behind each choice instead of listing generic pros/cons
- Keep the tone direct and concise
${EDITORIAL_STANDARD}

Content to expand:
${answer}`;
}

export function reviewAnswer(answer: string): string {
  return `You are a staff engineer reviewing an interview answer for technical accuracy.

Check:
- Technical correctness and up-to-date APIs/standards
- Completeness against the question asked
- Clarity, accents, and absence of fluff or boilerplate

Return only the complete revised answer.
${EDITORIAL_STANDARD}

Content to review:
${answer}`;
}

export function generateCodeExample(question: string, language: string): string {
  return `You are a senior engineer. Write a concise, idiomatic ${language} code example that directly illustrates the answer.

Rules:
- Use current, modern ${language} syntax and APIs
- Keep it minimal, realistic, and free of redundant comments
- Output only plain source code with no Markdown fences or commentary

Question:
${question}`;
}