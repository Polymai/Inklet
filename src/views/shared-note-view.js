function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}

export function renderSharedNoteView({
  loading,
  error,
  note,
}) {
  const screen = document.createElement('section');
  screen.className = 'shared-screen';

  const card = document.createElement('article');
  card.className = 'shared-card';

  if (loading) {
    const loadingTitle = document.createElement('h2');
    loadingTitle.className = 'panel-title';
    loadingTitle.textContent = 'Opening shared note';

    const loadingCopy = document.createElement('p');
    loadingCopy.className = 'loading-copy';
    loadingCopy.textContent = 'Please wait a moment.';

    card.append(loadingTitle, loadingCopy);
    screen.append(card);
    return screen;
  }

  if (error || !note) {
    const empty = document.createElement('div');
    empty.className = 'shared-empty';

    const emptyTitle = document.createElement('h2');
    emptyTitle.className = 'empty-title';
    emptyTitle.textContent = 'This note is unavailable';

    const emptyCopy = document.createElement('p');
    emptyCopy.className = 'empty-copy';
    emptyCopy.textContent = error || 'The link may be old, disabled, or incomplete.';

    empty.append(emptyTitle, emptyCopy);
    card.append(empty);
    screen.append(card);
    return screen;
  }

  const title = document.createElement('h1');
  title.className = 'shared-title';
  title.textContent = note.title || 'Untitled note';

  const meta = document.createElement('div');
  meta.className = 'shared-meta';
  meta.textContent = `Read-only link • Updated ${formatDate(note.updated_at)}`;

  const body = document.createElement('div');
  body.className = 'shared-body';
  body.textContent = note.content || 'No content.';

  card.append(title, meta, body);
  screen.append(card);
  return screen;
}