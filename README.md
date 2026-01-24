# Text Encryption Service

A NestJS-based REST API service that provides hybrid RSA+AES encryption/decryption functionality.

## Features
- Hybrid encryption using RSA (for key exchange) and AES (for data encryption)
- Swagger API documentation at `/api-docs`
- Environment-based configuration with VaultService
- Comprehensive input validation
- Full unit and E2E test coverage

## Prerequisites
- Node.js 18+ and npm
- OpenSSL (for generating RSA key pairs)

## Getting Started - Local Development

### Quick Start (Automated Setup)

Use the bootstrap script to automatically generate RSA keys and create your `.env` file:

```bash
./bootstrap.sh
```

This script will:
- Generate RSA key pair (private.key and public.key)
- Create .env file with the keys in the correct format
- Backup existing .env file if present

Then proceed to step 4 below to start the server.

### Manual Setup

#### 1. Install Dependencies
```bash
npm install
```

#### 2. Generate RSA Key Pair
Use OpenSSL to generate your RSA key pair:

```bash
# Generate 2048-bit RSA private key
openssl genrsa -out private.key 2048

# Extract the public key from the private key
openssl rsa -in private.key -pubout -out public.key
```

#### 3. Configure Environment Variables
Create a `.env` file in the project root:

```bash
cp .env.example .env
```

Edit `.env` and add your generated keys:

**Option 1: Single-line format with escaped newlines**
```env
RSA_PRIVATE_KEY="-----BEGIN KEY-----\\n...\\n-----END KEY-----"
RSA_PUBLIC_KEY="-----BEGIN KEY-----\\n...\\n-----END KEY-----"
```

**Option 2: Multi-line format (if your .env parser supports it)**
```env
RSA_PRIVATE_KEY="-----BEGIN KEY-----
...
...
-----END KEY-----"

RSA_PUBLIC_KEY="-----BEGIN KEY-----
...
...
-----END KEY-----"
```

**Helper command to convert keys to single-line:**
```bash
# For private key
awk 'NF {sub(/\r/, ""); printf "%s\\n",$0;}' private.key

# For public key
awk 'NF {sub(/\r/, ""); printf "%s\\n",$0;}' public.key
```

#### 4. Start the Development Server
```bash
npm run start:dev
```

The service will be available at:
- API: http://localhost:3000
- Swagger Documentation: http://localhost:3000/api-docs

#### 5. Run Tests
```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## API Endpoints

### POST /crypto/get-encrypt-data
Encrypts a payload using hybrid RSA+AES encryption.

**Request:**
```json
{
  "payload": "Your secret message here"
}
```

**Response:**
```json
{
  "successful": true,
  "error_code": "",
  "data": {
    "data1": "base64-encoded-encrypted-aes-key",
    "data2": "base64-encoded-encrypted-payload"
  }
}
```

### POST /crypto/get-decrypt-data
Decrypts data that was encrypted with the encrypt endpoint.

**Request:**
```json
{
  "data1": "base64-encoded-encrypted-aes-key",
  "data2": "base64-encoded-encrypted-payload"
}
```

**Response:**
```json
{
  "successful": true,
  "error_code": "",
  "data": {
    "payload": "Your secret message here"
  }
}
```

### Error Response Format
```json
{
  "successful": false,
  "error_code": "ENCRYPTION_FAILED",
  "data": null
}
```

## Environment Variables

| Variable | Description | Required | Example |
|----------|-------------|----------|---------|
| RSA_PRIVATE_KEY | RSA private key (PEM format) | Yes | "-----BEGIN KEY-----\\n..." |
| RSA_PUBLIC_KEY | RSA public key (PEM format) | Yes | "-----BEGIN KEY-----\\n..." |

## Project Structure

```
src/
├── crypto/           # Encryption/decryption module
│   ├── dto/         # Data Transfer Objects
│   ├── ro/          # Response Objects
│   └── constants/   # Error codes and constants
├── vault/           # Key management service
└── main.ts          # Application entry point
```

## Development Scripts

```bash
# Development
npm run start:dev     # Start with hot-reload

# Building
npm run build         # Build for production

# Testing
npm run test          # Run unit tests
npm run test:e2e      # Run E2E tests
npm run test:cov      # Generate coverage report

# Code Quality
npm run lint          # Lint and fix code
npm run format        # Format code with Prettier
```

## Security Notes

- Never commit RSA keys to version control (use .env and add to .gitignore)
- Keys are managed via VaultService (simulates vault, reads from environment)
- All inputs are validated thoroughly with class-validator
- This implementation uses the standard RSA encryption approach:
  * **Encrypt with PUBLIC key** (provides confidentiality)
  * **Decrypt with PRIVATE key** (only holder of private key can decrypt)

## Support

For questions and support, please refer to the [NestJS Documentation](https://docs.nestjs.com).

## License

This project is [MIT licensed](LICENSE).
