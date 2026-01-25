import { ApiProperty } from '@nestjs/swagger';

export class EncryptedDataDto {
  @ApiProperty({
    description: 'Encrypted AES key (encrypted with RSA public key)',
    example: 'dGVzdC1lbmNyeXB0ZWQta2V5',
  })
  data1: string;

  @ApiProperty({
    description:
      'Encrypted payload (encrypted with AES key). Format: base64(IV):base64(authTag):base64(ciphertext)',
    example: 'aXYtZXhhbXBsZQ==:dGFnLWV4YW1wbGU=:Y2lwaGVydGV4dC1leGFtcGxl',
  })
  data2: string;
}

export class GetEncryptDataSuccessResponseDto {
  @ApiProperty({
    description: 'Indicates if the operation was successful',
    example: true,
  })
  successful: true;

  @ApiProperty({
    description: 'Error code (empty string for successful operations)',
    example: '',
  })
  error_code: '';

  @ApiProperty({
    description: 'Encrypted data containing encrypted AES key and payload',
    type: () => EncryptedDataDto,
  })
  data: EncryptedDataDto;
}

export class GetEncryptDataErrorResponseDto {
  @ApiProperty({
    description: 'Indicates if the operation was successful',
    example: false,
  })
  successful: false;

  @ApiProperty({
    description: 'Error code indicating the type of failure',
    example: 'ENCRYPTION_FAILED',
    enum: [
      'ENCRYPTION_FAILED',
      'INVALID_PAYLOAD_LENGTH',
      'INVALID_DATA_FORMAT',
      'MISSING_REQUIRED_FIELD',
    ],
  })
  error_code: string;

  @ApiProperty({
    description: 'Data (null for error responses)',
    example: null,
    nullable: true,
  })
  data: null;
}

export type GetEncryptDataResponseDto =
  | GetEncryptDataSuccessResponseDto
  | GetEncryptDataErrorResponseDto;
