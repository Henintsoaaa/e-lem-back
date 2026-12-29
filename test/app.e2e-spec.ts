import { INestApplication, ValidationPipe } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppController } from '../src/app.controller';
import { AppService } from '../src/app.service';
import { AuthController } from '../src/modules/auth/auth.controller';
import { AuthRepository } from '../src/modules/auth/auth.repository';
import { AuthService } from '../src/modules/auth/auth.service';
import { JwtAuthGuard } from '../src/modules/auth/guards/jwt-auth/jwt-auth.guard';
import { empreinte } from '../src/modules/auth/token.util';

jest.mock('@nestjs/jwt', () => {
  class MockJwtService {
    signAsync(payload: Record<string, unknown>): Promise<string> {
      return Promise.resolve(
        Buffer.from(JSON.stringify(payload)).toString('base64url'),
      );
    }

    verifyAsync<T extends object>(token: string): Promise<T> {
      return Promise.resolve(
        JSON.parse(Buffer.from(token, 'base64url').toString('utf8')) as T,
      );
    }
  }

  return { JwtService: MockJwtService };
});
jest.mock('@nestjs/throttler', () => ({
  ThrottlerGuard: class ThrottlerGuard {},
}));

jest.mock('../src/modules/auth/auth.repository', () => ({
  AuthRepository: class AuthRepository {},
}));
jest.mock('../src/modules/auth/auth.service', () => ({
  AuthService: class AuthService {},
}));

describe('App and auth HTTP endpoints (isolated)', () => {
  let app: INestApplication<App>;
  let jwt: JwtService;
  let authRepository: { parId: jest.Mock };
  let authService: {
    register: jest.Mock;
    activate: jest.Mock;
    login: jest.Mock;
    requestPasswordReset: jest.Mock;
    resetPassword: jest.Mock;
  };
  const testUser = {
    id: 'test-user',
    prenom: 'Test',
    actif: true,
    role: { code: 'JEUNE' },
    motDePasseHash: 'test-password-hash',
  };

  beforeAll(async () => {
    authRepository = {
      parId: jest.fn().mockResolvedValue(testUser),
    };
    authService = {
      register: jest.fn().mockResolvedValue({ message: 'registered' }),
      activate: jest.fn().mockResolvedValue({
        token: 'activated-token',
        utilisateur: { id: 'test-user', prenom: 'Test', role: 'JEUNE' },
      }),
      login: jest.fn().mockResolvedValue({ token: 'signed-in' }),
      requestPasswordReset: jest
        .fn()
        .mockResolvedValue({ message: 'reset-requested' }),
      resetPassword: jest.fn().mockResolvedValue({ message: 'reset' }),
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [AppController, AuthController],
      providers: [
        { provide: AppService, useValue: { getHello: () => 'Hello World!' } },
        { provide: AuthRepository, useValue: authRepository },
        { provide: AuthService, useValue: authService },
        { provide: JwtService, useValue: new JwtService() },
        JwtAuthGuard,
        { provide: APP_GUARD, useExisting: JwtAuthGuard },
      ],
    })
      .overrideGuard(ThrottlerGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    jwt = moduleFixture.get(JwtService);
    await app.init();
  });

  afterAll(async () => {
    if (app) await app.close();
  });

  it('serves the public root endpoint', async () => {
    await request(app.getHttpServer())
      .get('/api/v1')
      .expect(200)
      .expect('Hello World!');
  });

  it('serves public auth endpoints through the mocked service', async () => {
    const http = request(app.getHttpServer());

    await http
      .post('/api/v1/auth/register')
      .send({
        email: 'test@example.com',
        motDePasse: 'password123',
        prenom: 'Test',
        nom: 'User',
        dateNaissance: '2000-01-01',
      })
      .expect(201, { message: 'registered' });
    await http
      .post('/api/v1/auth/activate')
      .send({ token: 'a'.repeat(64) })
      .expect(200, {
        token: 'activated-token',
        utilisateur: { id: 'test-user', prenom: 'Test', role: 'JEUNE' },
      });
    await http
      .post('/api/v1/auth/login')
      .send({ email: 'test@example.com', motDePasse: 'password123' })
      .expect(200, { token: 'signed-in' });
    await http
      .post('/api/v1/auth/request-password-reset')
      .send({ email: 'test@example.com' })
      .expect(200, { message: 'reset-requested' });
    await http
      .post('/api/v1/auth/reset-password')
      .send({ token: 'b'.repeat(64), motDePasse: 'password123' })
      .expect(200, { message: 'reset' });
  });

  it('rejects /auth/me without a bearer token', async () => {
    await request(app.getHttpServer()).get('/api/v1/auth/me').expect(401);
  });

  it('rejects an invalid bearer token', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer invalid-token')
      .expect(401);
  });

  it('returns the authenticated user for a valid bearer token', async () => {
    const token = await jwt.signAsync({
      sub: testUser.id,
      v: empreinte(testUser.motDePasseHash),
    });

    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200, { id: testUser.id, prenom: testUser.prenom, role: 'JEUNE' });
  });

  it('rejects a token invalidated by a password change', async () => {
    const token = await jwt.signAsync({
      sub: testUser.id,
      v: empreinte('previous-password-hash'),
    });

    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(401);
  });
});
