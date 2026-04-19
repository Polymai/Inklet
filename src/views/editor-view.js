function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}

export function renderEditorView({
  note,
  loading,
  error,
  onSave,
  onDelete,
}) {
  const panel = document.createElement('section');
  panel.className = 'editor-panel';

  if (!note) {
    const empty = document.createElement('div');
    empty.className = 'editor-placeholder';

    const title = document.createElement('h2');
    title.textContent = 'Pick a note';

    const copy = document.createElement('p');
    copy.className = 'panel-subtitle';
    copy.textContent = 'Select an existing note or create a new one from the list to start editing.';

    empty.append(title, copy);
    panel.append(empty);

    return panel;
  }

  const heading = document.createElement('div');
  heading.className = 'panel-header';

  const titleGroup = document.createElement('div');
  titleGroup.className = 'panel-title-group';

  const title = document.createElement('h2');
  title.className = 'panel-title';
  title.textContent = 'Editor';

  const meta = document.createElement('div');
  meta.className = 'editor-meta';
  meta.textContent = note.is_shared ? 'Shared link live' : 'Private note';

  titleGroup.append(title, meta);

  const updated = document.createElement('div');
  updated.className = 'panel-subtitle';
  updated.textContent = `Updated ${formatDate(note.updated_at)}`;

  heading.append(titleGroup, updated);
  panel.append(heading);

  if (error) {
    const errorBox = document.createElement('div');
    errorBox.className = 'panel-error';
    errorBox.textContent = error;
    panel.append(errorBox);
  }

  const form = document.createElement('form');
  form.className = 'editor-form';

  const grid = document.createElement('div');
  grid.className = 'editor-grid';

  const titleField = document.createElement('label');
  titleField.className = 'field';

  const titleLabel = document.createElement('span');
  titleLabel.textContent = 'Title';

  const titleInput = document.createElement('input');
  titleInput.type = 'text';
  titleInput.name = 'title';
  titleInput.maxLength = 180;
  titleInput.value = note.title || '';

  titleField.append(titleLabel, titleInput);

  const contentField = document.createElement('label');
  contentField.className = 'field';

  const contentLabel = document.createElement('span');
  contentLabel.textContent = 'Content';

  const contentInput = document.createElement('textarea');
  contentInput.name = 'content';
  contentInput.value = note.content || '';

  contentField.append(contentLabel, contentInput);
  grid.append(titleField, contentField);

  const actions = document.createElement('div');
  actions.className = 'editor-actions';

  const saveButton = document.createElement('button');
  saveButton.type = 'submit';
  saveButton.className = 'primary-button';
  saveButton.disabled = loading;
  saveButton.textContent = loading ? 'Saving...' : 'Save note';

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.className = 'danger-button';
  deleteButton.disabled = loading;
  deleteButton.textContent = 'Delete note';
  deleteButton.addEventListener('click', () => {
    if (window.confirm('Delete this note? This cannot be undone.')) {
      onDelete(note.id);
    }
  });

  actions.append(saveButton, deleteButton);
  form.append(grid, actions);

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    onSave({
      id: note.id,
      title: titleInput.value.trim() || 'Untitled note',
      content: contentInput.value,
    });
  });

  panel.append(form);
  return panel;
}