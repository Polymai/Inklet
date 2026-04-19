export function parseHash(hash = window.location.hash) {
  const cleaned = hash.replace(/^#/, '');
  const parts = cleaned.split('/').filter(Boolean);

  if (!parts.length || parts[0] === 'auth') {
    return { name: 'auth', noteId: null, shareToken: null };
  }

  if (parts[0] === 'app') {
    return { name: 'app', noteId: parts[1] || null, shareToken: null };
  }

  if (parts[0] === 'share') {
    return {
      name: 'share',
      noteId: null,
      shareToken: parts[1] ? decodeURIComponent(parts[1]) : null,
    };
  }

  return { name: 'auth', noteId: null, shareToken: null };
}

export function navigateToAuth() {
  window.location.hash = '#/auth';
}

export function navigateToApp(noteId = null) {
  window.location.hash = noteId ? `#/app/${noteId}` : '#/app';
}

export function navigateToShare(shareToken) {
  window.location.hash = `#/share/${encodeURIComponent(shareToken)}`;
}

export function subscribeToRouteChange(listener) {
  const handleChange = () => listener(parseHash());
  window.addEventListener('hashchange', handleChange);
  return () => window.removeEventListener('hashchange', handleChange);
}