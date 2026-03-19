import { IsUUID } from 'class-validator';
import { Expose } from 'class-transformer';

export abstract class BaseDto {
  @Expose()
  @IsUUID()
  readonly id: string;

  @Expose()
  readonly createdAt: Date;

  @Expose()
  readonly updatedAt: Date;
}
