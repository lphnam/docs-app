import { Test } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { DocsService } from './docs.service';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

describe('DocsService', () => {
  let service: DocsService;
  let tmpDir: string;

  beforeAll(async () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-svc-test-'));
    fs.writeFileSync(path.join(tmpDir, 'test.md'), '# Test');
    fs.mkdirSync(path.join(tmpDir, 'sub'));
    fs.writeFileSync(path.join(tmpDir, 'sub', 'nested.md'), '# Nested');

    const module = await Test.createTestingModule({
      providers: [
        DocsService,
        { provide: ConfigService, useValue: { get: (key: string) => key === 'DOCS_PATH' ? tmpDir : undefined } },
      ],
    }).compile();

    service = module.get(DocsService);
  });

  afterAll(() => fs.rmSync(tmpDir, { recursive: true }));

  it('getTree returns file tree with correct structure', () => {
    const tree = service.getTree();
    expect(tree).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: 'sub', type: 'directory' }),
      expect.objectContaining({ name: 'test.md', type: 'file' }),
    ]));
  });

  it('getContent returns file content', () => {
    const content = service.getContent('test.md');
    expect(content).toBe('# Test');
  });

  it('getContent rejects path traversal', () => {
    expect(() => service.getContent('../etc/passwd')).toThrow();
  });

  it('getContent rejects sibling-directory path traversal', () => {
    // A path that resolves to a sibling dir sharing the docsPath prefix
    // e.g. if docsPath=/tmp/docs-svc-testXXX, tries /tmp/docs-svc-testXXX-evil/file
    const siblingPath = '../' + path.basename(tmpDir) + '-evil/file.md';
    expect(() => service.getContent(siblingPath)).toThrow();
  });
});
