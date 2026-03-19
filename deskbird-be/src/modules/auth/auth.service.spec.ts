import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { UserRole } from '../users/enum/role.enum';
import * as bcrypt from 'bcrypt';

const mockUser = {
  id: 'uuid-1',
  email: 'admin@deskbird.com',
  passwordHash: '',
  firstName: 'Admin',
  lastName: 'User',
  role: UserRole.ADMIN,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('AuthService', () => {
  let service: AuthService;
  let findByEmail: jest.Mock;
  let signAsync: jest.Mock;

  beforeAll(async () => {
    mockUser.passwordHash = await bcrypt.hash('Admin1234!', 10);
  });

  beforeEach(async () => {
    findByEmail = jest.fn();
    signAsync = jest.fn().mockResolvedValue('mock.jwt.token');

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: { findByEmail } },
        { provide: JwtService, useValue: { signAsync } },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  // UC-01: Login (happy path)
  it('UC-01: should return JWT on valid credentials', async () => {
    findByEmail.mockResolvedValue(mockUser);
    const user = await service.validateUser('admin@deskbird.com', 'Admin1234!');
    expect(user.email).toBe('admin@deskbird.com');

    const token = await service.login(user);
    expect(token.access_token).toBe('mock.jwt.token');
  });

  // UC-02: Login (bad credentials)
  it('UC-02: should throw UnauthorizedException on wrong password', async () => {
    findByEmail.mockResolvedValue(mockUser);
    await expect(
      service.validateUser('admin@deskbird.com', 'WrongPassword'),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('UC-02: should throw UnauthorizedException when user not found', async () => {
    findByEmail.mockResolvedValue(null);
    await expect(
      service.validateUser('nonexistent@deskbird.com', 'password'),
    ).rejects.toThrow(UnauthorizedException);
  });
});
