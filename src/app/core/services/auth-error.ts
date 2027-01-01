import type { Locale } from '@shared/i18n/translations';

export const PASSWORD_MIN_LENGTH = 12;

export interface PasswordProgress {
  length: number;
  minLength: number;
  satisfied: boolean;
  remaining: number;
}

export function evaluatePasswordLength(password: string, minLength = PASSWORD_MIN_LENGTH): PasswordProgress {
  const length = password.length;
  const remaining = Math.max(0, minLength - length);
  return {
    length,
    minLength,
    satisfied: length >= minLength,
    remaining,
  };
}

/**
 * Translates raw Supabase Auth error messages into clear, user-friendly French or English
 * messages without exposing technical internals.
 */
export function formatAuthError(rawMessage: string | null | undefined, locale: Locale = 'fr'): string | null {
  if (!rawMessage) return null;
  const msg = rawMessage.trim();
  if (!msg) return null;

  const en = locale === 'en';
  const lower = msg.toLowerCase();

  if (
    lower.includes('invalid login credentials') ||
    lower.includes('invalid email or password') ||
    lower.includes('invalid grant')
  ) {
    return en ? 'Incorrect email or password.' : 'Email ou mot de passe incorrect.';
  }

  if (lower.includes('email not confirmed')) {
    return en
      ? 'Please confirm your email address via the link we sent before signing in.'
      : 'Confirmez votre adresse email via le lien reçu avant de vous connecter.';
  }

  if (
    lower.includes('user already registered') ||
    lower.includes('already been registered') ||
    lower.includes('already exists')
  ) {
    return en
      ? 'An account already exists with this email. Sign in or reset your password.'
      : 'Un compte existe déjà avec cette adresse email. Connectez-vous ou réinitialisez votre mot de passe.';
  }

  if (
    lower.includes('rate limit') ||
    lower.includes('too many requests') ||
    lower.includes('security purposes, you can only request this')
  ) {
    return en
      ? 'Too many attempts. Please wait a moment before trying again.'
      : 'Trop de tentatives. Patientez quelques instants avant de réessayer.';
  }

  if (
    lower.includes('password should be at least') ||
    lower.includes('weak password') ||
    lower.includes('12 caractères')
  ) {
    return en
      ? `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`
      : `Le mot de passe doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères.`;
  }

  if (lower.includes('new password should be different')) {
    return en
      ? 'Please choose a new password different from your previous one.'
      : 'Choisissez un nouveau mot de passe différent de l’ancien.';
  }

  if (
    lower.includes('invalid email') ||
    lower.includes('unable to validate email') ||
    lower.includes('email address') && lower.includes('invalid')
  ) {
    return en ? 'Invalid email address.' : 'Adresse email invalide.';
  }

  if (
    lower.includes('expired') ||
    lower.includes('otp_expired') ||
    lower.includes('token has expired')
  ) {
    return en
      ? 'This link has expired. Please request a new reset link.'
      : 'Ce lien a expiré. Demandez un nouveau lien de réinitialisation.';
  }

  if (
    lower.includes('failed to fetch') ||
    lower.includes('network') ||
    lower.includes('fetch') ||
    lower.includes('timeout')
  ) {
    return en
      ? 'Network error. Please check your connection and try again.'
      : 'Connexion réseau impossible. Vérifiez votre connexion et réessayez.';
  }

  if (
    lower.includes('provider is not enabled') ||
    lower.includes('unsupported provider')
  ) {
    return en
      ? 'Google sign-in is not yet enabled in the Supabase configuration.'
      : 'La connexion avec Google n’est pas encore activée dans la configuration Supabase.';
  }

  if (
    lower.includes('access_denied') ||
    lower.includes('user denied') ||
    lower.includes('cancelled') ||
    lower.includes('canceled')
  ) {
    return en ? 'Google sign-in cancelled.' : 'Connexion Google annulée.';
  }

  if (lower.includes('session') && (lower.includes('récupération') || lower.includes('recovery'))) {
    return msg;
  }

  if (!en && /[àâçéèêëîïôùûüÿœæ]/i.test(msg)) {
    return msg;
  }

  return en ? 'Something went wrong. Please try again.' : 'Une erreur est survenue. Veuillez réessayer.';
}
