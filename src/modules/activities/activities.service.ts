import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import type { AuthUser } from '../auth/decorators/current-user/current-user.decorator';
import { EnrollmentsService } from '../enrollments/enrollments.service';
import { ResourcesService } from '../resources/resources.service';

@Injectable()
export class ActivitiesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly enrollments: EnrollmentsService,
    private readonly resources: ResourcesService,
  ) {}

  async detail(user: AuthUser, id: string) {
    await this.enrollments.exigerAccesActivite(user, id);
    const activity = await this.prisma.activity.findUnique({
      where: { id },
      select: {
        id: true, moduleId: true, order: true, type: true, titleI18n: true,
        objectiveI18n: true, instructionI18n: true, durationMinutes: true,
        mandatory: true, proofType: true, privateResponse: true, configuration: true,
        questions: {
          orderBy: { order: 'asc' },
          select: {
            id: true, type: true, statementI18n: true, order: true,
            // "correct" n'est volontairement pas sélectionné
            choices: { select: { id: true, textI18n: true, order: true }, orderBy: { order: 'asc' } },
          },
        },
      },
    });
    return { ...activity, resources: await this.resources.parActivite(id) };
  }
}
