import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GetDecryptDataDto {
  @ApiProperty({
    description: 'Encrypted AES key (encrypted with RSA public key)',
    example: 'base64-encoded-encrypted-key',
  })
  @IsString()
  data1: string;

  @ApiProperty({
    description: 'Encrypted payload (encrypted with AES key)',
    example: 'base64-encoded-encrypted-payload',
  })
  @IsString()
  data2: string;
}
