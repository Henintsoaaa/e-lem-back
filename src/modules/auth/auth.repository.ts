// SEUL fichier qui dépend des noms Prisma
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export type TypeJeton = 'activation' | 'reinitialisation';
export type NouveauCompte = {
  email: string;
  motDePasseHash: string;
  prenom: string;
  nom: string;
  dateNaissance: Date;
  mineure: boolean;
};

const TYPES = {
  activation: 'ACTIVATION',
  reinitialisation: 'REINITIALISATION',
} as const;

@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  async parEmail(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { role: true },
    });
    return user && this.versCompte(user);
  }

  async parId(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { role: true },
    });
    return user && this.versCompte(user);
  }

  creer(compte: NouveauCompte) {
    return this.prisma.user.create({
      data: {
        email: compte.email,
        passwordHash: compte.motDePasseHash,
        firstName: compte.prenom,
        lastName: compte.nom,
        birthDate: compte.dateNaissance,
        active: false,
        role: { connect: { code: 'JEUNE' } },
        ...(compte.mineure && {
          parentalConsents: { create: { status: 'EN_ATTENTE' as const } },
        }),
      },
    });
  }

  creerJeton(
    userId: string,
    type: TypeJeton,
    tokenHash: string,
    expiresAt: Date,
  ) {
    return this.prisma.authToken.create({
      data: { userId, type: TYPES[type], tokenHash, expiresAt },
    });
  }

  async aDejaActive(userId: string) {
    const n = await this.prisma.authToken.count({
      where: { userId, type: TYPES.activation, usedAt: { not: null } },
    });
    return n > 0;
  }

  // usage unique : une seule requête peut consommer le jeton
  async consommerJeton(
    tokenHash: string,
    type: TypeJeton,
  ): Promise<string | null> {
    const jeton = await this.prisma.authToken.findUnique({
      where: { tokenHash },
    });
    if (!jeton || jeton.type !== TYPES[type]) return null;

    const { count } = await this.prisma.authToken.updateMany({
      where: { id: jeton.id, usedAt: null, expiresAt: { gt: new Date() } },
      data: { usedAt: new Date() },
    });
    if (count !== 1) return null;

    // périme les autres liens du même type
    await this.prisma.authToken.updateMany({
      where: { userId: jeton.userId, type: TYPES[type], usedAt: null },
      data: { expiresAt: new Date() },
    });
    return jeton.userId;
  }

  activer(id: string) {
    return this.prisma.user.update({ where: { id }, data: { active: true } });
  }

  changerMotDePasse(id: string, passwordHash: string) {
    return this.prisma.user.update({ where: { id }, data: { passwordHash } });
  }

  // traduit les noms Prisma vers ceux utilisés par le service et le guard
  private versCompte(u: {
    id: string;
    email: string;
    passwordHash: string;
    firstName: string;
    active: boolean;
    role: { code: string };
  }) {
    return {
      id: u.id,
      email: u.email,
      motDePasseHash: u.passwordHash,
      prenom: u.firstName,
      actif: u.active,
      role: u.role,
    };
  }
}
