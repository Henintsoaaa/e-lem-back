import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class BadgesService {
  constructor(private readonly prisma: PrismaService) {}

  lister() {
    return this.prisma.badge.findMany({
      where: { status: 'PUBLIE' },
      select: { id: true, code: true, titleI18n: true, descriptionI18n: true, imageKey: true },
      orderBy: { code: 'asc' },
    });
  }

  async detail(id: string) {
    const badge = await this.prisma.badge.findFirst({
      where: { id, status: 'PUBLIE' },
      select: {
        id: true, code: true, titleI18n: true, descriptionI18n: true,
        modules: {
          select: { id: true, order: true, titleI18n: true, keyMessageI18n: true },
          orderBy: { order: 'asc' },
        },
      },
    });
    if (!badge) throw new NotFoundException('Badge introuvable');
    return badge;
  }
}
