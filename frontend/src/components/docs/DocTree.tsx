import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronRight, ChevronDown, FileText, Folder, FolderOpen } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { FileNode } from '@/types';

interface DocTreeNodeProps {
  node: FileNode;
  depth?: number;
}

function DocTreeNode({ node, depth = 0 }: DocTreeNodeProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(depth === 0);

  const currentPath = decodeURIComponent(
    location.pathname.replace('/docs/', '').replace('/docs', ''),
  );
  const isActive = node.type === 'file' && node.path === currentPath;

  if (node.type === 'file') {
    const label = node.name.replace(/\.md$/, '').replace(/^(\d+[-.])+/, '').replace(/-/g, ' ');
    return (
      <button
        onClick={() => navigate(`/docs/${encodeURIComponent(node.path)}`)}
        className={cn(
          'w-full flex items-center gap-1.5 rounded-md py-1 text-sm text-left transition-colors',
          'hover:bg-accent hover:text-accent-foreground',
          isActive && 'bg-accent text-accent-foreground font-medium',
        )}
        style={{ paddingLeft: `${8 + depth * 12}px`, paddingRight: '8px' }}
      >
        <FileText className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        <span className="truncate capitalize">{label}</span>
      </button>
    );
  }

  const label = node.name.replace(/^(\d+[-.])+/, '').replace(/-/g, ' ');
  return (
    <div>
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-1.5 rounded-md py-1 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
        style={{ paddingLeft: `${8 + depth * 12}px`, paddingRight: '8px' }}
      >
        {open ? (
          <ChevronDown className="h-3.5 w-3.5 shrink-0" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
        )}
        {open ? (
          <FolderOpen className="h-3.5 w-3.5 shrink-0" />
        ) : (
          <Folder className="h-3.5 w-3.5 shrink-0" />
        )}
        <span className="truncate capitalize">{label}</span>
      </button>
      {open && node.children && (
        <div>
          {node.children.map((child) => (
            <DocTreeNode key={child.path} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

interface DocTreeProps {
  nodes: FileNode[];
}

export function DocTree({ nodes }: DocTreeProps) {
  return (
    <div className="py-1">
      {nodes.map((node) => (
        <DocTreeNode key={node.path} node={node} />
      ))}
    </div>
  );
}
