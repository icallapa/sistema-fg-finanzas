import { IsArray, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignRolesDto {
  @ApiProperty({ example: ['f87a8b8c-8d8e-8f9a-9b9c-9d9e9f0a0b0c'] })
  @IsArray()
  @IsUUID('all', { each: true })
  roleIds: string[];
}
