import { createHighlighter, type Highlighter } from 'shiki';

let highlighterPromise: Promise<Highlighter> | null = null;

export function getHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: ['github-dark', 'github-light'],
      langs: [
        'typescript', 'javascript', 'tsx', 'jsx',
        'python', 'bash', 'sh', 'json', 'yaml', 'toml',
        'sql', 'go', 'rust', 'html', 'css', 'markdown', 'text',
      ],
    });
  }
  return highlighterPromise;
}

export function codeToHtml(code: string, lang: string, theme: 'github-dark' | 'github-light'): Promise<string> {
  return getHighlighter().then((hl) => {
    try {
      return hl.codeToHtml(code, { lang, theme });
    } catch {
      return hl.codeToHtml(code, { lang: 'text', theme });
    }
  });
}
