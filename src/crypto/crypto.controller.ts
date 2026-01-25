import {
  Controller,
  Post,
  Body,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CryptoService } from './crypto.service';
import { GetEncryptDataDto, GetDecryptDataDto } from './dto';
import type { GetEncryptDataRo, GetDecryptDataRo } from './ro';

@ApiTags('Crypto')
@Controller()
export class CryptoController {
  constructor(private readonly cryptoService: CryptoService) {}

  @Post('get-encrypt-data')
  @ApiOperation({ summary: 'Encrypt payload with hybrid RSA+AES encryption' })
  @ApiResponse({
    status: 200,
    description: 'Successfully encrypted data',
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  getEncryptData(
    @Body() getEncryptDataDto: GetEncryptDataDto,
  ): GetEncryptDataRo {
    return this.cryptoService.encrypt(getEncryptDataDto.payload);
  }

  @Post('get-decrypt-data')
  @ApiOperation({ summary: 'Decrypt data encrypted with hybrid RSA+AES' })
  @ApiResponse({
    status: 200,
    description: 'Successfully decrypted data',
  })
  @UsePipes(new ValidationPipe({ transform: true }))
  getDecryptData(
    @Body() getDecryptDataDto: GetDecryptDataDto,
  ): GetDecryptDataRo {
    return this.cryptoService.decrypt(
      getDecryptDataDto.data1,
      getDecryptDataDto.data2,
    );
  }
}
