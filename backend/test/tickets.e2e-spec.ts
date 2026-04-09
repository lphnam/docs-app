import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import request from 'supertest';
import * as bcrypt from 'bcryptjs';
import { AppModule } from '../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User, UserRole } from '../src/users/entities/user.entity';

describe('Tickets (e2e)', () => {
  let app: INestApplication;
  let token: string;
  let ticketId: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication<NestFastifyApplication>(new FastifyAdapter());
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    app.setGlobalPrefix('api');
    await app.init();
    await (app as any).getHttpAdapter().getInstance().ready();

    const userRepo = moduleRef.get(getRepositoryToken(User));
    await userRepo.delete({ email: 'tickettest@example.com' });
    await userRepo.save({ email: 'tickettest@example.com', passwordHash: await bcrypt.hash('pass123', 10), name: 'Ticket Tester', role: UserRole.ADMIN });
    const loginRes = await request(app.getHttpServer()).post('/api/auth/login').send({ email: 'tickettest@example.com', password: 'pass123' });
    token = loginRes.body.access_token;
  });

  afterAll(() => app.close());

  it('POST /api/tickets creates a ticket', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/tickets').set('Authorization', `Bearer ${token}`)
      .send({ title: 'Build SDK', priority: 'high' });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Build SDK');
    expect(res.body.status).toBe('backlog');
    ticketId = res.body.id;
  });

  it('GET /api/tickets returns list', async () => {
    const res = await request(app.getHttpServer()).get('/api/tickets').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('PATCH /api/tickets/:id updates status', async () => {
    const res = await request(app.getHttpServer())
      .patch(`/api/tickets/${ticketId}`).set('Authorization', `Bearer ${token}`)
      .send({ status: 'in_progress' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('in_progress');
  });

  it('POST /api/tickets/:id/comments adds a comment', async () => {
    const res = await request(app.getHttpServer())
      .post(`/api/tickets/${ticketId}/comments`).set('Authorization', `Bearer ${token}`)
      .send({ body: 'Working on this now' });
    expect(res.status).toBe(201);
    expect(res.body.body).toBe('Working on this now');
  });

  it('GET /api/tickets/search?q=SDK returns results', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/tickets/search?q=SDK')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/tickets/:id returns single ticket', async () => {
    const res = await request(app.getHttpServer())
      .get(`/api/tickets/${ticketId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(ticketId);
  });

  it('GET /api/tickets/:id/comments returns comments', async () => {
    const res = await request(app.getHttpServer())
      .get(`/api/tickets/${ticketId}/comments`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('GET /api/tickets/:id/activity returns activity log', async () => {
    const res = await request(app.getHttpServer())
      .get(`/api/tickets/${ticketId}/activity`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('DELETE /api/tickets/:id deletes ticket', async () => {
    const res = await request(app.getHttpServer())
      .delete(`/api/tickets/${ticketId}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
  });
});
