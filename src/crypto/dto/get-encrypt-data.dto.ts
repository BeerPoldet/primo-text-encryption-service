import { IsString } from 'class-validator';

export class GetEncryptDataDto {
  @IsString()
  payload: string;
}
