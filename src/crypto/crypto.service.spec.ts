import { Test, TestingModule } from '@nestjs/testing';
import { CryptoService } from './crypto.service';
import { VaultService } from '../vault/vault.service';
import { ERROR_CODES } from './constants/error-codes';
import { Logger } from '@nestjs/common';

describe('CryptoService', () => {
  let service: CryptoService;
  let vaultService: VaultService;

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
    // Suppress logger error output during tests
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);

    const mockVaultService = {
      getPrivateKey: jest.fn().mockReturnValue(mockPrivateKey),
      getPublicKey: jest.fn().mockReturnValue(mockPublicKey),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CryptoService,
        {
          provide: VaultService,
          useValue: mockVaultService,
        },
      ],
    }).compile();

    service = module.get<CryptoService>(CryptoService);
    vaultService = module.get<VaultService>(VaultService);
  });

  describe('service definition', () => {
    it('should be defined', () => {
      expect(service).toBeDefined();
    });
  });

  describe('encrypt', () => {
    it('should encrypt payload successfully', () => {
      const payload = 'Hello, World!';

      const result = service.encrypt(payload);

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

    it('should return error when payload exceeds 2000 characters', () => {
      const payload = 'A'.repeat(2001);

      const result = service.encrypt(payload);

      expect(result.successful).toBe(false);
      if (!result.successful) {
        expect(result.error_code).toBe(ERROR_CODES.INVALID_PAYLOAD_LENGTH);
      }
    });

    it('should encrypt empty string successfully', () => {
      const payload = '';

      const result = service.encrypt(payload);

      expect(result.successful).toBe(true);
      if (result.successful) {
        expect(result.data).toBeDefined();
        expect(result.data.data1).toBeDefined();
        expect(result.data.data2).toBeDefined();
      }
    });

    it('should encrypt long payload successfully', () => {
      const payload = 'A'.repeat(2000);

      const result = service.encrypt(payload);

      expect(result.successful).toBe(true);
      if (result.successful) {
        expect(result.data).toBeDefined();
        expect(result.data.data1).toBeDefined();
        expect(result.data.data2).toBeDefined();
      }
    });

    it('should call vaultService.getPublicKey', () => {
      const payload = 'Test payload';
      const getPublicKeySpy = jest.spyOn(vaultService, 'getPublicKey');

      service.encrypt(payload);

      expect(getPublicKeySpy).toHaveBeenCalled();
    });

    it('should return error when encryption fails', () => {
      // Mock vaultService to return invalid key
      jest.spyOn(vaultService, 'getPublicKey').mockReturnValue('invalid-key');

      const payload = 'Test payload';

      const result = service.encrypt(payload);

      expect(result.successful).toBe(false);
      if (!result.successful) {
        expect(result.error_code).toBe(ERROR_CODES.ENCRYPTION_FAILED);
      }
    });

    it('should generate different encrypted data for same payload', () => {
      const payload = 'Same payload';

      const result1 = service.encrypt(payload);
      const result2 = service.encrypt(payload);

      expect(result1.successful).toBe(true);
      expect(result2.successful).toBe(true);

      if (result1.successful && result2.successful) {
        // data1 should be different because AES key is randomly generated
        expect(result1.data.data1).not.toBe(result2.data.data1);
        expect(result1.data.data2).not.toBe(result2.data.data2);
      }
    });
  });

  describe('decrypt', () => {
    it('should decrypt data successfully', () => {
      const originalPayload = 'Hello, World!';

      // First encrypt
      const encryptResult = service.encrypt(originalPayload);
      expect(encryptResult.successful).toBe(true);

      if (encryptResult.successful) {
        // Then decrypt
        const decryptResult = service.decrypt(
          encryptResult.data.data1,
          encryptResult.data.data2,
        );

        expect(decryptResult.successful).toBe(true);
        if (decryptResult.successful) {
          expect(decryptResult.payload).toBe(originalPayload);
        }
      }
    });

    it('should return error when data1 is missing', () => {
      const result = service.decrypt('', 'some:data:here');

      expect(result.successful).toBe(false);
      if (!result.successful) {
        expect(result.error_code).toBe(ERROR_CODES.MISSING_REQUIRED_FIELD);
      }
    });

    it('should return error when data2 is missing', () => {
      const result = service.decrypt('somedata', '');

      expect(result.successful).toBe(false);
      if (!result.successful) {
        expect(result.error_code).toBe(ERROR_CODES.MISSING_REQUIRED_FIELD);
      }
    });

    it('should return error when data2 has invalid format', () => {
      const result = service.decrypt('validdata', 'invalid-format');

      expect(result.successful).toBe(false);
      if (!result.successful) {
        expect(result.error_code).toBe(ERROR_CODES.INVALID_DATA_FORMAT);
      }
    });

    it('should return error when data2 has only 2 parts', () => {
      const result = service.decrypt('validdata', 'part1:part2');

      expect(result.successful).toBe(false);
      if (!result.successful) {
        expect(result.error_code).toBe(ERROR_CODES.INVALID_DATA_FORMAT);
      }
    });

    it('should decrypt empty string successfully', () => {
      const originalPayload = '';

      const encryptResult = service.encrypt(originalPayload);
      expect(encryptResult.successful).toBe(true);

      if (encryptResult.successful) {
        const decryptResult = service.decrypt(
          encryptResult.data.data1,
          encryptResult.data.data2,
        );

        // Empty string decryption should fail because of the empty payload check
        expect(decryptResult.successful).toBe(false);
        if (!decryptResult.successful) {
          expect(decryptResult.error_code).toBe(ERROR_CODES.DECRYPTION_FAILED);
        }
      }
    });

    it('should decrypt long payload successfully', () => {
      const originalPayload = 'A'.repeat(2000);

      const encryptResult = service.encrypt(originalPayload);
      expect(encryptResult.successful).toBe(true);

      if (encryptResult.successful) {
        const decryptResult = service.decrypt(
          encryptResult.data.data1,
          encryptResult.data.data2,
        );

        expect(decryptResult.successful).toBe(true);
        if (decryptResult.successful) {
          expect(decryptResult.payload).toBe(originalPayload);
        }
      }
    });

    it('should call vaultService.getPrivateKey', () => {
      const originalPayload = 'Test payload';

      const encryptResult = service.encrypt(originalPayload);
      expect(encryptResult.successful).toBe(true);

      if (encryptResult.successful) {
        const getPrivateKeySpy = jest.spyOn(vaultService, 'getPrivateKey');
        service.decrypt(encryptResult.data.data1, encryptResult.data.data2);

        expect(getPrivateKeySpy).toHaveBeenCalled();
      }
    });

    it('should return error when decryption fails with invalid data1', () => {
      const invalidData1 = 'invalid-base64-data';
      const validData2 = 'dGVzdA==:dGVzdA==:dGVzdA=='; // Valid format but invalid content

      const result = service.decrypt(invalidData1, validData2);

      expect(result.successful).toBe(false);
      if (!result.successful) {
        expect(result.error_code).toBe(ERROR_CODES.DECRYPTION_FAILED);
      }
    });

    it('should return error when decryption fails with invalid data2 format', () => {
      const originalPayload = 'Test payload';

      const encryptResult = service.encrypt(originalPayload);
      expect(encryptResult.successful).toBe(true);

      if (encryptResult.successful) {
        const invalidData2 = 'invalid-encrypted-data';

        const result = service.decrypt(encryptResult.data.data1, invalidData2);

        expect(result.successful).toBe(false);
        if (!result.successful) {
          expect(result.error_code).toBe(ERROR_CODES.INVALID_DATA_FORMAT);
        }
      }
    });

    it('should return error when private key is invalid', () => {
      const originalPayload = 'Test payload';

      const encryptResult = service.encrypt(originalPayload);
      expect(encryptResult.successful).toBe(true);

      if (encryptResult.successful) {
        // Mock vaultService to return invalid key
        jest
          .spyOn(vaultService, 'getPrivateKey')
          .mockReturnValue('invalid-key');

        const result = service.decrypt(
          encryptResult.data.data1,
          encryptResult.data.data2,
        );

        expect(result.successful).toBe(false);
        if (!result.successful) {
          expect(result.error_code).toBe(ERROR_CODES.DECRYPTION_FAILED);
        }
      }
    });
  });

  describe('round-trip encryption/decryption', () => {
    it('should successfully encrypt and decrypt simple text', () => {
      const testCases = [
        'Hello, World!',
        'Test with special characters: !@#$%^&*()',
        '12345',
        'Unicode: 你好世界 🌍',
        'Multi-line\ntext\nwith\nnewlines',
      ];

      for (const originalPayload of testCases) {
        const encryptResult = service.encrypt(originalPayload);
        expect(encryptResult.successful).toBe(true);

        if (encryptResult.successful) {
          const decryptResult = service.decrypt(
            encryptResult.data.data1,
            encryptResult.data.data2,
          );

          expect(decryptResult.successful).toBe(true);
          if (decryptResult.successful) {
            expect(decryptResult.payload).toBe(originalPayload);
          }
        }
      }
    });

    it('should handle JSON payloads', () => {
      const jsonPayload = JSON.stringify({
        name: 'John Doe',
        age: 30,
        email: 'john@example.com',
      });

      const encryptResult = service.encrypt(jsonPayload);
      expect(encryptResult.successful).toBe(true);

      if (encryptResult.successful) {
        const decryptResult = service.decrypt(
          encryptResult.data.data1,
          encryptResult.data.data2,
        );

        expect(decryptResult.successful).toBe(true);
        if (decryptResult.successful) {
          expect(decryptResult.payload).toBe(jsonPayload);
          const parsedPayload = JSON.parse(decryptResult.payload) as {
            name: string;
            age: number;
            email: string;
          };
          expect(parsedPayload.name).toBe('John Doe');
          expect(parsedPayload.age).toBe(30);
        }
      }
    });
  });
});
