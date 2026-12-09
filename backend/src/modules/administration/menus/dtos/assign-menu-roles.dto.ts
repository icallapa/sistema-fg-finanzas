import { IsArray, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignMenuRolesDto {
  @ApiProperty({
    description: 'Lista de IDs de roles a asignar a este menú',
    type: [String],
    example: ['uuid-1', 'uuid-2'],
  })
  @IsArray()
  @IsUUID('all', { each: true })
  roleIds: string[];
}
