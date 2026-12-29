import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ResourcesService {
  constructor(private readonly prisma: PrismaService) {}

  // l'accès doit être vérifié par l'appelant
  parActivite(activityId: string) {
    return this.prisma.resource.findMany({
      where: { activityId },
      select: { id: true, type: true, language: true, fileKey: true, content: true, order: true },
      orderBy: { order: 'asc' },
    });
  }
}
