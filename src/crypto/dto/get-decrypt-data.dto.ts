import { IsString } from 'class-validator';

export class GetDecryptDataDto {
  @IsString()
  data1: string;

  @IsString()
  data2: string;
}
