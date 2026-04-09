import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import request from 'supertest';
import * as path from 'path';
import * as fs from 'fs';
import * as os from 'os';
import { AppModule } from '../src/app.module';

describe('Docs (e2e)', () => {
  let app: INestApplication;
  let tmpDir: string;

  beforeAll(async () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-test-'));
    fs.writeFileSync(path.join(tmpDir, 'readme.md'), '# Hello\nThis is a test doc.');
    fs.mkdirSync(path.join(tmpDir, 'sub'));
    fs.writeFileSync(path.join(tmpDir, 'sub', 'page.md'), '# Sub page');
    process.env.DOCS_PATH = tmpDir;

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication<NestFastifyApplication>(new FastifyAdapter());
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    app.setGlobalPrefix('api');
    await app.init();
    await (app as any).getHttpAdapter().getInstance().ready();
  });

  afterAll(async () => {
    await app.close();
    fs.rmSync(tmpDir, { recursive: true });
  });

  it('GET /api/docs/tree returns file tree', async () => {
    const res = await request(app.getHttpServer()).get('/api/docs/tree');
    expect(res.status).toBe(200);
    expect(res.body).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: 'readme.md', type: 'file' }),
      expect.objectContaining({ name: 'sub', type: 'directory' }),
    ]));
  });

  it('GET /api/docs/content?path=readme.md returns markdown', async () => {
    const res = await request(app.getHttpServer()).get('/api/docs/content?path=readme.md');
    expect(res.status).toBe(200);
    expect(res.body.content).toContain('# Hello');
  });

  it('GET /api/docs/content?path=../etc/passwd rejects path traversal', async () => {
    const res = await request(app.getHttpServer()).get('/api/docs/content?path=../etc/passwd');
    expect(res.status).toBe(400);
  });
});
