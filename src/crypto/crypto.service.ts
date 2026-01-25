import { Injectable, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { VaultService } from '../vault';
import { ERROR_CODES } from './constants/error-codes';
import { MAX_PAYLOAD_LENGTH } from './constants/validation-constants';
import type {
  GetEncryptDataResponseDto,
  GetDecryptDataResponseDto,
} from './dto';

@Injectable()
export class CryptoService {
  private readonly logger = new Logger(CryptoService.name);

  constructor(private readonly vaultService: VaultService) {}

  encrypt(payload: string): GetEncryptDataResponseDto {
    // Validate payload length (max MAX_PAYLOAD_LENGTH characters)
    if (payload.length > MAX_PAYLOAD_LENGTH) {
      this.logger.error(
        `Encryption failed: Payload length ${payload.length} exceeds maximum of ${MAX_PAYLOAD_LENGTH} characters`,
      );
      return {
        successful: false,
        error_code: ERROR_CODES.INVALID_PAYLOAD_LENGTH,
        data: null,
      };
    }

    try {
      // Step 1: Generate random AES key (256-bit)
      const aesKey = crypto.randomBytes(32);

      // Step 2: Generate random IV for GCM (12 bytes recommended for GCM)
      const iv = crypto.randomBytes(12);

      // Step 3: Encrypt payload with AES-256-GCM
      const cipher = crypto.createCipheriv('aes-256-gcm', aesKey, iv);
      let encrypted = cipher.update(payload, 'utf8', 'base64');
      encrypted += cipher.final('base64');

      // Step 4: Get authentication tag (16 bytes for GCM)
      const authTag = cipher.getAuthTag();

      // Step 5: Combine IV, auth tag, and encrypted data
      // Format: base64(IV):base64(authTag):base64(ciphertext)
      const data2 =
        iv.toString('base64') +
        ':' +
        authTag.toString('base64') +
        ':' +
        encrypted;

      // Step 6: Encrypt AES key with RSA public key → data1
      // NOTE: Using PUBLIC key for encryption (standard approach for confidentiality)
      const publicKey = this.vaultService.getPublicKey();
      const data1 = crypto
        .publicEncrypt(
          {
            key: publicKey,
            padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
            oaepHash: 'sha256',
          },
          aesKey,
        )
        .toString('base64');

      return {
        successful: true,
        error_code: '',
        data: { data1, data2 },
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Encryption failed: ${errorMessage}`);
      return {
        successful: false,
        error_code: ERROR_CODES.ENCRYPTION_FAILED,
        data: null,
      };
    }
  }

  decrypt(data1: string, data2: string): GetDecryptDataResponseDto {
    // Validate required fields
    if (!data1 || !data2) {
      this.logger.error('Decryption failed: Missing required field(s)');
      return {
        successful: false,
        error_code: ERROR_CODES.MISSING_REQUIRED_FIELD,
        data: null,
      };
    }

    // Validate data2 format (should be IV:authTag:ciphertext)
    const parts = data2.split(':');
    if (parts.length !== 3) {
      this.logger.error(
        `Decryption failed: Invalid data format (expected 3 parts, got ${parts.length})`,
      );
      return {
        successful: false,
        error_code: ERROR_CODES.INVALID_DATA_FORMAT,
        data: null,
      };
    }

    try {
      // Step 1: Decrypt data1 with RSA private key to get AES key
      // NOTE: Using PRIVATE key for decryption (standard approach for confidentiality)
      const privateKey = this.vaultService.getPrivateKey();
      const aesKey = crypto.privateDecrypt(
        {
          key: privateKey,
          padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
          oaepHash: 'sha256',
        },
        Buffer.from(data1, 'base64'),
      );

      // Step 2: Extract IV, auth tag, and ciphertext from data2
      // Format: base64(IV):base64(authTag):base64(ciphertext)
      const iv = Buffer.from(parts[0], 'base64');
      const authTag = Buffer.from(parts[1], 'base64');
      const encryptedData = parts[2];

      // Step 3: Decrypt with AES-256-GCM
      const decipher = crypto.createDecipheriv('aes-256-gcm', aesKey, iv);
      decipher.setAuthTag(authTag);

      let decrypted = decipher.update(encryptedData, 'base64', 'utf8');
      decrypted += decipher.final('utf8');

      // Allow empty strings, but not null/undefined
      if (decrypted === null || decrypted === undefined) {
        this.logger.error(
          'Decryption failed: Decryption resulted in null/undefined payload',
        );
        return {
          successful: false,
          error_code: ERROR_CODES.DECRYPTION_FAILED,
          data: null,
        };
      }

      return {
        successful: true,
        error_code: '',
        data: { payload: decrypted },
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Decryption failed: ${errorMessage}`);
      return {
        successful: false,
        error_code: ERROR_CODES.DECRYPTION_FAILED,
        data: null,
      };
    }
  }
}
