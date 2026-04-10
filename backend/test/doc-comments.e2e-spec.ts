import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import request from 'supertest';
import * as bcrypt from 'bcryptjs';
import { AppModule } from '../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User, UserRole } from '../src/users/entities/user.entity';
import { DocComment } from '../src/doc-comments/entities/doc-comment.entity';

describe('DocComments (e2e)', () => {
  let app: INestApplication;
  let token: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication<NestFastifyApplication>(new FastifyAdapter());
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    app.setGlobalPrefix('api');
    await app.init();
    await (app as any).getHttpAdapter().getInstance().ready();

    const userRepo = moduleRef.get(getRepositoryToken(User));
    const commentRepo = moduleRef.get(getRepositoryToken(DocComment));
    const existing = await userRepo.findOne({ where: { email: 'doctest@example.com' } });
    if (existing) {
      await commentRepo.delete({ author: { id: existing.id } });
      await userRepo.delete({ id: existing.id });
    }
    await userRepo.save({ email: 'doctest@example.com', passwordHash: await bcrypt.hash('pass123', 10), name: 'Doc Tester', role: UserRole.MEMBER });
    const loginRes = await request(app.getHttpServer()).post('/api/auth/login').send({ email: 'doctest@example.com', password: 'pass123' });
    token = loginRes.body.access_token;
  });

  afterAll(() => app.close());

  let commentId: string;

  it('POST /api/doc-comments creates a comment', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/doc-comments')
      .set('Authorization', `Bearer ${token}`)
      .send({ filePath: 'docs/00-vision.md', body: 'Update success criteria' });
    expect(res.status).toBe(201);
    expect(res.body.filePath).toBe('docs/00-vision.md');
    expect(res.body.resolved).toBe(false);
    commentId = res.body.id;
  });

  it('GET /api/doc-comments?filePath=docs/00-vision.md returns comments', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/doc-comments?filePath=docs/00-vision.md')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('PATCH /api/doc-comments/:id/resolve marks resolved', async () => {
    const res = await request(app.getHttpServer())
      .patch(`/api/doc-comments/${commentId}/resolve`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.resolved).toBe(true);
  });
});
