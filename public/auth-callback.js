(function () {
  var statusEl = document.getElementById('status');
  var search = new URLSearchParams(window.location.search);
  var rawHash = window.location.hash ? window.location.hash.replace(/^#/, '') : '';
  var hash = new URLSearchParams(rawHash);

  var error =
    search.get('error_description') ||
    search.get('error') ||
    hash.get('error_description') ||
    hash.get('error');
  var code = search.get('code');
  var accessToken = hash.get('access_token');
  var refreshToken = hash.get('refresh_token');

  var payload = null;
  if (error) {
    payload = { type: 'PRISM_SUPABASE_OAUTH_ERROR', error: error };
  } else if (code) {
    payload = { type: 'PRISM_SUPABASE_OAUTH_CODE', code: code };
  } else if (accessToken && refreshToken) {
    payload = {
      type: 'PRISM_SUPABASE_OAUTH_TOKENS',
      access_token: accessToken,
      refresh_token: refreshToken,
    };
  } else {
    payload = { type: 'PRISM_SUPABASE_OAUTH_ERROR', error: 'access_denied' };
  }

  if (window.opener && !window.opener.closed) {
    try {
      window.opener.postMessage(payload, window.location.origin);
      if (statusEl) {
        statusEl.textContent = error
          ? 'Connexion interrompue. Vous pouvez fermer cette fenêtre.'
          : 'Connexion réussie. Cette fenêtre va se fermer automatiquement.';
      }
      window.close();
      return;
    } catch (_err) {
      // Fall back to top-level navigation if opener is unreachable.
    }
  }

  window.location.replace('/' + window.location.search + window.location.hash);
})();
