#!/bin/bash

# bootstrap.sh - Automates RSA key generation and .env file creation
# This script performs steps 2 and 3 from the "Getting Started - Local Development" section

set -e  # Exit on error

echo "🔐 Text Encryption Service - Bootstrap Script"
echo "=============================================="
echo ""

# Step 1: Check if OpenSSL is installed
if ! command -v openssl &> /dev/null; then
    echo "❌ Error: OpenSSL is not installed."
    echo "Please install OpenSSL first:"
    echo "  - macOS: brew install openssl"
    echo "  - Ubuntu/Debian: sudo apt-get install openssl"
    echo "  - CentOS/RHEL: sudo yum install openssl"
    exit 1
fi

echo "✓ OpenSSL found: $(openssl version)"
echo ""

# Step 2: Generate RSA Key Pair
echo "📝 Step 2: Generating RSA Key Pair..."
echo "-----------------------------------"

# Generate 2048-bit RSA private key
echo "Generating private key (2048-bit)..."
openssl genrsa -out private.key 2048 2>/dev/null

if [ $? -eq 0 ]; then
    echo "✓ Private key generated: private.key"
else
    echo "❌ Failed to generate private key"
    exit 1
fi

# Extract public key from private key
echo "Extracting public key..."
openssl rsa -in private.key -pubout -out public.key 2>/dev/null

if [ $? -eq 0 ]; then
    echo "✓ Public key extracted: public.key"
else
    echo "❌ Failed to extract public key"
    exit 1
fi

echo ""

# Step 3: Configure Environment Variables
echo "📝 Step 3: Configuring Environment Variables..."
echo "----------------------------------------------"

# Check if .env already has RSA keys defined
if [ -f .env ]; then
    if grep -q "RSA_PRIVATE_KEY" .env || grep -q "RSA_PUBLIC_KEY" .env; then
        echo "⚠️  .env file already contains RSA keys!"
        echo ""
        echo "RSA_PRIVATE_KEY or RSA_PUBLIC_KEY is already defined in .env"
        echo ""
        echo "If you want to regenerate keys, please:"
        echo "  1. Backup your current .env file manually"
        echo "  2. Remove the RSA_PRIVATE_KEY and RSA_PUBLIC_KEY lines from .env"
        echo "  3. Run this script again"
        echo ""
        echo "Or delete the .env file completely to start fresh."
        echo ""
        exit 1
    fi

    BACKUP_FILE=".env.backup.$(date +%Y%m%d_%H%M%S)"
    echo "⚠️  .env file already exists (but no RSA keys found)"
    echo "Creating backup: $BACKUP_FILE"
    cp .env "$BACKUP_FILE"
    echo "✓ Backup created successfully"
    echo ""
fi

# Convert keys to single-line format with escaped newlines
echo "Converting keys to single-line format..."
PRIVATE_KEY_SINGLE_LINE=$(awk 'NF {sub(/\r/, ""); printf "%s\\n",$0;}' private.key)
PUBLIC_KEY_SINGLE_LINE=$(awk 'NF {sub(/\r/, ""); printf "%s\\n",$0;}' public.key)

# Create .env file with RSA keys
echo "Creating .env file..."
cat >> .env << EOF
# RSA Keys for Encryption/Decryption
# Generated on: $(date)
# DO NOT commit this file to version control

RSA_PRIVATE_KEY="$PRIVATE_KEY_SINGLE_LINE"
RSA_PUBLIC_KEY="$PUBLIC_KEY_SINGLE_LINE"
EOF

if [ $? -eq 0 ]; then
    echo "✓ .env file created successfully"
else
    echo "❌ Failed to create .env file"
    exit 1
fi

echo ""
echo "=============================================="
echo "✅ Bootstrap Complete!"
echo "=============================================="
echo ""
echo "Generated files:"
echo "  - private.key (RSA private key)"
echo "  - public.key (RSA public key)"
echo "  - .env (environment configuration)"
echo ""
echo "⚠️  IMPORTANT SECURITY NOTES:"
echo "  - These files contain sensitive cryptographic keys"
echo "  - Never commit private.key, public.key, or .env to version control"
echo "  - The .gitignore is already configured to exclude these files"
echo ""
echo "Next steps:"
echo "  1. Run: npm install (if not already done)"
echo "  2. Run: npm run start:dev"
echo "  3. Visit: http://localhost:3000/api-docs"
echo ""
