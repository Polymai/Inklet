export function renderAppShell({
  session,
  routeName,
  message,
  content,
  onSignOut,
  onGoHome,
  onGoAuth,
}) {
  const shell = document.createElement('div');
  shell.className = 'app-shell';

  const header = document.createElement('header');
  header.className = 'topbar';

  const brand = document.createElement('a');
  brand.href = session ? '#/app' : routeName === 'share' ? '#/auth' : '#/auth';
  brand.className = 'brand';
  brand.setAttribute('aria-label', 'Inklet home');

  const wordmark = document.createElement('span');
  wordmark.className = 'brand-wordmark';
  wordmark.textContent = 'Inklet';
  brand.append(wordmark);

  const actions = document.createElement('div');
  actions.className = 'topbar-actions';

  if (session?.user?.email) {
    const chip = document.createElement('div');
    chip.className = 'user-chip';
    chip.textContent = session.user.email;
    actions.append(chip);

    if (routeName === 'share') {
      const homeButton = document.createElement('button');
      homeButton.type = 'button';
      homeButton.className = 'ghost-button';
      homeButton.textContent = 'My notes';
      homeButton.addEventListener('click', onGoHome);
      actions.append(homeButton);
    }

    const signOutButton = document.createElement('button');
    signOutButton.type = 'button';
    signOutButton.className = 'ghost-button';
    signOutButton.textContent = 'Sign out';
    signOutButton.addEventListener('click', onSignOut);
    actions.append(signOutButton);
  } else if (routeName === 'share') {
    const signInButton = document.createElement('button');
    signInButton.type = 'button';
    signInButton.className = 'ghost-button';
    signInButton.textContent = 'Sign in';
    signInButton.addEventListener('click', onGoAuth);
    actions.append(signInButton);
  }

  header.append(brand, actions);
  shell.append(header);

  const main = document.createElement('main');
  main.className = 'shell-main';

  if (message?.text) {
    const status = document.createElement('div');
    status.className = `status-banner is-${message.type || 'info'}`;
    status.textContent = message.text;
    main.append(status);
  }

  main.append(content);
  shell.append(main);

  return shell;
}