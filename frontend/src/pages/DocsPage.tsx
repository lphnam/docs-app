import { useParams } from 'react-router-dom';
import { useDocs, useDocContent } from '@/hooks/useDocs';
import { DocViewer } from '@/components/docs/DocViewer';
import { DocComments } from '@/components/docs/DocComments';

export function DocsPage() {
  const params = useParams();
  // React Router captures the splat (*) in params['*']
  const rawPath = params['*'] ?? '';
  const filePath = rawPath ? decodeURIComponent(rawPath) : '';

  useDocs(); // trigger tree query — tree is rendered by LeftSidebar
  const { content, isLoading: contentLoading } = useDocContent(filePath);

  return (
    <>
      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        {!filePath ? (
          <div className="p-8 text-center text-muted-foreground">
            <p className="text-lg font-medium mb-2">Select a document</p>
            <p className="text-sm">Choose a file from the sidebar to start reading.</p>
          </div>
        ) : (
          <DocViewer content={content?.content ?? ''} isLoading={contentLoading} />
        )}
      </main>

      {/* Right: doc comments */}
      <aside className="w-72 shrink-0 border-l overflow-hidden flex flex-col">
        <DocComments filePath={filePath} />
      </aside>
    </>
  );
}
