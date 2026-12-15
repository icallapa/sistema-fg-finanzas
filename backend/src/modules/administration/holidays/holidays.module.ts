import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Holiday } from './domain/entities/holiday.entity';
import { HolidaysService } from './application/services/holidays.service';
import { HolidaysController } from './infrastructure/controllers/holidays.controller';
import { AuditModule } from '../audit/audit.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Holiday]),
    forwardRef(() => AuthModule),
    AuditModule,
  ],
  controllers: [HolidaysController],
  providers: [HolidaysService],
  exports: [HolidaysService],
})
export class HolidaysModule {}
