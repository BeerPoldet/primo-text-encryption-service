import { IsString, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { MAX_PAYLOAD_LENGTH } from '../constants/validation-constants';

export class GetEncryptDataDto {
  @ApiProperty({
    description: 'Payload to encrypt',
    minLength: 0,
    maxLength: MAX_PAYLOAD_LENGTH,
    example: 'Hello, World!',
  })
  @IsString()
  @Length(0, MAX_PAYLOAD_LENGTH)
  payload: string;
}
