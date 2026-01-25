import { ApiProperty } from '@nestjs/swagger';

export class GetDecryptDataSuccessResponseDto {
  @ApiProperty({
    description: 'Indicates if the operation was successful',
    example: true,
  })
  successful: true;

  @ApiProperty({
    description: 'Decrypted payload (original plaintext)',
    example: 'Hello, World!',
  })
  payload: string;
}

export class GetDecryptDataErrorResponseDto {
  @ApiProperty({
    description: 'Indicates if the operation was successful',
    example: false,
  })
  successful: false;

  @ApiProperty({
    description: 'Error code indicating the type of failure',
    example: 'DECRYPTION_FAILED',
    enum: [
      'DECRYPTION_FAILED',
      'INVALID_DATA_FORMAT',
      'MISSING_REQUIRED_FIELD',
    ],
  })
  error_code: string;
}

export type GetDecryptDataResponseDto =
  | GetDecryptDataSuccessResponseDto
  | GetDecryptDataErrorResponseDto;
