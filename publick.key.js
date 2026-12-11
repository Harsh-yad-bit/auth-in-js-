import fs from 'node:fs';
import crypto from 'node:crypto';
import * as jose from 'jose';

const privatePem = fs.readFileSync(
  new URL('./private.pem', import.meta.url),
  'utf8'
);

// Import private key
const privateKey = crypto.createPrivateKey(privatePem);

// Derive public key
const publicKey = crypto.createPublicKey(privateKey);

// Export private JWK
const privateJwk = await jose.exportJWK(privateKey);

// Export public JWK
const publicJwk = await jose.exportJWK(publicKey);

// Add metadata
privateJwk.use = 'sig';
privateJwk.alg = 'RS256';
privateJwk.kid = 'my-key-id-1';

publicJwk.use = 'sig';
publicJwk.alg = 'RS256';
publicJwk.kid = 'my-key-id-1';

export {
  publicJwk,
  privateJwk
}