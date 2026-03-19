import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { RolesGuard } from '../auth/guards/roles.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UserRole } from './enum/role.enum';

const mockUsers = [
  { id: '1', email: 'admin@deskbird.com', firstName: 'Admin', lastName: 'User', role: UserRole.ADMIN },
  { id: '2', email: 'user@deskbird.com', firstName: 'Regular', lastName: 'User', role: UserRole.USER },
];

describe('UsersController', () => {
  let controller: UsersController;
  let findAll: jest.Mock;
  let update: jest.Mock;
  let reflector: Reflector;
  let rolesGuard: RolesGuard;

  beforeEach(async () => {
    findAll = jest.fn().mockResolvedValue(mockUsers);
    update = jest.fn().mockImplementation(async (id: string, dto: object) => ({ ...mockUsers[1], ...dto }));

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        { provide: UsersService, useValue: { findAll, update } },
        Reflector,
        RolesGuard,
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<UsersController>(UsersController);
    reflector = module.get<Reflector>(Reflector);
    rolesGuard = new RolesGuard(reflector);
  });

  // UC-03/UC-04: GET /users returns user list
  it('UC-03/UC-04: should return all users', async () => {
    const result = await controller.findAll();
    expect(result).toBeDefined();
    expect(findAll).toHaveBeenCalled();
  });

  // UC-06: Regular user cannot edit — RolesGuard blocks non-admin
  it('UC-06: RolesGuard should deny access when user has insufficient role', () => {
    const mockContext = {
      switchToHttp: () => ({ getRequest: () => ({ user: { role: UserRole.USER } }) }),
      getHandler: () => UsersController.prototype.update,
      getClass: () => UsersController,
    } as any;

    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue([UserRole.ADMIN]);

    expect(() => rolesGuard.canActivate(mockContext)).toThrow(ForbiddenException);
  });

  // UC-05: Admin can update user
  it('UC-05: should allow admin to update user', async () => {
    const result = await controller.update('2', { firstName: 'Updated' });
    expect(update).toHaveBeenCalledWith('2', { firstName: 'Updated' });
    expect(result).toBeDefined();
  });
});
