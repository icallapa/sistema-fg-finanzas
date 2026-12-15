import { IsArray, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignBranchesDto {
  @ApiProperty({
    type: [String],
    description: 'Lista de IDs de agencias autorizadas para consulta y reportes del usuario',
  })
  @IsArray()
  @IsUUID('all', { each: true })
  branchIds: string[];
}
