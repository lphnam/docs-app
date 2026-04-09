import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import { CodeBlock } from './CodeBlock';
import { stripFrontmatter } from '@/lib/utils';
import type { Components } from 'react-markdown';

interface DocViewerProps {
  content: string;
  isLoading?: boolean;
}

const components: Components = {
  code({ className, children }) {
    const match = /language-(\w+)/.exec(className || '');
    const code = String(children).replace(/\n$/, '');
    if (match && !className?.includes('inline')) {
      return <CodeBlock code={code} lang={match[1]} />;
    }
    return (
      <code className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono">
        {children}
      </code>
    );
  },
  h1: ({ children }) => <h1 className="text-3xl font-bold mt-8 mb-4 pb-2 border-b">{children}</h1>,
  h2: ({ children, ...props }) => <h2 {...props} className="text-2xl font-semibold mt-8 mb-3 pb-1 border-b">{children}</h2>,
  h3: ({ children, ...props }) => <h3 {...props} className="text-xl font-semibold mt-6 mb-2">{children}</h3>,
  h4: ({ children, ...props }) => <h4 {...props} className="text-lg font-semibold mt-4 mb-2">{children}</h4>,
  p: ({ children }) => <p className="mb-4 leading-7">{children}</p>,
  ul: ({ children }) => <ul className="mb-4 ml-6 list-disc space-y-1">{children}</ul>,
  ol: ({ children }) => <ol className="mb-4 ml-6 list-decimal space-y-1">{children}</ol>,
  li: ({ children }) => <li className="leading-7">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="border-l-4 border-primary/30 pl-4 italic text-muted-foreground my-4">
      {children}
    </blockquote>
  ),
  table: ({ children }) => (
    <div className="overflow-x-auto my-4">
      <table className="w-full border-collapse text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-muted">{children}</thead>,
  th: ({ children }) => <th className="border px-3 py-2 text-left font-semibold">{children}</th>,
  td: ({ children }) => <td className="border px-3 py-2">{children}</td>,
  a: ({ href, children }) => (
    <a href={href} className="text-primary underline underline-offset-2 hover:text-primary/80" target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ),
  hr: () => <hr className="my-8 border-border" />,
};

export function DocViewer({ content, isLoading }: DocViewerProps) {
  if (isLoading) {
    return (
      <div className="p-8 space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-4 bg-muted rounded animate-pulse" style={{ width: `${60 + (i * 7 % 40)}%` }} />
        ))}
      </div>
    );
  }

  return (
    <div className="prose prose-neutral dark:prose-invert max-w-none p-8">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug, [rehypeAutolinkHeadings, { behavior: 'wrap' }]]}
        components={components}
      >
        {stripFrontmatter(content)}
      </ReactMarkdown>
    </div>
  );
}
