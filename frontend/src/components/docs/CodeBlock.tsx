import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Copy, Check } from 'lucide-react';
import { codeToHtml } from '@/lib/shiki';

interface CodeBlockProps {
  code: string;
  lang: string;
}

function useTheme(): 'github-dark' | 'github-light' {
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains('dark'),
  );

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  return isDark ? 'github-dark' : 'github-light';
}

export function CodeBlock({ code, lang }: CodeBlockProps) {
  const theme = useTheme();
  const [html, setHtml] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    codeToHtml(code, lang || 'text', theme).then(setHtml).catch(() => {
      // Leave the fallback <pre> visible on error
    });
  }, [code, lang, theme]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group my-4 rounded-md overflow-hidden border">
      <Button
        variant="ghost"
        size="icon"
        className="absolute right-2 top-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity z-10 bg-background/80"
        onClick={handleCopy}
        aria-label="Copy code"
      >
        {copied ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
      </Button>
      {html ? (
        <div
          dangerouslySetInnerHTML={{ __html: html }}
          className="overflow-x-auto text-sm [&>pre]:p-4 [&>pre]:m-0"
        />
      ) : (
        <pre className="overflow-x-auto bg-muted p-4 text-sm">
          <code>{code}</code>
        </pre>
      )}
    </div>
  );
}
