import {
  Controller,
  Post,
  Body,
  Patch,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { CryptoService } from './crypto.service';
import { GetEncryptDataDto as GetEncryptDataDto } from './dto/get-encrypt-data.dto';
import { GetEncryptDataRo } from './ro/get-encrypt-data.ro';
import { GetDecryptDataRo } from './ro/get-decrypt-data.ro';
import { GetDecryptDataDto } from './dto/get-decrypt-data.dto';

@Controller('crypto')
export class CryptoController {
  constructor(private readonly cryptoService: CryptoService) {}

  @Post('get-encrypt-data')
  @UsePipes(new ValidationPipe({ transform: true }))
  async getEncryptData(
    @Body() getEncryptDataDto: GetEncryptDataDto,
  ): Promise<GetEncryptDataRo> {
    console.log(getEncryptDataDto);
    return Promise.resolve({
      successful: true,
      data: { data1: '', data2: '' },
    });
  }

  @Patch('get-decrypt-data')
  @UsePipes(new ValidationPipe({ transform: true }))
  async getDencryptData(
    @Body() getDecryptDataDto: GetDecryptDataDto,
  ): Promise<GetDecryptDataRo> {
    console.log(getDecryptDataDto);
    return Promise.resolve({ successful: true, payload: '' });
  }
}
