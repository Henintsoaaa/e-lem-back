import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import type { AuthUser } from '../auth/decorators/current-user/current-user.decorator';

@Injectable()
export class EnrollmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async inscrire(userId: string, badgeId: string) {
    const badge = await this.prisma.badge.findFirst({ where: { id: badgeId, status: 'PUBLIE' } });
    if (!badge) throw new NotFoundException('Badge introuvable');
    return this.prisma.enrollment.upsert({
      where: { userId_badgeId: { userId, badgeId } },
      update: {},
      create: { userId, badgeId },
    });
  }

  mesInscriptions(userId: string) {
    return this.prisma.enrollment.findMany({
      where: { userId },
      select: {
        id: true, enrolledAt: true, progressPct: true, badgeAwardedAt: true,
        badge: { select: { id: true, code: true, titleI18n: true } },
      },
    });
  }

  // réservé aux inscrites ; l'ADMIN peut tout consulter
  async exigerInscription(user: AuthUser, badgeId: string) {
    if (user.role === 'ADMIN') return;
    const inscription = await this.prisma.enrollment.findFirst({
      where: { userId: user.id, badgeId, badge: { status: 'PUBLIE' } },
      select: { id: true },
    });
    if (!inscription) throw new ForbiddenException('Inscris-toi d’abord à ce badge');
  }

  async exigerAccesActivite(user: AuthUser, activityId: string) {
    const activity = await this.prisma.activity.findUnique({
      where: { id: activityId },
      select: { module: { select: { badgeId: true } } },
    });
    if (!activity) throw new NotFoundException('Activité introuvable');
    await this.exigerInscription(user, activity.module.badgeId);
  }
}
