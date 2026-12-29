import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import type { AuthUser } from '../auth/decorators/current-user/current-user.decorator';
import { EnrollmentsService } from '../enrollments/enrollments.service';

@Injectable()
export class LearningModulesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly enrollments: EnrollmentsService,
  ) {}

  async detail(user: AuthUser, id: string) {
    const module = await this.prisma.learningModule.findUnique({
      where: { id },
      select: {
        id: true, badgeId: true, order: true, titleI18n: true, keyMessageI18n: true,
        activities: {
          select: { id: true, order: true, type: true, titleI18n: true, durationMinutes: true, mandatory: true },
          orderBy: { order: 'asc' },
        },
      },
    });
    if (!module) throw new NotFoundException('Module introuvable');
    await this.enrollments.exigerInscription(user, module.badgeId);
    return module;
  }
}
