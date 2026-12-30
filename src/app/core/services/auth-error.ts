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
 * Translates raw Supabase Auth English error messages into clear, user-friendly French messages
 * without exposing technical internals.
 */
export function formatAuthError(rawMessage: string | null | undefined): string | null {
  if (!rawMessage) return null;
  const msg = rawMessage.trim();
  if (!msg) return null;

  const lower = msg.toLowerCase();

  if (
    lower.includes('invalid login credentials') ||
    lower.includes('invalid email or password') ||
    lower.includes('invalid grant')
  ) {
    return 'Email ou mot de passe incorrect.';
  }

  if (lower.includes('email not confirmed')) {
    return 'Confirmez votre adresse email via le lien reçu avant de vous connecter.';
  }

  if (
    lower.includes('user already registered') ||
    lower.includes('already been registered') ||
    lower.includes('already exists')
  ) {
    return 'Un compte existe déjà avec cette adresse email. Connectez-vous ou réinitialisez votre mot de passe.';
  }

  if (
    lower.includes('rate limit') ||
    lower.includes('too many requests') ||
    lower.includes('security purposes, you can only request this')
  ) {
    return 'Trop de tentatives. Patientez quelques instants avant de réessayer.';
  }

  if (
    lower.includes('password should be at least') ||
    lower.includes('weak password') ||
    lower.includes('12 caractères')
  ) {
    return `Le mot de passe doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères.`;
  }

  if (lower.includes('new password should be different')) {
    return 'Choisissez un nouveau mot de passe différent de l’ancien.';
  }

  if (
    lower.includes('invalid email') ||
    lower.includes('unable to validate email') ||
    lower.includes('email address') && lower.includes('invalid')
  ) {
    return 'Adresse email invalide.';
  }

  if (
    lower.includes('expired') ||
    lower.includes('otp_expired') ||
    lower.includes('token has expired')
  ) {
    return 'Ce lien a expiré. Demandez un nouveau lien de réinitialisation.';
  }

  if (
    lower.includes('failed to fetch') ||
    lower.includes('network') ||
    lower.includes('fetch') ||
    lower.includes('timeout')
  ) {
    return 'Connexion réseau impossible. Vérifiez votre connexion et réessayez.';
  }

  if (
    lower.includes('provider is not enabled') ||
    lower.includes('unsupported provider')
  ) {
    return 'La connexion avec Google n’est pas encore activée dans la configuration Supabase.';
  }

  if (
    lower.includes('access_denied') ||
    lower.includes('user denied') ||
    lower.includes('cancelled') ||
    lower.includes('canceled')
  ) {
    return 'Connexion Google annulée.';
  }

  if (lower.includes('session') && lower.includes('récupération')) {
    return msg;
  }

  // Already a localized French message (contains accents or known French fallback)
  if (/[àâçéèêëîïôùûüÿœæ]/i.test(msg)) {
    return msg;
  }

  return 'Une erreur est survenue. Veuillez réessayer.';
}
