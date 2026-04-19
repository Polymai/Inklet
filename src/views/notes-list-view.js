function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}

function previewText(content) {
  const text = (content || '').trim();
  return text ? text.replace(/\s+/g, ' ').slice(0, 88) : 'No content yet.';
}

export function renderNotesListView({
  notes,
  selectedNoteId,
  loading,
  error,
  onCreate,
  onSelect,
  onCopyShare,
  onToggleShare,
  onDelete,
}) {
  const panel = document.createElement('aside');
  panel.className = 'notes-panel';

  const header = document.createElement('div');
  header.className = 'panel-header';

  const titleGroup = document.createElement('div');
  titleGroup.className = 'panel-title-group';

  const title = document.createElement('h2');
  title.className = 'panel-title';
  title.textContent = 'Your notes';

  const subtitle = document.createElement('p');
  subtitle.className = 'panel-subtitle';
  subtitle.textContent = 'Private by default. Share only when needed.';

  titleGroup.append(title, subtitle);

  const createButton = document.createElement('button');
  createButton.type = 'button';
  createButton.className = 'primary-button';
  createButton.disabled = loading;
  createButton.textContent = 'New note';
  createButton.addEventListener('click', onCreate);

  header.append(titleGroup, createButton);
  panel.append(header);

  if (error) {
    const errorBox = document.createElement('div');
    errorBox.className = 'panel-error';
    errorBox.textContent = error;
    panel.append(errorBox);
  }

  if (!notes.length) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';

    const emptyTitle = document.createElement('h3');
    emptyTitle.className = 'empty-title';
    emptyTitle.textContent = 'Nothing here yet';

    const emptyCopy = document.createElement('p');
    emptyCopy.className = 'empty-copy';
    emptyCopy.textContent = 'Create your first note to start writing and sharing clean read-only links.';

    const emptyActions = document.createElement('div');
    emptyActions.className = 'empty-actions';

    const emptyButton = document.createElement('button');
    emptyButton.type = 'button';
    emptyButton.className = 'secondary-button';
    emptyButton.disabled = loading;
    emptyButton.textContent = 'Create first note';
    emptyButton.addEventListener('click', onCreate);

    emptyActions.append(emptyButton);
    empty.append(emptyTitle, emptyCopy, emptyActions);
    panel.append(empty);

    return panel;
  }

  const list = document.createElement('div');
  list.className = 'notes-list';

  notes.forEach((note) => {
    const card = document.createElement('article');
    card.className = `note-card${note.id === selectedNoteId ? ' is-active' : ''}`;

    const pick = document.createElement('button');
    pick.type = 'button';
    pick.className = 'note-pick';
    pick.addEventListener('click', () => onSelect(note.id));

    const noteTitle = document.createElement('h3');
    noteTitle.className = 'note-title';
    noteTitle.textContent = note.title || 'Untitled note';

    const notePreview = document.createElement('p');
    notePreview.className = 'note-preview';
    notePreview.textContent = previewText(note.content);

    pick.append(noteTitle, notePreview);

    const meta = document.createElement('div');
    meta.className = 'note-meta';

    const leftMeta = document.createElement('div');
    leftMeta.className = 'note-actions';

    if (note.is_shared && note.share_token) {
      const pill = document.createElement('div');
      pill.className = 'tiny-pill';
      pill.textContent = 'Shared';
      leftMeta.append(pill);
    }

    const date = document.createElement('div');
    date.className = 'note-date';
    date.textContent = formatDate(note.updated_at);

    const actions = document.createElement('div');
    actions.className = 'note-actions';

    const shareToggle = document.createElement('button');
    shareToggle.type = 'button';
    shareToggle.className = note.is_shared ? 'inline-button is-strong' : 'inline-button';
    shareToggle.disabled = loading;
    shareToggle.textContent = note.is_shared ? 'Stop share' : 'Share';
    shareToggle.addEventListener('click', (event) => {
      event.stopPropagation();
      onToggleShare(note);
    });

    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'inline-button';
    copy.disabled = loading || !note.share_token;
    copy.textContent = 'Copy link';
    copy.addEventListener('click', (event) => {
      event.stopPropagation();
      onCopyShare(note);
    });

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'inline-button';
    remove.disabled = loading;
    remove.textContent = 'Delete';
    remove.addEventListener('click', (event) => {
      event.stopPropagation();
      onDelete(note.id);
    });

    actions.append(shareToggle, copy, remove);
    meta.append(leftMeta, date);
    card.append(pick, meta, actions);
    list.append(card);
  });

  panel.append(list);
  return panel;
}