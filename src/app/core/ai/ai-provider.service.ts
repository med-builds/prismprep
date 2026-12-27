import { Service, inject, signal } from '@angular/core';
import { SupabaseClientService } from '@core/services/supabase-client.service';
import type { AiError, AiResult, AiSuggestion, AnswerAction, DeepDiveAction } from '@shared/ai/ai.types';

export type { AiSuggestion, AiError, AnswerAction, DeepDiveAction };

const unavailable: AiError = { code: 'unavailable', message: 'AI assistance is not configured or unavailable.' };

@Service()
export class AiService {
  private readonly supabase = inject(SupabaseClientService).client;
  private readonly _available = signal(false);
  readonly available = this._available.asReadonly();

  async checkAvailability(): Promise<void> {
    this._available.set(false);
    try {
      const { data, error } = await this.supabase.functions.invoke<{ available: boolean }>('admin-ai', {
        body: { type: 'status' },
      });
      this._available.set(!error && data?.available === true);
    } catch {
      // An absent Edge function or session must never enable the AI controls.
    }
  }

  actAnswer(action: AnswerAction, currentContent: string, question: string, language: string): Promise<AiResult> {
    return this.call('answer', action, currentContent, question, language);
  }

  actDeepDive(action: DeepDiveAction, currentContent: string): Promise<AiResult> {
    return this.call('deepDive', action, currentContent);
  }

  private async call(field: 'answer' | 'deepDive', action: AnswerAction, content: string, question = '', language = ''): Promise<AiResult> {
    if (!this.available()) return { error: unavailable };
    try {
      const { data, error } = await this.supabase.functions.invoke<{ result: string }>('admin-ai', {
        body: { type: 'generate', field, action, content, question, language },
      });
      if (error) {
        const status = error.context instanceof Response ? error.context.status : undefined;
        if (status === 429) return { error: { code: 'rate_limit', message: 'Slow down — try again later.' } };
        if (status === 401 || status === 403 || status === 503) {
          this._available.set(false);
          return { error: unavailable };
        }
        return { error: { code: 'api_error', message: 'AI assistance failed — verify input and try again.' } };
      }
      if (typeof data?.result !== 'string' || !data.result.trim()) {
        return { error: { code: 'empty_response', message: 'AI returned no content.' } };
      }
      return { suggestion: { original: content, result: data.result.trim(), action, timestamp: Date.now() } };
    } catch {
      return { error: { code: 'network', message: 'AI unavailable — try again.' } };
    }
  }
}
