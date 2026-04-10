import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';

export interface FileNode {
  name: string;
  type: 'file' | 'directory';
  path: string;
  children?: FileNode[];
}

@Injectable()
export class DocsService {
  private readonly docsPath: string;

  constructor(private config: ConfigService) {
    this.docsPath = config.get('DOCS_PATH') || path.join(process.cwd(), '../../platform/docs');
  }

  getTree(): FileNode[] {
    return this.readDir(this.docsPath, '');
  }

  private readDir(absDir: string, relDir: string): FileNode[] {
    if (!fs.existsSync(absDir)) return [];
    return fs.readdirSync(absDir, { withFileTypes: true })
      .filter(e => !e.name.startsWith('.'))
      .map(e => {
        const relPath = relDir ? `${relDir}/${e.name}` : e.name;
        if (e.isDirectory()) {
          return { name: e.name, type: 'directory' as const, path: relPath, children: this.readDir(path.join(absDir, e.name), relPath) };
        }
        return { name: e.name, type: 'file' as const, path: relPath };
      })
      .sort((a, b) => {
        if (a.type !== b.type) return a.type === 'directory' ? -1 : 1;
        return a.name.localeCompare(b.name);
      });
  }

  getContent(filePath: string): string {
    const resolved = path.resolve(this.docsPath, filePath);
    const base = path.resolve(this.docsPath);
    if (resolved !== base && !resolved.startsWith(base + path.sep)) {
      throw new BadRequestException('Invalid path');
    }
    if (!fs.existsSync(resolved)) {
      throw new NotFoundException('File not found');
    }
    return fs.readFileSync(resolved, 'utf-8');
  }
}
