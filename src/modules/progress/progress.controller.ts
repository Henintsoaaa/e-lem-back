import { Controller, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user/current-user.decorator';
import type { AuthUser } from '../auth/decorators/current-user/current-user.decorator';
import { Roles } from '../auth/decorators/roles/roles.decorator';
import { ProgressService } from './progress.service';

@Controller('progress')
export class ProgressController {
  constructor(private readonly progress: ProgressService) {}

  @Roles('JEUNE')
  @Post('modules/:id/complete')
  terminerModule(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) moduleId: string,
  ) {
    return this.progress.terminerModule(user, moduleId);
  }
}
