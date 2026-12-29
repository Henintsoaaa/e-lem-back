import { IsString, Length } from 'class-validator';

export class ActivateAccountDto {
  @IsString() @Length(64, 64) token!: string;
}
