export function renderAuthView({
  mode,
  loading,
  error,
  info,
  onModeChange,
  onSubmit,
}) {
  const screen = document.createElement('section');
  screen.className = 'auth-screen';

  const intro = document.createElement('div');
  intro.className = 'auth-intro';

  const introTop = document.createElement('div');
  introTop.className = 'auth-copy';

  const kicker = document.createElement('div');
  kicker.className = 'auth-kicker';
  kicker.textContent = 'Calm notes for one person or a quick shared link.';

  const title = document.createElement('h1');
  title.textContent = 'Write once, share a clean read-only copy anywhere.';

  const copy = document.createElement('p');
  copy.className = 'auth-kicker';
  copy.textContent =
    'Inklet keeps private notes light, fast, and easy to publish as a simple link when you need feedback or handoff context.';

  introTop.append(kicker, title, copy);

  const points = document.createElement('div');
  points.className = 'auth-points';

  const pointA = document.createElement('div');
  pointA.className = 'auth-point';
  pointA.textContent = 'Email sign in, private note storage, and a focused two-panel workspace.';

  const pointB = document.createElement('div');
  pointB.className = 'auth-point';
  pointB.textContent = 'Each shared link stays read-only and can be turned off at any time.';

  const pointC = document.createElement('div');
  pointC.className = 'auth-point';
  pointC.textContent = 'If your project uses email confirmation, sign up first and then log in after verifying.';

  points.append(pointA, pointB, pointC);
  intro.append(introTop, points);

  const card = document.createElement('div');
  card.className = 'auth-card';

  const tabs = document.createElement('div');
  tabs.className = 'auth-tabs';

  const loginTab = document.createElement('button');
  loginTab.type = 'button';
  loginTab.className = `auth-tab${mode === 'login' ? ' is-active' : ''}`;
  loginTab.textContent = 'Log in';
  loginTab.addEventListener('click', () => onModeChange('login'));

  const signupTab = document.createElement('button');
  signupTab.type = 'button';
  signupTab.className = `auth-tab${mode === 'signup' ? ' is-active' : ''}`;
  signupTab.textContent = 'Sign up';
  signupTab.addEventListener('click', () => onModeChange('signup'));

  tabs.append(loginTab, signupTab);

  const heading = document.createElement('div');
  heading.className = 'panel-title-group';

  const formTitle = document.createElement('h2');
  formTitle.className = 'panel-title';
  formTitle.textContent = mode === 'login' ? 'Welcome back' : 'Create your Inklet account';

  const formSubtitle = document.createElement('p');
  formSubtitle.className = 'panel-subtitle';
  formSubtitle.textContent =
    mode === 'login'
      ? 'Use your existing Supabase email and password.'
      : 'Password auth with confirmation-safe sign up.';

  heading.append(formTitle, formSubtitle);

  const form = document.createElement('form');
  form.className = 'auth-form';

  const grid = document.createElement('div');
  grid.className = 'form-grid';

  const emailField = document.createElement('label');
  emailField.className = 'field';

  const emailLabel = document.createElement('span');
  emailLabel.textContent = 'Email';

  const emailInput = document.createElement('input');
  emailInput.type = 'email';
  emailInput.name = 'email';
  emailInput.required = true;
  emailInput.placeholder = 'you@example.com';
  emailInput.autocomplete = 'email';

  emailField.append(emailLabel, emailInput);

  const passwordField = document.createElement('label');
  passwordField.className = 'field';

  const passwordLabel = document.createElement('span');
  passwordLabel.textContent = 'Password';

  const passwordInput = document.createElement('input');
  passwordInput.type = 'password';
  passwordInput.name = 'password';
  passwordInput.required = true;
  passwordInput.minLength = 6;
  passwordInput.placeholder = 'At least 6 characters';
  passwordInput.autocomplete = mode === 'login' ? 'current-password' : 'new-password';

  passwordField.append(passwordLabel, passwordInput);
  grid.append(emailField, passwordField);

  const note = document.createElement('div');
  note.className = 'form-note';
  note.textContent = 'A confirmed account can be reused here without signing up again.';

  form.append(grid, note);

  if (error) {
    const errorBox = document.createElement('div');
    errorBox.className = 'form-error';
    errorBox.textContent = error;
    form.append(errorBox);
  }

  if (info) {
    const infoBox = document.createElement('div');
    infoBox.className = 'form-info';
    infoBox.textContent = info;
    form.append(infoBox);
  }

  const actions = document.createElement('div');
  actions.className = 'form-actions';

  const submitButton = document.createElement('button');
  submitButton.type = 'submit';
  submitButton.className = 'primary-button';
  submitButton.disabled = loading;
  submitButton.textContent = loading
    ? (mode === 'login' ? 'Logging in...' : 'Creating account...')
    : (mode === 'login' ? 'Log in' : 'Sign up');

  actions.append(submitButton);
  form.append(actions);

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    onSubmit({
      mode,
      email: emailInput.value.trim(),
      password: passwordInput.value,
    });
  });

  card.append(tabs, heading, form);
  screen.append(intro, card);

  return screen;
}