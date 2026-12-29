import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import type { AuthUser } from '../auth/decorators/current-user/current-user.decorator';
import { EnrollmentsService } from '../enrollments/enrollments.service';

@Injectable()
export class ProgressService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly enrollments: EnrollmentsService,
  ) {}

  async terminerModule(user: AuthUser, moduleId: string) {
    const module = await this.prisma.learningModule.findUnique({
      where: { id: moduleId },
      select: { id: true, badgeId: true },
    });
    if (!module) throw new NotFoundException('Module introuvable');

    await this.enrollments.exigerInscription(user, module.badgeId);

    const enrollment = await this.prisma.enrollment.findUnique({
      where: {
        userId_badgeId: { userId: user.id, badgeId: module.badgeId },
      },
      select: { id: true },
    });
    if (!enrollment) throw new NotFoundException('Inscription introuvable');

    return this.prisma.$transaction(async (transaction) => {
      await transaction.moduleCompletion.createMany({
        data: [
          {
            enrollmentId: enrollment.id,
            moduleId: module.id,
          },
        ],
        skipDuplicates: true,
      });

      const completion = await transaction.moduleCompletion.findUniqueOrThrow({
        where: {
          enrollmentId_moduleId: {
            enrollmentId: enrollment.id,
            moduleId: module.id,
          },
        },
        select: { completedAt: true },
      });

      const [moduleCount, completedModuleCount] = await Promise.all([
        transaction.learningModule.count({
          where: { badgeId: module.badgeId },
        }),
        transaction.moduleCompletion.count({
          where: {
            enrollmentId: enrollment.id,
            module: { badgeId: module.badgeId },
          },
        }),
      ]);

      const progressPct =
        moduleCount === 0
          ? 0
          : Math.round((completedModuleCount / moduleCount) * 100);

      await transaction.enrollment.update({
        where: { id: enrollment.id },
        data: { progressPct },
      });

      return {
        moduleId: module.id,
        completedAt: completion.completedAt,
        progressPct,
      };
    });
  }
}
