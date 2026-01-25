/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';

describe('Crypto API (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    // Apply the same global pipes as in main.ts
    app.useGlobalPipes(new ValidationPipe());

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /crypto/get-encrypt-data', () => {
    it('should encrypt a valid payload successfully', async () => {
      const payload = 'Hello, World!';

      const response = await request(app.getHttpServer())
        .post('/crypto/get-encrypt-data')
        .send({ payload })
        .expect(201);

      expect(response.body).toHaveProperty('successful', true);
      expect(response.body).toHaveProperty('error_code', '');
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('data1');
      expect(response.body.data).toHaveProperty('data2');
      expect(typeof response.body.data.data1).toBe('string');
      expect(typeof response.body.data.data2).toBe('string');
      expect(response.body.data.data1.length).toBeGreaterThan(0);
      expect(response.body.data.data2.length).toBeGreaterThan(0);
    });

    it('should encrypt an empty string', async () => {
      const payload = '';

      const response = await request(app.getHttpServer())
        .post('/crypto/get-encrypt-data')
        .send({ payload })
        .expect(201);

      expect(response.body).toHaveProperty('successful', true);
      expect(response.body).toHaveProperty('error_code', '');
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('data1');
      expect(response.body.data).toHaveProperty('data2');
    });

    it('should encrypt a payload at maximum length (2000 characters)', async () => {
      const payload = 'a'.repeat(2000);

      const response = await request(app.getHttpServer())
        .post('/crypto/get-encrypt-data')
        .send({ payload })
        .expect(201);

      expect(response.body).toHaveProperty('successful', true);
      expect(response.body).toHaveProperty('error_code', '');
      expect(response.body.data).toHaveProperty('data1');
      expect(response.body.data).toHaveProperty('data2');
    });

    it('should reject payload exceeding maximum length (2001 characters)', async () => {
      const payload = 'a'.repeat(2001);

      const response = await request(app.getHttpServer())
        .post('/crypto/get-encrypt-data')
        .send({ payload })
        .expect(400);

      expect(response.body).toHaveProperty('statusCode', 400);
      expect(response.body).toHaveProperty('message');
      expect(
        Array.isArray(response.body.message)
          ? response.body.message.join(' ')
          : response.body.message,
      ).toContain('payload');
    });

    it('should reject request with missing payload field', async () => {
      const response = await request(app.getHttpServer())
        .post('/crypto/get-encrypt-data')
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('statusCode', 400);
      expect(response.body).toHaveProperty('message');
      expect(
        Array.isArray(response.body.message)
          ? response.body.message.join(' ')
          : response.body.message,
      ).toContain('payload');
    });

    it('should reject request with non-string payload', async () => {
      const response = await request(app.getHttpServer())
        .post('/crypto/get-encrypt-data')
        .send({ payload: 123 })
        .expect(400);

      expect(response.body).toHaveProperty('statusCode', 400);
      expect(response.body).toHaveProperty('message');
      expect(
        Array.isArray(response.body.message)
          ? response.body.message.join(' ')
          : response.body.message,
      ).toContain('payload');
    });

    it('should encrypt JSON stringified payload', async () => {
      const payload = JSON.stringify({ message: 'Hello', user: 'Alice' });

      const response = await request(app.getHttpServer())
        .post('/crypto/get-encrypt-data')
        .send({ payload })
        .expect(201);

      expect(response.body).toHaveProperty('successful', true);
      expect(response.body.data).toHaveProperty('data1');
      expect(response.body.data).toHaveProperty('data2');
    });

    it('should generate different encrypted data for the same payload', async () => {
      const payload = 'Test message';

      const response1 = await request(app.getHttpServer())
        .post('/crypto/get-encrypt-data')
        .send({ payload })
        .expect(201);

      const response2 = await request(app.getHttpServer())
        .post('/crypto/get-encrypt-data')
        .send({ payload })
        .expect(201);

      // Should be different due to random AES key and IV generation
      expect(response1.body.data.data1).not.toBe(response2.body.data.data1);
      expect(response1.body.data.data2).not.toBe(response2.body.data.data2);
    });
  });

  describe('POST /crypto/get-decrypt-data', () => {
    let encryptedData: { data1: string; data2: string };

    beforeEach(async () => {
      // Encrypt a test payload to get valid encrypted data
      const payload = 'Test decryption message';
      const response = await request(app.getHttpServer())
        .post('/crypto/get-encrypt-data')
        .send({ payload })
        .expect(201);

      encryptedData = response.body.data;
    });

    it('should decrypt valid encrypted data successfully', async () => {
      const response = await request(app.getHttpServer())
        .post('/crypto/get-decrypt-data')
        .send(encryptedData)
        .expect(201);

      expect(response.body).toHaveProperty('successful', true);
      expect(response.body).toHaveProperty('error_code', '');
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('payload');
      expect(response.body.data.payload).toBe('Test decryption message');
    });

    it('should reject request with invalid data1 (encrypted AES key)', async () => {
      const response = await request(app.getHttpServer())
        .post('/crypto/get-decrypt-data')
        .send({ data1: 'invalid-base64', data2: encryptedData.data2 })
        .expect(201);

      expect(response.body).toHaveProperty('successful', false);
      expect(response.body).toHaveProperty('error_code', 'DECRYPTION_FAILED');
      expect(response.body).toHaveProperty('data', null);
    });

    it('should reject request with invalid data2 format (missing parts)', async () => {
      const response = await request(app.getHttpServer())
        .post('/crypto/get-decrypt-data')
        .send({ data1: encryptedData.data1, data2: 'invalid-format' })
        .expect(201);

      expect(response.body).toHaveProperty('successful', false);
      expect(response.body).toHaveProperty('error_code', 'INVALID_DATA_FORMAT');
      expect(response.body).toHaveProperty('data', null);
    });

    it('should reject request with missing data1 field', async () => {
      const response = await request(app.getHttpServer())
        .post('/crypto/get-decrypt-data')
        .send({ data2: encryptedData.data2 })
        .expect(400);

      expect(response.body).toHaveProperty('statusCode', 400);
      expect(response.body).toHaveProperty('message');
      expect(
        Array.isArray(response.body.message)
          ? response.body.message.join(' ')
          : response.body.message,
      ).toContain('data1');
    });

    it('should reject request with missing data2 field', async () => {
      const response = await request(app.getHttpServer())
        .post('/crypto/get-decrypt-data')
        .send({ data1: encryptedData.data1 })
        .expect(400);

      expect(response.body).toHaveProperty('statusCode', 400);
      expect(response.body).toHaveProperty('message');
      expect(
        Array.isArray(response.body.message)
          ? response.body.message.join(' ')
          : response.body.message,
      ).toContain('data2');
    });

    it('should reject request with non-string data1', async () => {
      const response = await request(app.getHttpServer())
        .post('/crypto/get-decrypt-data')
        .send({ data1: 123, data2: encryptedData.data2 })
        .expect(400);

      expect(response.body).toHaveProperty('statusCode', 400);
      expect(response.body).toHaveProperty('message');
      expect(
        Array.isArray(response.body.message)
          ? response.body.message.join(' ')
          : response.body.message,
      ).toContain('data1');
    });

    it('should reject request with non-string data2', async () => {
      const response = await request(app.getHttpServer())
        .post('/crypto/get-decrypt-data')
        .send({ data1: encryptedData.data1, data2: 123 })
        .expect(400);

      expect(response.body).toHaveProperty('statusCode', 400);
      expect(response.body).toHaveProperty('message');
      expect(
        Array.isArray(response.body.message)
          ? response.body.message.join(' ')
          : response.body.message,
      ).toContain('data2');
    });
  });

  describe('Full Encryption/Decryption Flow (e2e)', () => {
    it('should perform round-trip encryption and decryption successfully', async () => {
      const originalPayload = 'This is a secret message!';

      // Step 1: Encrypt
      const encryptResponse = await request(app.getHttpServer())
        .post('/crypto/get-encrypt-data')
        .send({ payload: originalPayload })
        .expect(201);

      expect(encryptResponse.body.successful).toBe(true);
      const { data1, data2 } = encryptResponse.body.data;

      // Step 2: Decrypt
      const decryptResponse = await request(app.getHttpServer())
        .post('/crypto/get-decrypt-data')
        .send({ data1, data2 })
        .expect(201);

      expect(decryptResponse.body.successful).toBe(true);
      expect(decryptResponse.body.data.payload).toBe(originalPayload);
    });

    it('should handle round-trip for empty string', async () => {
      const originalPayload = '';

      const encryptResponse = await request(app.getHttpServer())
        .post('/crypto/get-encrypt-data')
        .send({ payload: originalPayload })
        .expect(201);

      const { data1, data2 } = encryptResponse.body.data;

      const decryptResponse = await request(app.getHttpServer())
        .post('/crypto/get-decrypt-data')
        .send({ data1, data2 })
        .expect(201);

      expect(decryptResponse.body.data.payload).toBe(originalPayload);
    });

    it('should handle round-trip for long payload (2000 characters)', async () => {
      const originalPayload = 'x'.repeat(2000);

      const encryptResponse = await request(app.getHttpServer())
        .post('/crypto/get-encrypt-data')
        .send({ payload: originalPayload })
        .expect(201);

      const { data1, data2 } = encryptResponse.body.data;

      const decryptResponse = await request(app.getHttpServer())
        .post('/crypto/get-decrypt-data')
        .send({ data1, data2 })
        .expect(201);

      expect(decryptResponse.body.data.payload).toBe(originalPayload);
    });

    it('should handle round-trip for JSON stringified data', async () => {
      const originalData = {
        user: 'Alice',
        message: 'Hello Bob',
        timestamp: 1234567890,
      };
      const originalPayload = JSON.stringify(originalData);

      const encryptResponse = await request(app.getHttpServer())
        .post('/crypto/get-encrypt-data')
        .send({ payload: originalPayload })
        .expect(201);

      const { data1, data2 } = encryptResponse.body.data;

      const decryptResponse = await request(app.getHttpServer())
        .post('/crypto/get-decrypt-data')
        .send({ data1, data2 })
        .expect(201);

      expect(decryptResponse.body.data.payload).toBe(originalPayload);
      expect(JSON.parse(decryptResponse.body.data.payload)).toEqual(
        originalData,
      );
    });

    it('should handle round-trip for special characters', async () => {
      const originalPayload = 'Special chars: !@#$%^&*()_+-=[]{}|;\':",.<>?/`~';

      const encryptResponse = await request(app.getHttpServer())
        .post('/crypto/get-encrypt-data')
        .send({ payload: originalPayload })
        .expect(201);

      const { data1, data2 } = encryptResponse.body.data;

      const decryptResponse = await request(app.getHttpServer())
        .post('/crypto/get-decrypt-data')
        .send({ data1, data2 })
        .expect(201);

      expect(decryptResponse.body.data.payload).toBe(originalPayload);
    });

    it('should handle round-trip for Unicode characters', async () => {
      const originalPayload = 'Unicode: 你好世界 🌍 émoji café';

      const encryptResponse = await request(app.getHttpServer())
        .post('/crypto/get-encrypt-data')
        .send({ payload: originalPayload })
        .expect(201);

      const { data1, data2 } = encryptResponse.body.data;

      const decryptResponse = await request(app.getHttpServer())
        .post('/crypto/get-decrypt-data')
        .send({ data1, data2 })
        .expect(201);

      expect(decryptResponse.body.data.payload).toBe(originalPayload);
    });
  });

  describe('Error Handling', () => {
    it('should return 404 for non-existent endpoints', async () => {
      await request(app.getHttpServer())
        .post('/crypto/non-existent')
        .send({ payload: 'test' })
        .expect(404);
    });

    it('should handle empty request body gracefully', async () => {
      const response = await request(app.getHttpServer())
        .post('/crypto/get-encrypt-data')
        .send()
        .expect(400);

      expect(response.body).toHaveProperty('statusCode', 400);
      expect(response.body).toHaveProperty('message');
    });

    it('should handle malformed JSON request', async () => {
      const response = await request(app.getHttpServer())
        .post('/crypto/get-encrypt-data')
        .set('Content-Type', 'application/json')
        .send('{ invalid json')
        .expect(400);

      expect(response.body).toHaveProperty('statusCode', 400);
    });
  });
});
