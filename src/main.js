import {
  getCurrentSession,
  onAuthStateChange,
  signInWithEmail,
  signOutUser,
  signUpWithEmail,
} from './api/auth.js';
import {
  createNote,
  deleteNote,
  disableShare,
  enableShare,
  fetchSharedNote,
  listNotes,
  updateNote,
} from './api/notes.js';
import { renderAppShell } from './components/app-shell.js';
import {
  navigateToApp,
  navigateToAuth,
  parseHash,
  subscribeToRouteChange,
} from './lib/router.js';
import {
  clearMessage,
  getSelectedNote,
  getState,
  setAuthFeedback,
  setAuthMode,
  setLoading,
  setMessage,
  setNotes,
  setNotesError,
  setRoute,
  setSaveError,
  setSelectedNoteId,
  setSession,
  setSharedError,
  setSharedNote,
  subscribeState,
} from './lib/state.js';
import { renderAuthView } from './views/auth-view.js';
import { renderEditorView } from './views/editor-view.js';
import { renderNotesListView } from './views/notes-list-view.js';
import { renderSharedNoteView } from './views/shared-note-view.js';

const root = document.getElementById('app');

let activeUserId = null;
let notesHydratedForUser = null;
let sharedTokenLoaded = null;

function sortNotes(notes) {
  return [...notes].sort(
    (left, right) => new Date(right.updated_at).getTime() - new Date(left.updated_at).getTime(),
  );
}

function upsertNote(note) {
  const next = sortNotes([
    note,
    ...getState().notes.filter((item) => item.id !== note.id),
  ]);
  setNotes(next);
}

function buildShareUrl(shareToken) {
  return `${window.location.origin}${window.location.pathname}#/share/${shareToken}`;
}

async function copyText(value) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }

  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.setAttribute('readonly', 'true');
  textarea.style.position = 'absolute';
  textarea.style.left = '-9999px';
  document.body.append(textarea);
  textarea.select();
  document.execCommand('copy');
  textarea.remove();
}

function syncSelectionWithRoute() {
  const state = getState();

  if (state.route.name !== 'app') {
    return;
  }

  if (!state.notes.length) {
    if (state.selectedNoteId) {
      setSelectedNoteId(null);
    }

    if (state.route.noteId) {
      navigateToApp();
    }

    return;
  }

  const selected =
    state.notes.find((note) => note.id === state.route.noteId) ||
    state.notes.find((note) => note.id === state.selectedNoteId) ||
    state.notes[0];

  if (selected.id !== state.selectedNoteId) {
    setSelectedNoteId(selected.id);
  }

  if (state.route.noteId !== selected.id) {
    navigateToApp(selected.id);
  }
}

async function loadNotes() {
  const state = getState();
  const userId = state.session?.user?.id;

  if (!userId || state.loading.notes) {
    return;
  }

  setLoading('notes', true);
  setNotesError('');

  const { data, error } = await listNotes();

  setLoading('notes', false);

  if (error) {
    setNotesError(error.message || 'Could not load notes.');
    return;
  }

  notesHydratedForUser = userId;
  setNotes(sortNotes(data || []));
  syncSelectionWithRoute();
}

async function loadSharedNote(shareToken) {
  setLoading('shared', true);
  setSharedError('');
  setSharedNote(null);

  const { data, error } = await fetchSharedNote(shareToken);

  setLoading('shared', false);

  if (error || !data) {
    setSharedError('This note is unavailable.');
    return;
  }

  sharedTokenLoaded = shareToken;
  setSharedNote(data);
}

async function applyRoute(route) {
  setRoute(route);

  if (route.name === 'share') {
    if (!route.shareToken) {
      setSharedError('This link is incomplete.');
      setSharedNote(null);
      return;
    }

    if (sharedTokenLoaded === route.shareToken && getState().sharedNote) {
      return;
    }

    await loadSharedNote(route.shareToken);
    return;
  }

  sharedTokenLoaded = null;
  setSharedNote(null);
  setSharedError('');

  const state = getState();

  if (!state.session) {
    if (route.name !== 'auth') {
      navigateToAuth();
    }
    return;
  }

  if (route.name === 'auth') {
    navigateToApp(state.selectedNoteId);
    return;
  }

  if (notesHydratedForUser !== state.session.user.id) {
    await loadNotes();
    return;
  }

  syncSelectionWithRoute();
}

function handleSessionChange(session) {
  const userId = session?.user?.id || null;

  if (userId !== activeUserId) {
    activeUserId = userId;
    notesHydratedForUser = null;
    setNotes([]);
    setSelectedNoteId(null);
    setSaveError('');
    setNotesError('');
  }

  setSession(session);

  if (!session) {
    if (getState().route.name !== 'share') {
      navigateToAuth();
    }
    return;
  }

  if (getState().route.name === 'auth') {
    navigateToApp();
    return;
  }

  if (getState().route.name === 'app' && notesHydratedForUser !== userId) {
    loadNotes();
  }
}

async function handleAuthSubmit({ mode, email, password }) {
  clearMessage();
  setAuthFeedback({ error: '', info: '' });

  if (!email || !password) {
    setAuthFeedback({ error: 'Enter both email and password.', info: '' });
    return;
  }

  setLoading('auth', true);

  if (mode === 'login') {
    const { error } = await signInWithEmail(email, password);
    setLoading('auth', false);

    if (error) {
      setAuthFeedback({ error: error.message || 'Could not sign in.', info: '' });
      return;
    }

    setAuthFeedback({ error: '', info: 'Signed in.' });
    return;
  }

  const { data, error } = await signUpWithEmail(email, password);
  setLoading('auth', false);

  if (error) {
    setAuthFeedback({ error: error.message || 'Could not sign up.', info: '' });
    return;
  }

  if (data.session) {
    setAuthFeedback({ error: '', info: 'Account ready.' });
    return;
  }

  setAuthMode('login');
  setAuthFeedback({
    error: '',
    info: 'Check your email to confirm your account, then log in here.',
  });
}

async function handleSignOut() {
  clearMessage();
  await signOutUser();
}

async function handleCreateNote() {
  clearMessage();
  setSaveError('');
  setLoading('save', true);

  const { data, error } = await createNote();

  setLoading('save', false);

  if (error || !data) {
    setSaveError(error?.message || 'Could not create note.');
    return;
  }

  upsertNote(data);
  setMessage({ type: 'success', text: 'Note created.' });
  navigateToApp(data.id);
}

async function handleSaveNote({ id, title, content }) {
  clearMessage();
  setSaveError('');
  setLoading('save', true);

  const { data, error } = await updateNote(id, { title, content });

  setLoading('save', false);

  if (error || !data) {
    setSaveError(error?.message || 'Could not save note.');
    return;
  }

  upsertNote(data);
  setMessage({ type: 'success', text: 'Saved.' });
}

async function handleDeleteNote(noteId) {
  if (!window.confirm('Delete this note?')) {
    return;
  }

  clearMessage();
  setSaveError('');
  setLoading('save', true);

  const { error } = await deleteNote(noteId);

  setLoading('save', false);

  if (error) {
    setSaveError(error.message || 'Could not delete note.');
    return;
  }

  const nextNotes = getState().notes.filter((note) => note.id !== noteId);
  setNotes(nextNotes);
  setMessage({ type: 'info', text: 'Note deleted.' });

  if (!nextNotes.length) {
    setSelectedNoteId(null);
    navigateToApp();
    return;
  }

  navigateToApp(nextNotes[0].id);
}

async function handleToggleShare(note) {
  clearMessage();
  setSaveError('');
  setLoading('save', true);

  const response = note.is_shared
    ? await disableShare(note.id)
    : await enableShare(note.id);

  setLoading('save', false);

  if (response.error || !response.data) {
    setSaveError(response.error?.message || 'Could not update sharing.');
    return;
  }

  upsertNote(response.data);
  setMessage({
    type: 'success',
    text: response.data.is_shared ? 'Share link is live.' : 'Sharing turned off.',
  });
}

async function handleCopyShare(note) {
  if (!note.share_token) {
    setMessage({ type: 'error', text: 'Turn sharing on first.' });
    return;
  }

  try {
    await copyText(buildShareUrl(note.share_token));
    setMessage({ type: 'success', text: 'Link copied.' });
  } catch {
    setMessage({ type: 'error', text: 'Copy failed.' });
  }
}

function renderLoadingPanel() {
  const panel = document.createElement('section');
  panel.className = 'loading-panel';

  const title = document.createElement('h2');
  title.className = 'panel-title';
  title.textContent = 'Loading Inklet';

  const copy = document.createElement('p');
  copy.className = 'loading-copy';
  copy.textContent = 'Preparing your notes workspace.';

  panel.append(title, copy);
  return panel;
}

function render() {
  const state = getState();
  let content;

  if (state.route.name === 'share') {
    content = renderSharedNoteView({
      loading: state.loading.shared,
      error: state.errors.shared,
      note: state.sharedNote,
    });
  } else if (state.loading.boot) {
    content = renderLoadingPanel();
  } else if (!state.session) {
    content = renderAuthView({
      mode: state.authView.mode,
      loading: state.loading.auth,
      error: state.authView.error,
      info: state.authView.info,
      onModeChange: setAuthMode,
      onSubmit: handleAuthSubmit,
    });
  } else {
    const workspace = document.createElement('section');
    workspace.className = 'workspace-grid';

    workspace.append(
      renderNotesListView({
        notes: state.notes,
        selectedNoteId: state.selectedNoteId,
        loading: state.loading.notes || state.loading.save,
        error: state.errors.notes,
        onCreate: handleCreateNote,
        onSelect: (noteId) => navigateToApp(noteId),
        onCopyShare: handleCopyShare,
        onToggleShare: handleToggleShare,
        onDelete: handleDeleteNote,
      }),
      renderEditorView({
        note: getSelectedNote(),
        loading: state.loading.save,
        error: state.errors.save,
        onSave: handleSaveNote,
        onDelete: handleDeleteNote,
      }),
    );

    content = workspace;
  }

  const shell = renderAppShell({
    session: state.session,
    routeName: state.route.name,
    message: state.message,
    content,
    onSignOut: handleSignOut,
    onGoHome: () => navigateToApp(getState().selectedNoteId),
    onGoAuth: navigateToAuth,
  });

  root.replaceChildren(shell);
}

async function bootstrap() {
  subscribeState(render);

  onAuthStateChange((_event, session) => {
    handleSessionChange(session);
  });

  subscribeToRouteChange((route) => {
    applyRoute(route);
  });

  setRoute(parseHash());

  const { data } = await getCurrentSession();
  handleSessionChange(data.session);
  setLoading('boot', false);

  await applyRoute(parseHash());
}

bootstrap();