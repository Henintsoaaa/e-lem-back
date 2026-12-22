import { Module } from '@nestjs/common';
import { ParentalConsentsController } from './parental-consents.controller';
import { ParentalConsentsService } from './parental-consents.service';

@Module({
  controllers: [ParentalConsentsController],
  providers: [ParentalConsentsService]
})
export class ParentalConsentsModule {}
