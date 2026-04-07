import { Test } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcryptjs';

describe('AuthService', () => {
  let authService: AuthService;
  let usersService: Partial<UsersService>;
  let jwtService: Partial<JwtService>;

  const mockUser = {
    id: 'uuid-1',
    email: 'test@example.com',
    passwordHash: '',
    name: 'Test',
    role: 'admin',
  };

  beforeAll(async () => {
    mockUser.passwordHash = await bcrypt.hash('password123', 10);
  });

  beforeEach(async () => {
    usersService = { findByEmail: jest.fn() };
    jwtService = { sign: jest.fn().mockReturnValue('signed-token') };

    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    authService = module.get(AuthService);
  });

  it('returns access_token for valid credentials', async () => {
    (usersService.findByEmail as jest.Mock).mockResolvedValue(mockUser);
    const result = await authService.login('test@example.com', 'password123');
    expect(result.access_token).toBe('signed-token');
    expect(result.user.email).toBe('test@example.com');
  });

  it('throws UnauthorizedException for wrong password', async () => {
    (usersService.findByEmail as jest.Mock).mockResolvedValue(mockUser);
    await expect(authService.login('test@example.com', 'wrong')).rejects.toThrow(UnauthorizedException);
  });

  it('throws UnauthorizedException for unknown email', async () => {
    (usersService.findByEmail as jest.Mock).mockResolvedValue(null);
    await expect(authService.login('nobody@example.com', 'pass')).rejects.toThrow(UnauthorizedException);
  });
});
