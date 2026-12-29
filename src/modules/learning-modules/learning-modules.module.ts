import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { EnrollmentsModule } from '../enrollments/enrollments.module';
import { LearningModulesController } from './learning-modules.controller';
import { LearningModulesService } from './learning-modules.service';

@Module({
  imports: [PrismaModule, EnrollmentsModule],
  controllers: [LearningModulesController],
  providers: [LearningModulesService],
})
export class LearningModulesModule {}
