export type DeepDiveAction = 'format' | 'rewrite' | 'expand' | 'review';
export type AnswerAction = DeepDiveAction | 'code';

export interface AiSuggestion {
  original: string;
  result: string;
  action: AnswerAction;
  timestamp: number;
}

export interface AiError {
  code: 'network' | 'rate_limit' | 'api_error' | 'empty_response' | 'unavailable';
  message: string;
}

export type AiResult = { suggestion: AiSuggestion } | { error: AiError };
