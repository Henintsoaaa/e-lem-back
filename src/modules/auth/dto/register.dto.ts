import { Transform } from 'class-transformer';
import { IsDateString, IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { normaliserEmail } from './email.transform';

export class RegisterDto {
  @Transform(normaliserEmail) @IsEmail() email!: string;
  @IsString() @MinLength(8) @MaxLength(128) motDePasse!: string;
  @IsString() @MinLength(1) @MaxLength(80) prenom!: string;
  @IsString() @MinLength(1) @MaxLength(80) nom!: string;
  @IsDateString() dateNaissance!: string;
}
