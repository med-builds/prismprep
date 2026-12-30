import { evaluatePasswordLength, formatAuthError, PASSWORD_MIN_LENGTH } from './auth-error';

describe('auth-error helpers', () => {
  it('translates common Supabase auth errors into clear French messages', () => {
    expect(formatAuthError(null)).toBeNull();
    expect(formatAuthError('')).toBeNull();
    expect(formatAuthError('Invalid login credentials')).toBe('Email ou mot de passe incorrect.');
    expect(formatAuthError('Email not confirmed')).toContain('Confirmez votre adresse email');
    expect(formatAuthError('User already registered')).toContain('Un compte existe déjà');
    expect(formatAuthError('For security purposes, you can only request this after 45 seconds.')).toContain('Trop de tentatives');
    expect(formatAuthError('Password should be at least 12 characters')).toContain('12 caractères');
    expect(formatAuthError('New password should be different from the old password.')).toContain('différent');
    expect(formatAuthError('Token has expired or is invalid')).toContain('expiré');
    expect(formatAuthError('Failed to fetch')).toContain('Connexion réseau impossible');
    expect(formatAuthError('Unsupported provider: provider is not enabled')).toContain('Google n’est pas encore activée');
    expect(formatAuthError('access_denied')).toBe('Connexion Google annulée.');
  });

  it('falls back cleanly for unknown English technical errors while preserving French messages', () => {
    expect(formatAuthError('Unexpected PostgreSQL constraint failure 500')).toBe('Une erreur est survenue. Veuillez réessayer.');
    expect(formatAuthError('Session de récupération non valide.')).toBe('Session de récupération non valide.');
  });

  it('evaluates password length progress accurately', () => {
    expect(evaluatePasswordLength('')).toEqual({
      length: 0,
      minLength: PASSWORD_MIN_LENGTH,
      satisfied: false,
      remaining: 12,
    });
    expect(evaluatePasswordLength('abcdef')).toEqual({
      length: 6,
      minLength: 12,
      satisfied: false,
      remaining: 6,
    });
    expect(evaluatePasswordLength('twelvechars!')).toEqual({
      length: 12,
      minLength: 12,
      satisfied: true,
      remaining: 0,
    });
  });
});
