import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { AuthRepository } from '../../auth.repository';
import type { AuthUser } from '../../decorators/current-user/current-user.decorator';
import { IS_PUBLIC } from '../../decorators/public/public.decorator';
import { empreinte } from '../../token.util';

type AuthenticatedRequest = Request & { user?: AuthUser };

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private jwt: JwtService,
    private repo: AuthRepository,
  ) {}

  async canActivate(ctx: ExecutionContext) {
    if (
      this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
        ctx.getHandler(),
        ctx.getClass(),
      ])
    ) {
      return true;
    }
    const req = ctx.switchToHttp().getRequest<AuthenticatedRequest>();
    const [type, token] = req.headers.authorization?.split(' ') ?? [];
    if (type !== 'Bearer' || !token) throw new UnauthorizedException();

    let payload: { sub: string; v: string };
    try {
      payload = await this.jwt.verifyAsync<{ sub: string; v: string }>(token);
    } catch {
      throw new UnauthorizedException();
    }
    const user = await this.repo.parId(payload.sub);
    // refuse un compte désactivé, ou un jeton émis avant un changement de mot de passe
    if (!user?.actif || payload.v !== empreinte(user.motDePasseHash)) {
      throw new UnauthorizedException();
    }
    req.user = {
      id: user.id,
      prenom: user.prenom,
      role: user.role.code,
    };
    return true;
  }
}
