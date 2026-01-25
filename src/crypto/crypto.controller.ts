import {
  Controller,
  Post,
  Body,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiExtraModels,
} from '@nestjs/swagger';
import { CryptoService } from './crypto.service';
import {
  GetEncryptDataDto,
  GetDecryptDataDto,
  GetEncryptDataSuccessResponseDto,
  GetEncryptDataErrorResponseDto,
  GetDecryptDataSuccessResponseDto,
  GetDecryptDataErrorResponseDto,
  EncryptedDataDto,
  DecryptedPayloadDto,
} from './dto';
import type {
  GetEncryptDataResponseDto,
  GetDecryptDataResponseDto,
} from './dto';

@ApiTags('Crypto')
@ApiExtraModels(
  GetEncryptDataSuccessResponseDto,
  GetEncryptDataErrorResponseDto,
  GetDecryptDataSuccessResponseDto,
  GetDecryptDataErrorResponseDto,
  EncryptedDataDto,
  DecryptedPayloadDto,
)
@Controller('crypto')
export class CryptoController {
  constructor(private readonly cryptoService: CryptoService) {}

  @Post('get-encrypt-data')
  @ApiOperation({ summary: 'Encrypt payload with hybrid RSA+AES encryption' })
  @ApiResponse({
    status: 200,
    description:
      'Encryption response - Returns either success with encrypted data or error with error code',
    schema: {
      oneOf: [
        { $ref: '#/components/schemas/GetEncryptDataSuccessResponseDto' },
        { $ref: '#/components/schemas/GetEncryptDataErrorResponseDto' },
      ],
    },
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  getEncryptData(
    @Body() getEncryptDataDto: GetEncryptDataDto,
  ): GetEncryptDataResponseDto {
    return this.cryptoService.encrypt(getEncryptDataDto.payload);
  }

  @Post('get-decrypt-data')
  @ApiOperation({ summary: 'Decrypt data encrypted with hybrid RSA+AES' })
  @ApiResponse({
    status: 200,
    description:
      'Decryption response - Returns either success with decrypted payload or error with error code',
    schema: {
      oneOf: [
        { $ref: '#/components/schemas/GetDecryptDataSuccessResponseDto' },
        { $ref: '#/components/schemas/GetDecryptDataErrorResponseResponseDto' },
      ],
    },
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  getDecryptData(
    @Body() getDecryptDataDto: GetDecryptDataDto,
  ): GetDecryptDataResponseDto {
    return this.cryptoService.decrypt(
      getDecryptDataDto.data1,
      getDecryptDataDto.data2,
    );
  }
}
