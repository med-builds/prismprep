export type DeepDiveAction = 'format' | 'rewrite' | 'expand' | 'review';

const EDITORIAL_STANDARD = `Editorial rules:
- Write like a senior engineer's concise reference note: concrete mechanisms, trade-offs, and real production failure modes.
- Preserve the original language (French or English). If French, use proper accents everywhere.
- Never use cookie-cutter headings ("Qu'est-ce que c'est ?", "Concept détaillé", "Bonnes pratiques", "Pièges courants") unless a specific topic genuinely warrants it; use descriptive topic-specific ## headings instead.
- Never use filler clichés ("crucial", "incontournable", "dans le monde du développement moderne", "en résumé") or em-dash spam.
- Output only the final Markdown with no preamble or commentary.`;

export function formatDeepDive(text: string): string {
  return `You are a senior technical editor. Clean up and structure this deep-dive Markdown.

Rules:
- Use ## and ### headings tailored to the topic
- Ensure fenced code blocks declare their language
- Keep paragraphs tight and scannable
${EDITORIAL_STANDARD}

Content to format:
${text}`;
}

export function rewriteDeepDive(text: string): string {
  return `You are a senior technical editor. Rewrite this deep-dive to remove boilerplate and sharpen technical depth.

Rules:
- Lead with how the mechanism works under the hood
- Show realistic trade-offs and failure modes with minimal illustrative code
- Cut generic filler and repetition
${EDITORIAL_STANDARD}

Content to rewrite:
${text}`;
}

export function expandDeepDive(text: string): string {
  return `You are a senior technical editor. Deepen this reference note with real-world engineering nuances.

Rules:
- Add edge cases, performance implications, or concrete production scenarios
- Preserve accurate existing details instead of replacing them with fluff
${EDITORIAL_STANDARD}

Content to expand:
${text}`;
}

export function reviewDeepDive(text: string): string {
  return `You are a staff engineer auditing a technical deep-dive note.

Check:
- Technical accuracy and up-to-date versions/APIs
- Clear, topic-specific structure with zero template filler
- Proper accents, clean code fences, and crisp phrasing

Return only the complete revised deep-dive Markdown.
${EDITORIAL_STANDARD}

Content to review:
${text}`;
}