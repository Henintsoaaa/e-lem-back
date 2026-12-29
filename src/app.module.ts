import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { HealthModule } from './modules/health/health.module';
import { AuditLogsModule } from './modules/audit-logs/audit-logs.module';
import { StatisticsModule } from './modules/statistics/statistics.module';
import { AdminModule } from './modules/admin/admin.module';
import { SourceDocumentsModule } from './modules/source-documents/source-documents.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { ProgressModule } from './modules/progress/progress.module';
import { JournalModule } from './modules/journal/journal.module';
import { ValidationsModule } from './modules/validations/validations.module';
import { ProofsModule } from './modules/proofs/proofs.module';
import { AttemptsModule } from './modules/attempts/attempts.module';
import { EnrollmentsModule } from './modules/enrollments/enrollments.module';
import { ResourcesModule } from './modules/resources/resources.module';
import { ActivitiesModule } from './modules/activities/activities.module';
import { LearningModulesModule } from './modules/learning-modules/learning-modules.module';
import { CompetenciesModule } from './modules/competencies/competencies.module';
import { BadgesModule } from './modules/badges/badges.module';
import { ParentalConsentsModule } from './modules/parental-consents/parental-consents.module';
import { UsersModule } from './modules/users/users.module';

import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,

      validationSchema: Joi.object({
        DATABASE_URL: Joi.string()
          .uri({ scheme: ['postgres', 'postgresql'] })
          .required(),

        JWT_SECRET: Joi.string().min(32).required(),

        PORT: Joi.number().port().default(3000),

        NODE_ENV: Joi.string()
          .valid('development', 'production', 'test')
          .default('development'),

        CORS_ORIGIN: Joi.string().optional(),
      }).unknown(true),

      validationOptions: {
        libraryOptions: {
          abortEarly: false,
          allowUnknown: true,
        },
      },
    }),

    PrismaModule,
    AuthModule,
    UsersModule,
    ParentalConsentsModule,
    BadgesModule,
    CompetenciesModule,
    LearningModulesModule,
    ActivitiesModule,
    ResourcesModule,
    EnrollmentsModule,
    AttemptsModule,
    ProofsModule,
    ValidationsModule,
    JournalModule,
    ProgressModule,
    NotificationsModule,
    SourceDocumentsModule,
    AdminModule,
    StatisticsModule,
    AuditLogsModule,
    HealthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
