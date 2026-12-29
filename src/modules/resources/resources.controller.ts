import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user/current-user.decorator';
import type { AuthUser } from '../auth/decorators/current-user/current-user.decorator';
import { EnrollmentsService } from '../enrollments/enrollments.service';
import { ResourcesService } from './resources.service';

@Controller('activities/:activityId/resources')
export class ResourcesController {
  constructor(
    private readonly resources: ResourcesService,
    private readonly enrollments: EnrollmentsService,
  ) {}

  @Get()
  async lister(@CurrentUser() user: AuthUser, @Param('activityId', ParseUUIDPipe) id: string) {
    await this.enrollments.exigerAccesActivite(user, id);
    return this.resources.parActivite(id);
  }
}
