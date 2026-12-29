import { ForbiddenException } from '@nestjs/common';
import { EnrollmentsService } from './enrollments.service';

jest.mock('../../prisma/prisma.service', () => ({
  PrismaService: class PrismaService {},
}));

describe('EnrollmentsService', () => {
  const service = new EnrollmentsService({
    enrollment: { findFirst: async () => null },
  } as any);

  it('refuse une jeune non inscrite', () =>
    expect(service.exigerInscription({ id: '1', prenom: 'A', role: 'JEUNE' }, 'b'))
      .rejects.toThrow(ForbiddenException));
});
