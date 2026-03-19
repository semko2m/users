import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';
import { UserEntity } from './entity/user.entity';
import { UserRole } from './enum/role.enum';

const adminUser: Partial<UserEntity> = {
  id: 'uuid-admin',
  email: 'admin@deskbird.com',
  passwordHash: 'hashed',
  firstName: 'Admin',
  lastName: 'User',
  role: UserRole.ADMIN,
};

const regularUser: Partial<UserEntity> = {
  id: 'uuid-user',
  email: 'user@deskbird.com',
  passwordHash: 'hashed',
  firstName: 'Regular',
  lastName: 'User',
  role: UserRole.USER,
};

describe('UsersService', () => {
  let service: UsersService;
  let findOne: jest.Mock;
  let find: jest.Mock;
  let create: jest.Mock;
  let save: jest.Mock;

  beforeEach(async () => {
    findOne = jest.fn();
    find = jest.fn();
    create = jest.fn();
    save = jest.fn();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(UserEntity),
          useValue: { findOne, find, create, save },
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  // UC-08: DB seeded with admin
  it('UC-08: should seed admin user if not exists on init', async () => {
    findOne.mockResolvedValue(null);
    save.mockResolvedValue(adminUser);

    await service.onModuleInit();

    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'admin@deskbird.com', role: UserRole.ADMIN }),
    );
  });

  it('UC-08: should not re-seed admin if already exists', async () => {
    findOne.mockResolvedValue(adminUser);

    await service.onModuleInit();

    expect(save).not.toHaveBeenCalled();
  });

  // UC-03/UC-04: findAll returns user list
  it('UC-03/UC-04: should return all users', async () => {
    find.mockResolvedValue([adminUser, regularUser]);
    const result = await service.findAll();
    expect(result).toHaveLength(2);
  });

  // UC-05: update user
  it('UC-05: should update a user', async () => {
    findOne.mockResolvedValue({ ...regularUser });
    save.mockImplementation(async (u: UserEntity) => u);

    const updated = await service.update('uuid-user', { firstName: 'Updated' });
    expect(updated.firstName).toBe('Updated');
  });

  it('should throw NotFoundException when updating non-existent user', async () => {
    findOne.mockResolvedValue(null);
    await expect(service.update('bad-id', { firstName: 'X' })).rejects.toThrow(
      NotFoundException,
    );
  });
});
