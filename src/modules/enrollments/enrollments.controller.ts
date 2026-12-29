import { Controller, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user/current-user.decorator';
import type { AuthUser } from '../auth/decorators/current-user/current-user.decorator';
import { Roles } from '../auth/decorators/roles/roles.decorator';
import { EnrollmentsService } from './enrollments.service';

@Controller()
export class EnrollmentsController {
  constructor(private readonly enrollments: EnrollmentsService) {}

  @Roles('JEUNE')
  @Post('badges/:id/enroll')
  inscrire(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.enrollments.inscrire(user.id, id);
  }

  @Get('enrollments/me')
  mes(@CurrentUser() user: AuthUser) {
    return this.enrollments.mesInscriptions(user.id);
  }
}
