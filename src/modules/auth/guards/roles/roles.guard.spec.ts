import { ForbiddenException } from '@nestjs/common';
import { RolesGuard } from './roles.guard';

const tester = (role: string) => {
  const guard = new RolesGuard({ getAllAndOverride: () => ['ADMIN'] } as any);
  return guard.canActivate({
    getHandler: () => null, getClass: () => null,
    switchToHttp: () => ({ getRequest: () => ({ user: { role } }) }),
  } as any);
};

describe('RolesGuard', () => {
  it('accepte ADMIN', () => expect(tester('ADMIN')).toBe(true));
  it('refuse JEUNE', () => expect(() => tester('JEUNE')).toThrow(ForbiddenException));
});
