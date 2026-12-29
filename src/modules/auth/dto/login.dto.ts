import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength } from 'class-validator';
import { normaliserEmail } from './email.transform';

export class LoginDto {
  @Transform(normaliserEmail) @IsEmail() email!: string;
  @IsString() @MaxLength(128) motDePasse!: string;
}
