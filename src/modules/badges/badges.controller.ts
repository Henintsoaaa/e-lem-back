import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { BadgesService } from './badges.service';

@Controller('badges')
export class BadgesController {
  constructor(private readonly badges: BadgesService) {}

  @Get()
  lister() { return this.badges.lister(); }

  @Get(':id')
  detail(@Param('id', ParseUUIDPipe) id: string) { return this.badges.detail(id); }
}
