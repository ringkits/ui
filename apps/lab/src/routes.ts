const workspacePaths = [
  'templates',
  'templates/components',
  'templates/operations',
  'templates/analytics',
  'templates/projects',
  'templates/schedule',
  'templates/dashboard',
  'templates/dashboard/home',
  'templates/dashboard/inbox',
  'templates/dashboard/customers',
  'templates/dashboard/settings',
  'templates/chat',
  'templates/landing',
];

export function sitePath(path = '') {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const clean = path.replace(/^\/+|\/+$/g, '');
  return clean ? `${base}/${clean}` : `${base}/`;
}

export function scrollToHash(hash: string) {
  if (!hash) return;
  const fragment = hash.slice(1);
  let id = fragment;
  try {
    id = decodeURIComponent(fragment);
  } catch {
    // A literal percent sign is valid in an HTML id.
  }
  document.getElementById(id)?.scrollIntoView();
}

/** HTML shells for static hosts without a server fallback. */
export function staticSitePaths() {
  return ['docs', 'docs/components', ...workspacePaths];
}
