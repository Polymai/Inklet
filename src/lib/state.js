const state = {
  route: { name: 'auth', noteId: null, shareToken: null },
  session: null,
  notes: [],
  selectedNoteId: null,
  sharedNote: null,
  loading: {
    boot: true,
    auth: false,
    notes: false,
    shared: false,
    save: false,
  },
  message: null,
  authView: {
    mode: 'login',
    error: '',
    info: '',
  },
  errors: {
    notes: '',
    shared: '',
    save: '',
  },
};

const listeners = new Set();

function snapshot() {
  return {
    route: { ...state.route },
    session: state.session,
    notes: [...state.notes],
    selectedNoteId: state.selectedNoteId,
    sharedNote: state.sharedNote ? { ...state.sharedNote } : null,
    loading: { ...state.loading },
    message: state.message ? { ...state.message } : null,
    authView: { ...state.authView },
    errors: { ...state.errors },
  };
}

function emit() {
  const next = snapshot();
  listeners.forEach((listener) => listener(next));
}

export function getState() {
  return snapshot();
}

export function subscribeState(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setRoute(route) {
  state.route = { ...route };
  emit();
}

export function setSession(session) {
  state.session = session;
  emit();
}

export function setNotes(notes) {
  state.notes = [...notes];
  emit();
}

export function setSelectedNoteId(noteId) {
  state.selectedNoteId = noteId;
  emit();
}

export function setSharedNote(note) {
  state.sharedNote = note ? { ...note } : null;
  emit();
}

export function setLoading(key, value) {
  state.loading = { ...state.loading, [key]: value };
  emit();
}

export function setMessage(message) {
  state.message = message ? { ...message } : null;
  emit();
}

export function clearMessage() {
  state.message = null;
  emit();
}

export function setAuthMode(mode) {
  state.authView = { ...state.authView, mode };
  emit();
}

export function setAuthFeedback({ error = '', info = '' }) {
  state.authView = { ...state.authView, error, info };
  emit();
}

export function setNotesError(message) {
  state.errors = { ...state.errors, notes: message };
  emit();
}

export function setSharedError(message) {
  state.errors = { ...state.errors, shared: message };
  emit();
}

export function setSaveError(message) {
  state.errors = { ...state.errors, save: message };
  emit();
}

export function getSelectedNote() {
  return state.notes.find((note) => note.id === state.selectedNoteId) || null;
}