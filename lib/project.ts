export const siteUrl = 'https://tools.misterashish.in';
export const repositoryUrl = 'https://github.com/misterashishin/business-toolkit';
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
export const homePath = basePath + '/';
export const toolPath = (id: string) => homePath + 'tools/' + encodeURIComponent(id) + '/';
export const canonicalToolUrl = (id: string) => siteUrl + '/tools/' + encodeURIComponent(id) + '/';
export const feedbackUrl = (kind: 'bug' | 'feature', toolName?: string) => {
  const query = new URLSearchParams({ template: kind === 'bug' ? 'bug_report.md' : 'feature_request.md' });
  if (toolName) query.set('title', (kind === 'bug' ? 'Bug: ' : 'Suggestion: ') + toolName);
  return repositoryUrl + '/issues/new?' + query;
};

// Support old bookmarked hash links and direct, reloadable tool pages.
export function selectionFromLocation(pathname: string, hash: string) {
  let selection = '';
  try {
    if (hash) selection = decodeURIComponent(hash.slice(1));
    else if (pathname.startsWith(homePath + 'tools/')) {
      selection = decodeURIComponent(pathname.slice((homePath + 'tools/').length).replace(/\/$/, ''));
    }
  } catch { /* Ignore malformed bookmarks. */ }
  return selection;
}
