import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { VaultService } from './vault.service';

describe('VaultService', () => {
  let service: VaultService;

  const mockPrivateKey = `-----BEGIN KEY-----
MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC4LlR6wCT93z9G
aQSV15J7WrreLr14CpHi81THq46cENRsNEiTd79sFhIyVJBrDCIXv9pJIkiJsFGz
-----END KEY-----`;

  const mockPublicKey = `-----BEGIN KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAuC5UesAk/d8/RmkEldeS
e1q63i69eAqR4vNUx6uOnBDUbDRIk3e/bBYSMlSQawwiF7/aSSJIibBRs9VPt6He
-----END KEY-----`;

  const mockPrivateKeyWithEscapedNewlines =
    '-----BEGIN KEY-----\\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC4LlR6wCT93z9G\\naQSV15J7WrreLr14CpHi81THq46cENRsNEiTd79sFhIyVJBrDCIXv9pJIkiJsFGz\\n-----END KEY-----';

  const mockPublicKeyWithEscapedNewlines =
    '-----BEGIN KEY-----\\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAuC5UesAk/d8/RmkEldeS\\ne1q63i69eAqR4vNUx6uOnBDUbDRIk3e/bBYSMlSQawwiF7/aSSJIibBRs9VPt6He\\n-----END KEY-----';

  describe('onModuleInit', () => {
    it('should load keys from environment variables on module init', async () => {
      const mockConfigService = {
        get: jest.fn((key: string) => {
          if (key === 'RSA_PRIVATE_KEY') return mockPrivateKey;
          if (key === 'RSA_PUBLIC_KEY') return mockPublicKey;
          return null;
        }),
      };

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          VaultService,
          {
            provide: ConfigService,
            useValue: mockConfigService,
          },
        ],
      }).compile();

      service = module.get<VaultService>(VaultService);

      // Trigger onModuleInit
      service.onModuleInit();

      expect(mockConfigService.get).toHaveBeenCalledWith('RSA_PRIVATE_KEY');
      expect(mockConfigService.get).toHaveBeenCalledWith('RSA_PUBLIC_KEY');
      expect(service.getPrivateKey()).toBe(mockPrivateKey);
      expect(service.getPublicKey()).toBe(mockPublicKey);
    });

    it('should throw error if RSA_PRIVATE_KEY is missing', async () => {
      const mockConfigService = {
        get: jest.fn((key: string) => {
          if (key === 'RSA_PRIVATE_KEY') return null;
          if (key === 'RSA_PUBLIC_KEY') return mockPublicKey;
          return null;
        }),
      };

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          VaultService,
          {
            provide: ConfigService,
            useValue: mockConfigService,
          },
        ],
      }).compile();

      service = module.get<VaultService>(VaultService);

      // Should throw error when trying to initialize
      expect(() => service.onModuleInit()).toThrow(
        'RSA keys not found in environment variables. Please configure RSA_PRIVATE_KEY and RSA_PUBLIC_KEY in .env file',
      );
    });

    it('should throw error if RSA_PUBLIC_KEY is missing', async () => {
      const mockConfigService = {
        get: jest.fn((key: string) => {
          if (key === 'RSA_PRIVATE_KEY') return mockPrivateKey;
          if (key === 'RSA_PUBLIC_KEY') return null;
          return null;
        }),
      };

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          VaultService,
          {
            provide: ConfigService,
            useValue: mockConfigService,
          },
        ],
      }).compile();

      service = module.get<VaultService>(VaultService);

      // Should throw error when trying to initialize
      expect(() => service.onModuleInit()).toThrow(
        'RSA keys not found in environment variables. Please configure RSA_PRIVATE_KEY and RSA_PUBLIC_KEY in .env file',
      );
    });

    it('should handle escaped newlines in keys', async () => {
      const mockConfigService = {
        get: jest.fn((key: string) => {
          if (key === 'RSA_PRIVATE_KEY')
            return mockPrivateKeyWithEscapedNewlines;
          if (key === 'RSA_PUBLIC_KEY') return mockPublicKeyWithEscapedNewlines;
          return null;
        }),
      };

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          VaultService,
          {
            provide: ConfigService,
            useValue: mockConfigService,
          },
        ],
      }).compile();

      service = module.get<VaultService>(VaultService);

      // Trigger onModuleInit
      service.onModuleInit();

      // Keys should have escaped newlines replaced with actual newlines
      const privateKey = service.getPrivateKey();
      const publicKey = service.getPublicKey();

      expect(privateKey).toContain('\n');
      expect(privateKey).not.toContain('\\n');
      expect(publicKey).toContain('\n');
      expect(publicKey).not.toContain('\\n');
    });
  });
});
