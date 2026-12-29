import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user/current-user.decorator';
import type { AuthUser } from '../auth/decorators/current-user/current-user.decorator';
import { LearningModulesService } from './learning-modules.service';

@Controller('modules')
export class LearningModulesController {
  constructor(private readonly modules: LearningModulesService) {}

  @Get(':id')
  detail(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.modules.detail(user, id);
  }
}
