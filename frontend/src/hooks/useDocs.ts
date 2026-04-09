import { useQuery } from '@tanstack/react-query';
import { docsApi } from '@/lib/api';
import type { FileNode } from '@/types';

// Mock tree used when backend is not available
const MOCK_TREE: FileNode[] = [
  { name: '00-vision.md', type: 'file', path: '00-vision.md' },
  { name: '01-architecture.md', type: 'file', path: '01-architecture.md' },
  {
    name: 'guides',
    type: 'directory',
    path: 'guides',
    children: [
      { name: 'getting-started.md', type: 'file', path: 'guides/getting-started.md' },
      { name: 'contributing.md', type: 'file', path: 'guides/contributing.md' },
    ],
  },
  {
    name: 'specs',
    type: 'directory',
    path: 'specs',
    children: [
      { name: 'api-design.md', type: 'file', path: 'specs/api-design.md' },
    ],
  },
];

const MOCK_CONTENT = `# Mock Document

> **Note:** The docs backend is not yet available. This is placeholder content.

This page will display real markdown content from \`platform/docs/\` once the backend docs API is running.

## What you'll see here

- All markdown files from the platform docs folder
- Syntax-highlighted code blocks
- Anchor links on headings
- Tables, callouts, blockquotes

\`\`\`typescript
// Example code block
const greeting = 'Hello, docs-app!';
console.log(greeting);
\`\`\`
`;

export function useDocs() {
  const { data: tree, isLoading, error } = useQuery({
    queryKey: ['docs', 'tree'],
    queryFn: () => docsApi.getTree(),
    staleTime: 60_000,
  });

  // Fall back to mock tree when backend is unavailable
  const resolvedTree = error ? MOCK_TREE : tree;

  return { tree: resolvedTree, isLoading: isLoading && !error };
}

export function useDocContent(path: string) {
  const { data: content, isLoading, error } = useQuery({
    queryKey: ['docs', 'content', path],
    queryFn: () => docsApi.getContent(path),
    enabled: !!path,
    staleTime: 30_000,
  });

  // Fall back to mock content when backend is unavailable
  const resolvedContent = error
    ? { content: MOCK_CONTENT, path }
    : content;

  return { content: resolvedContent, isLoading: isLoading && !error };
}
