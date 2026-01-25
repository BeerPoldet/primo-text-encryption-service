import { Test, TestingModule } from '@nestjs/testing';
import { CryptoController } from './crypto.controller';
import { CryptoService } from './crypto.service';
import { VaultService } from '../vault/vault.service';
import { GetEncryptDataDto } from './dto/get-encrypt-data.dto';
import { GetDecryptDataDto } from './dto/get-decrypt-data.dto';
import { ERROR_CODES } from './constants/error-codes';
import { Logger } from '@nestjs/common';

describe('CryptoController', () => {
  let controller: CryptoController;
  let cryptoService: CryptoService;

  const mockPrivateKey = `-----BEGIN PRIVATE KEY-----
MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQDj/bCvV3K0+r/s
vhunWXExe3TuwYNOB7JK+Pbx3ML0n/+dfSi2OwNrEEkVTuFzF39uIx9/UiMYUE/B
aEBkPN/ie5JRLs0hSgwZtz53YOoGB62qt/4Bl6eKLaD9u1H37R09pvD8HhGvVVXq
2tb4D3rNoo9lZapYxnohAV4DAdyNK4xN0dqYNxm6LI3l4fOEk729VI9KvAeDHYGQ
brud7wTgPgo52Enet2zpc/V8oxGwyaivOWDchBH78PZva9tEUG0ipBcLi+tQfDvf
9UWDJXAG1P0FOD+FzG1u3GxGCd33sctJgZ1xF6OwSCl3pu6twMs18x774Ls94xjd
pc53hW+7AgMBAAECggEAJV07uhi+S0u27YEgfhYp916QxNpA/yZCwYe4zN2Ns9KO
7UwIQok8X6z9FTlmuFp2/2FRNagL6V2sHHnN57+UP4VZ7uUZKCX/Aq3l1mGzKMbU
XuClh7RHeF1O/5ZV8ihRfPuhjegNpOr62DECPwgma5IDJy54svDgLg2PzzVcZGQZ
6xVVaNC/xcbv+6U6qxLi9xrXw1/bQS33hNZrf5y7KFsZFIaR15PWfP8mf3HyNXUY
v/FEzuI2gXGWKwBSK6KIeqUjEsju8N28MPMys1tnBpGaj87X/b/3L/7fG3WnMlrf
jGgyH6Jy571f5G/anFOOx6k8mzBeY/s3257tCsc+RQKBgQD7qv4B9PahDnAoRvvc
d/oV3V7NjCJC9EnQyrFUS6AM/voxxkJe/ysLFHn+wSFgpFJD8+zClg4tpt47CXA+
pfDPAnYY0LIH9OuLkHhuxRPJ7jJZndGJ0SM2bkAgjASA2pOli6j2HRzlA7w8szRh
6REzXaVC8lJsg92q9uLiS+I4TQKBgQDn6lzBN1veHK9geGl/NoNGFHkdX4IMg9Vs
/YPn0LlTW05exVMA+gllL0iz8cfAPu4D8tiqtqbErPl55cxj+cy+W7qLAFkQ/p3I
4Ub0yQG61ViRX/R8Oa9s5O/JlF4Jxj/XLLiSKqXX8lEh9a9K0w3t+r7Oqutnu6/j
pnWuaLhMJwKBgQCa94CvbcrMA5r2gjcmW85n1kdBJJAYUFp/scAd2u9z8THYom9O
FavIh9RTFVNbMfPiGfppG4Mhg0YGblpqiT3OCoLz5tYpZhwAdXZjJwF3bzAb1L0p
MtmO87aTFATV30HZRzVET0ryjilD60lPHPfVfE19+r7cSRqe4qV0mSt0ZQKBgFvf
IcOBFKmWn3sN+GzmwXY/ogMa1L/0cdXtUBXDP8dfwloUvV8DrjkhVCHExCbKRyvV
RjPKi6IaC/JYMHHigVNfrzRlfOMYmpT7eUp7Xm4PGjjs1ENp7q6qursWRXKF0MCC
/NMahfxYB//1/e0cUsZVsMTaPMspNPJv/OqMnYW9AoGBANlnETxA6aZBHcQpqA8w
N0J2pxKDXoOuSxaVdvjAlaL+Ej0bqHzVLnvi/QNh/MTg7WeBE+/kQVPCfEN1DADj
2FveUM1Vavg/rhxb3QsQDep0lg4WejGaC9kmbFWoIKhHArB/zUkCxveiQM+Z71PQ
2mAHdRRA+s+hn2EbetJB7jVA
-----END PRIVATE KEY-----`; // gitleaks:allow

  const mockPublicKey = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA4/2wr1dytPq/7L4bp1lx
MXt07sGDTgeySvj28dzC9J//nX0otjsDaxBJFU7hcxd/biMff1IjGFBPwWhAZDzf
4nuSUS7NIUoMGbc+d2DqBgetqrf+AZenii2g/btR9+0dPabw/B4Rr1VV6trW+A96
zaKPZWWqWMZ6IQFeAwHcjSuMTdHamDcZuiyN5eHzhJO9vVSPSrwHgx2BkG67ne8E
4D4KOdhJ3rds6XP1fKMRsMmorzlg3IQR+/D2b2vbRFBtIqQXC4vrUHw73/VFgyVw
BtT9BTg/hcxtbtxsRgnd97HLSYGdcRejsEgpd6burcDLNfMe++C7PeMY3aXOd4Vv
uwIDAQAB
-----END PUBLIC KEY-----`; // gitleaks:allow

  beforeEach(async () => {
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    const mockVaultService = {
      getPrivateKey: jest.fn().mockReturnValue(mockPrivateKey),
      getPublicKey: jest.fn().mockReturnValue(mockPublicKey),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CryptoController],
      providers: [
        CryptoService,
        {
          provide: VaultService,
          useValue: mockVaultService,
        },
      ],
    }).compile();

    controller = module.get<CryptoController>(CryptoController);
    cryptoService = module.get<CryptoService>(CryptoService);
  });

  describe('CryptoController Definition', () => {
    it('should be defined', () => {
      expect(controller).toBeDefined();
    });
  });

  describe('POST /crypto/get-encrypt-data', () => {
    it('should return encrypted data for valid payload', () => {
      const dto: GetEncryptDataDto = {
        payload: 'Hello, World!',
      };

      const result = controller.getEncryptData(dto);

      expect(result.successful).toBe(true);
      if (result.successful) {
        expect(result.data).toBeDefined();
        expect(result.data.data1).toBeDefined();
        expect(result.data.data2).toBeDefined();
        expect(typeof result.data.data1).toBe('string');
        expect(typeof result.data.data2).toBe('string');
        expect(result.data.data1.length).toBeGreaterThan(0);
        expect(result.data.data2.length).toBeGreaterThan(0);
      }
    });

    it('should encrypt empty string successfully', () => {
      const dto: GetEncryptDataDto = {
        payload: '',
      };

      const result = controller.getEncryptData(dto);

      expect(result.successful).toBe(true);
      if (result.successful) {
        expect(result.data).toBeDefined();
        expect(result.data.data1).toBeDefined();
        expect(result.data.data2).toBeDefined();
      }
    });

    it('should encrypt payload at maximum length (2000 chars)', () => {
      const dto: GetEncryptDataDto = {
        payload: 'a'.repeat(2000),
      };

      const result = controller.getEncryptData(dto);

      expect(result.successful).toBe(true);
      if (result.successful) {
        expect(result.data).toBeDefined();
        expect(result.data.data1).toBeDefined();
        expect(result.data.data2).toBeDefined();
      }
    });

    it('should return error for payload exceeding maximum length', () => {
      const dto: GetEncryptDataDto = {
        payload: 'a'.repeat(2001),
      };

      const result = controller.getEncryptData(dto);

      expect(result.successful).toBe(false);
      if (!result.successful) {
        expect(result.error_code).toBe(ERROR_CODES.INVALID_PAYLOAD_LENGTH);
      }
    });

    it('should call cryptoService.encrypt with the correct payload', () => {
      const dto: GetEncryptDataDto = {
        payload: 'Test payload',
      };

      const encryptSpy = jest.spyOn(cryptoService, 'encrypt');

      controller.getEncryptData(dto);

      expect(encryptSpy).toHaveBeenCalledWith('Test payload');
      expect(encryptSpy).toHaveBeenCalledTimes(1);
    });

    it('should handle JSON payloads correctly', () => {
      const jsonPayload = JSON.stringify({
        message: 'secret data',
        value: 42,
      });
      const dto: GetEncryptDataDto = {
        payload: jsonPayload,
      };

      const result = controller.getEncryptData(dto);

      expect(result.successful).toBe(true);
      if (result.successful) {
        expect(result.data.data1).toBeDefined();
        expect(result.data.data2).toBeDefined();
      }
    });
  });

  describe('POST /crypto/get-decrypt-data', () => {
    it('should return decrypted payload for valid encrypted data', () => {
      const originalPayload = 'Hello, World!';

      // First encrypt
      const encryptDto: GetEncryptDataDto = {
        payload: originalPayload,
      };
      const encryptResult = controller.getEncryptData(encryptDto);

      expect(encryptResult.successful).toBe(true);
      if (!encryptResult.successful) return;

      // Then decrypt
      const decryptDto: GetDecryptDataDto = {
        data1: encryptResult.data.data1,
        data2: encryptResult.data.data2,
      };
      const decryptResult = controller.getDecryptData(decryptDto);

      expect(decryptResult.successful).toBe(true);
      if (decryptResult.successful) {
        expect(decryptResult.data.payload).toBe(originalPayload);
      }
    });

    it('should decrypt long payload successfully', () => {
      const originalPayload = 'a'.repeat(2000);

      // First encrypt
      const encryptDto: GetEncryptDataDto = {
        payload: originalPayload,
      };
      const encryptResult = controller.getEncryptData(encryptDto);

      expect(encryptResult.successful).toBe(true);
      if (!encryptResult.successful) return;

      // Then decrypt
      const decryptDto: GetDecryptDataDto = {
        data1: encryptResult.data.data1,
        data2: encryptResult.data.data2,
      };
      const decryptResult = controller.getDecryptData(decryptDto);

      expect(decryptResult.successful).toBe(true);
      if (decryptResult.successful) {
        expect(decryptResult.data.payload).toBe(originalPayload);
      }
    });

    it('should return error for invalid data1 (encrypted AES key)', () => {
      const dto: GetDecryptDataDto = {
        data1: 'invalid-base64-data',
        data2: 'aW52YWxpZA==:aW52YWxpZA==:aW52YWxpZA==',
      };

      const result = controller.getDecryptData(dto);

      expect(result.successful).toBe(false);
      if (!result.successful) {
        expect(result.error_code).toBe(ERROR_CODES.DECRYPTION_FAILED);
      }
    });

    it('should return error for invalid data2 format (missing parts)', () => {
      // Get valid encrypted data first
      const encryptDto: GetEncryptDataDto = {
        payload: 'test',
      };
      const encryptResult = controller.getEncryptData(encryptDto);
      expect(encryptResult.successful).toBe(true);
      if (!encryptResult.successful) return;

      // Use invalid data2 format (only 2 parts instead of 3)
      const dto: GetDecryptDataDto = {
        data1: encryptResult.data.data1,
        data2: 'invalid:format',
      };

      const result = controller.getDecryptData(dto);

      expect(result.successful).toBe(false);
      if (!result.successful) {
        expect(result.error_code).toBe(ERROR_CODES.INVALID_DATA_FORMAT);
      }
    });

    it('should return error when data1 is missing', () => {
      const dto: GetDecryptDataDto = {
        data1: '',
        data2: 'aW52YWxpZA==:aW52YWxpZA==:aW52YWxpZA==',
      };

      const result = controller.getDecryptData(dto);

      expect(result.successful).toBe(false);
      if (!result.successful) {
        expect(result.error_code).toBe(ERROR_CODES.MISSING_REQUIRED_FIELD);
      }
    });

    it('should return error when data2 is missing', () => {
      const dto: GetDecryptDataDto = {
        data1: 'aW52YWxpZA==',
        data2: '',
      };

      const result = controller.getDecryptData(dto);

      expect(result.successful).toBe(false);
      if (!result.successful) {
        expect(result.error_code).toBe(ERROR_CODES.MISSING_REQUIRED_FIELD);
      }
    });

    it('should call cryptoService.decrypt with correct parameters', () => {
      const dto: GetDecryptDataDto = {
        data1: 'test-data1',
        data2: 'test:data:2',
      };

      const decryptSpy = jest.spyOn(cryptoService, 'decrypt');

      controller.getDecryptData(dto);

      expect(decryptSpy).toHaveBeenCalledWith('test-data1', 'test:data:2');
      expect(decryptSpy).toHaveBeenCalledTimes(1);
    });

    it('should handle round-trip encryption/decryption of JSON payload', () => {
      const originalPayload = JSON.stringify({
        message: 'secret data',
        value: 42,
        nested: { key: 'value' },
      });

      // Encrypt
      const encryptDto: GetEncryptDataDto = {
        payload: originalPayload,
      };
      const encryptResult = controller.getEncryptData(encryptDto);
      expect(encryptResult.successful).toBe(true);
      if (!encryptResult.successful) return;

      // Decrypt
      const decryptDto: GetDecryptDataDto = {
        data1: encryptResult.data.data1,
        data2: encryptResult.data.data2,
      };
      const decryptResult = controller.getDecryptData(decryptDto);

      expect(decryptResult.successful).toBe(true);
      if (decryptResult.successful) {
        expect(decryptResult.data.payload).toBe(originalPayload);
        expect(JSON.parse(decryptResult.data.payload)).toEqual(
          JSON.parse(originalPayload),
        );
      }
    });
  });
});
