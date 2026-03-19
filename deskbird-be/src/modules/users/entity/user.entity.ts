import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../../../shared/base.entity';
import { UserRole } from '../enum/role.enum';

@Entity('users')
export class UserEntity extends BaseEntity {
  @Column({ unique: true })
  email: string;

  @Column()
  passwordHash: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.USER })
  role: UserRole;
}
