import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class VaultService implements OnModuleInit {
  private readonly logger = new Logger(VaultService.name);
  private privateKey: string;
  private publicKey: string;

  constructor(private configService: ConfigService) {}

  onModuleInit() {
    this.logger.log('Fetching keys from vault...');

    // Pretend to fetch from vault, but actually read from env
    const privateKey = this.configService.get<string>('RSA_PRIVATE_KEY');
    const publicKey = this.configService.get<string>('RSA_PUBLIC_KEY');

    if (!privateKey || !publicKey) {
      throw new Error(
        'RSA keys not found in environment variables. Please configure RSA_PRIVATE_KEY and RSA_PUBLIC_KEY in .env file',
      );
    }

    // Handle escaped newlines if keys are stored as single-line strings
    this.privateKey = privateKey.replace(/\\n/g, '\n');
    this.publicKey = publicKey.replace(/\\n/g, '\n');

    this.logger.log('Successfully loaded keys from vault');
  }

  getPrivateKey(): string {
    return this.privateKey;
  }

  getPublicKey(): string {
    return this.publicKey;
  }
}
