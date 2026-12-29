import { Transform } from 'class-transformer';
import { IsEmail } from 'class-validator';
import { normaliserEmail } from './email.transform';

export class RequestPasswordResetDto {
  @Transform(normaliserEmail) @IsEmail() email!: string;
}
