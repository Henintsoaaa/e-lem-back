import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { AuthRepository, TypeJeton } from './auth.repository';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { MailService } from './mail.service';
import { empreinte, nouveauJeton, sha256 } from './token.util';

@Injectable()
export class AuthService {
  constructor(
    private readonly repo: AuthRepository,
    private readonly jwt: JwtService,
    private readonly mail: MailService,
  ) {}

  async register({ motDePasse, dateNaissance, ...dto }: RegisterDto) {
    if (await this.repo.parEmail(dto.email))
      throw new ConflictException('Email déjà utilisé');
    const naissance = new Date(dateNaissance);
    const limite = new Date();
    limite.setFullYear(limite.getFullYear() - 18);
    const user = await this.repo.creer({
      ...dto,
      dateNaissance: naissance,
      mineure: naissance > limite,
      motDePasseHash: await argon2.hash(motDePasse),
    });
    await this.envoyerLien(user.id, user.email, 'activation');
    return {
      message:
        'Compte créé. Consulte ton email et clique sur le bouton pour activer ton compte.',
    };
  }

  async activate(token: string) {
    const id = await this.repo.consommerJeton(sha256(token), 'activation');
    if (!id) throw new BadRequestException('Lien invalide ou expiré');
    await this.repo.activer(id);
    const user = await this.repo.parId(id);
    if (!user) throw new BadRequestException('Compte introuvable');
    return this.creerSession(user);
  }

  async login({ email, motDePasse }: LoginDto) {
    const user = await this.repo.parEmail(email);
    if (!user || !(await argon2.verify(user.motDePasseHash, motDePasse))) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }
    if (!user.actif) {
      // jamais activé : on renvoie un lien. Désactivé par un admin : rien.
      if (!(await this.repo.aDejaActive(user.id))) {
        await this.envoyerLien(user.id, user.email, 'activation');
      }
      throw new UnauthorizedException(
        'Compte inactif. Vérifie tes emails ou contacte ta responsable.',
      );
    }
    return this.creerSession(user);
  }

  async requestPasswordReset(email: string) {
    const user = await this.repo.parEmail(email);
    if (user?.actif)
      await this.envoyerLien(user.id, user.email, 'reinitialisation');
    // même réponse dans tous les cas : ne révèle pas si le compte existe
    return { message: 'Si ce compte existe, un email a été envoyé.' };
  }

  async resetPassword({ token, motDePasse }: ResetPasswordDto) {
    const id = await this.repo.consommerJeton(
      sha256(token),
      'reinitialisation',
    );
    if (!id) throw new BadRequestException('Lien invalide ou expiré');
    await this.repo.changerMotDePasse(id, await argon2.hash(motDePasse));
    return { message: 'Mot de passe modifié. Tu peux te connecter.' };
  }

  private async envoyerLien(id: string, email: string, type: TypeJeton) {
    const activation = type === 'activation';

    const token = nouveauJeton();
    const duree = activation ? 24 * 60 : 30; // minutes

    await this.repo.creerJeton(
      id,
      type,
      sha256(token),
      new Date(Date.now() + duree * 60_000),
    );

    const front = process.env.FRONTEND_URL ?? 'http://localhost:5173';

    const route = activation ? 'activer' : 'reinitialiser';
    const url = `${front.replace(/\/$/, '')}/${route}?token=${encodeURIComponent(token)}`;

    const sujet = activation
      ? 'Active ton compte Mpanazava'
      : 'Réinitialisation de ton mot de passe';

    const libelleBouton = activation
      ? 'Activer mon compte'
      : 'Réinitialiser mon mot de passe';

    await this.mail.envoyer(email, sujet, url, libelleBouton);
  }

  private async creerSession(
    user: NonNullable<Awaited<ReturnType<AuthRepository['parId']>>>,
  ) {
    return {
      token: await this.jwt.signAsync({
        sub: user.id,
        v: empreinte(user.motDePasseHash),
      }),
      utilisateur: {
        id: user.id,
        prenom: user.prenom,
        role: user.role.code,
      },
    };
  }
}
