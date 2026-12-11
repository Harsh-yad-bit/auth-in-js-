# OAuth 2.0 & OIDC Auth Service

A Node.js authentication, OAuth client management, and OpenID Connect (OIDC) provider service built with Express 5, MongoDB (Mongoose), Joi validation, `bcrypt`, `jsonwebtoken`, `jose` (RS256 JWK/JWKS), and Nodemailer (Mailtrap SMTP).

---

## Tech Stack

- **Runtime / Framework:** Node.js (ES Modules), Express `^5.3.0`
- **Database:** MongoDB with Mongoose `^9.13.3`
- **OAuth / OIDC & Cryptography:** `jose` `^6.3.1` (RSA JWK export), `jsonwebtoken` `^9.0.3` (`RS256` access tokens & `HS256` refresh/short-code JWTs), Node `crypto` (key derivation, SHA-256, CSPRNG)
- **Auth & Validation:** `bcrypt` `^6.0.0`, `cookie-parser` `^1.4.7`, `joi` `^18.3.2`
- **Email:** Nodemailer `^10.6.6` (Mailtrap Sandbox SMTP)
- **Environment & Dev:** `dotenv` `^18.0.10`, `nodemon` `^3.1.14`

---

## Project Structure

```text
oauth copy/
├── env.example                               # Environment variable template
├── package.json
├── private.pem                               # RSA private key used to derive RS256 JWKs
├── publick.key.js                            # Loads private.pem and exports privateJwk & publicJwk
├── server.js                                 # HTTP server & MongoDB bootstrap
└── src/
    ├── app.js                                # Express app mounting /auth and /Oauth routers
    ├── common/
    │   ├── Dto/
    │   │   └── Base.dto.js                   # Base Joi validator (abortEarly: false, stripUnknown: true)
    │   ├── db/
    │   │   └── db.config.js                  # Mongoose connection helper
    │   ├── middleware/
    │   │   └── validate.js                   # Request body validation middleware
    │   └── utils/
    │       ├── Api.Error.js                  # Custom ApiError helper (400, 401, 403, 404)
    │       ├── Api.Response.js               # Standardized JSON response helpers (200, 201, 202, 204)
    │       ├── jwt.utils.js                  # RS256 access JWT, refresh JWT, OTP & hash helpers
    │       └── mail.js                       # Mailtrap transporter (OTP & OAuth credentials emails)
    └── modules/
        ├── auth/
        │   ├── auth.controller.js            # User auth handlers
        │   ├── auth.middleware.js            # clientVerify & authentication middlewares
        │   ├── auth.model.js                 # USER Mongoose schema & bcrypt hooks
        │   ├── auth.routes.js                # /auth endpoints
        │   ├── auth.service.js               # Register, login, verifyEmail, resendOtp, getMe logic
        │   └── dto/
        │       ├── Logindto.js               # Login Joi schema
        │       ├── Register.dto.js           # User registration Joi schema
        │       └── verfiyEmail.dto.js        # Email OTP verification Joi schema
        └── oauth/
            ├── controller.js                 # OIDC discovery, public key, dev console & token handlers
            ├── model.js                      # CLIENT Mongoose schema & bcrypt hooks
            ├── routes.js                     # /Oauth endpoints
            ├── services.js                   # Client signup/login, publickey & token exchange logic
            └── dto/
                ├── clientDetailDto.js        # Developer console signup Joi schema
                └── loginClientdto.js         # Developer console login Joi schema
```

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `env.example` to `.env` and fill in your values:

```bash
cp env.example .env
```

| Variable | Description | Default |
| --- | --- | --- |
| `PORT` | HTTP server port | `8080` |
| `PROTOCOL` | Protocol used in OIDC discovery URLs (`http` or `https`) | `http` |
| `HOST` | Hostname used in OIDC discovery URLs | `localhost` |
| `DATABASE_URI` | MongoDB connection string | — |
| `SMTP_USER` | Mailtrap SMTP username | — |
| `SMTP_PASS` | Mailtrap SMTP password | — |
| `ACCESS_TOKEN_SCERET` | Legacy env template variable (access tokens currently sign with `private.pem` `RS256`) | — |
| `ACCESS_TOKEN_EXPIRE_IN` | Access token expiration (e.g., `15m`) | `15m` |
| `REFRESH_TOKEN_SCERET` | Secret used to sign/verify refresh JWTs | — |
| `REFRESH_TOKEN_EXPIRE_IN` | Refresh token expiration (e.g., `7d`) | `7d` |

> **Note:** `private.pem` must exist in the project root (and is ignored by `.gitignore`), as `publick.key.js` reads it synchronously at startup to derive `privateJwk` and `publicJwk` (`RS256`, `kid: "my-key-id-1"`).

### 3. Generate RSA Private Key (`private.pem`)

Because `private.pem` is excluded from Git, generate a 2048-bit RSA private key (PKCS#8 PEM format) in the project root before starting the server:

**Option A — Using OpenSSL:**

```bash
openssl genpkey -algorithm RSA -out private.pem -pkeyopt rsa_keygen_bits:2048
```

**Option B — Using Node.js:**

```bash
node -e "import('node:crypto').then(({generateKeyPairSync})=>import('node:fs').then(fs=>{const {privateKey}=generateKeyPairSync('rsa',{modulusLength:2048,privateKeyEncoding:{type:'pkcs8',format:'pem'}});fs.writeFileSync('private.pem',privateKey)}))"
```

Both produce a `-----BEGIN PRIVATE KEY-----` file compatible with `crypto.createPrivateKey(...)` in `publick.key.js`.

### 4. Run the Server

```bash
npm start
```

Starts `nodemon server.js`, connects to MongoDB via `DATABASE_URI`, and listens on `PORT` (`8080` by default).

---

## How OIDC & the OAuth Flow Work

OpenID Connect (OIDC) is an identity layer built on top of OAuth 2.0. It lets third-party client applications verify an end-user's identity and obtain user profile claims via standardized discovery metadata, asymmetric cryptographic signatures (`RS256`), and public key distribution.

### Key Roles in This Service

1. **Identity Provider / Authorization Server (`this app`)**:
   - Exposes OIDC discovery metadata (`GET /Oauth/.well-known/openid-configuration`) and its RSA public JWK (`GET /Oauth/publickey`).
   - Authenticates end users (`/auth/*`) and registers third-party OAuth clients (`/Oauth/devloperConsole/*`).
2. **Client Application (Relying Party)**:
   - Registers via the Developer Console to obtain a `clientId` and `clientSceret`.
   - Directs users to authenticate with its `clientId`, receives a short-lived signed code (`shortcode` / `token`), and exchanges it at `/Oauth/token` using `clientSceret` to retrieve decoded user claims.
3. **End User**:
   - Registers an account (`/auth/register`), verifies email via OTP, and signs in (`/auth/login?clientId=...`).

### End-to-End Flow

```mermaid
sequenceDiagram
    autonumber
    participant Dev as Client Developer / App
    participant User as End User
    participant OAuth as OAuth Router (/Oauth)
    participant Auth as Auth Router (/auth)
    participant Mail as Mailtrap SMTP

    Note over Dev,OAuth: 1. Client Onboarding & OIDC Discovery
    Dev->>OAuth: GET /Oauth/.well-known/openid-configuration
    OAuth-->>Dev: Discovery JSON (issuer, endpoints, RS256, etc.)
    Dev->>OAuth: GET /Oauth/publickey
    OAuth-->>Dev: Public JWK (RS256, kid: my-key-id-1)
    Dev->>OAuth: POST /Oauth/devloperConsole/signup
    OAuth->>Mail: Email clientId & clientSceret
    OAuth-->>Dev: 200 OK ("mail sent with clientid and client screet")

    Note over User,Auth: 2. User Registration & Login
    User->>Auth: POST /auth/register
    Auth-->>User: 201 Created (isVerified: false)
    User->>Auth: POST /auth/login?clientId=<clientId>
    Auth->>Auth: clientVerify checks clientId in MongoDB
    alt User is not verified
        Auth->>Mail: Send 6-digit OTP (10m expiry)
        Auth-->>User: 200 OK (needsVerification: true)
        User->>Auth: POST /auth/verfiyemail (email, otp)
        Auth-->>User: 202 Accepted ("user is verified")
    else User is verified
        Auth->>Auth: Sign RS256 accessToken (private.pem) & refreshToken
        Auth->>Auth: Sign 4m shortcode JWT wrapping { accessToken } with clientSceret
        Auth-->>User: 200 OK { token: "<shortcode>", needsVerification: false }
    end

    Note over Dev,OAuth: 3. Token Exchange & UserInfo
    Dev->>OAuth: POST /Oauth/token { shortcode, clientSceret }
    OAuth->>OAuth: Verify shortcode with clientSceret -> extract accessToken
    OAuth->>OAuth: Verify accessToken with RS256 publicKey
    OAuth-->>Dev: 200 OK { data: decoded user payload }
    User->>Auth: GET /auth/getme (Cookie: accesToken=<accessToken>)
    Auth-->>User: 200 OK { data: user profile }
```

### Step-by-Step Breakdown

1. **OIDC Discovery:** A client fetches `GET /Oauth/.well-known/openid-configuration` to discover the `issuer`, `authorization_endpoint`, `token_endpoint`, `userinfo_endpoint`, `jwks_uri`, and supported algorithms (`RS256`).
2. **Public Key Retrieval:** Clients fetch `GET /Oauth/publickey` to obtain the RSA public key in JWK format (`alg: "RS256"`, `use: "sig"`, `kid: "my-key-id-1"`).
3. **Client Registration:** Developers create an application at `POST /Oauth/devloperConsole/signup` (or retrieve credentials at `POST /Oauth/devloperConsole/login`). The service generates a `clientId` (32-byte random hex) and `clientSceret` (6-digit string) and sends them via Mailtrap.
4. **User Registration & Verification:** Users register at `POST /auth/register`. Unverified users receive a 6-digit OTP (SHA-256 hashed in MongoDB with a 10-minute expiry) upon login or `POST /auth/resendotp`, and submit it to `POST /auth/verfiyemail`.
5. **Authorization (`POST /auth/login?clientId=<clientId>`):** The `clientVerify` middleware verifies the `clientId` query parameter exists in the `clients` collection. For verified users, the service signs:
   - An **RS256 Access Token** (`{ id, firstName, lastName, email }`) using the RSA private key (`private.pem`).
   - A **Refresh Token** (`HS256`) using `REFRESH_TOKEN_SCERET`, stored on the user document.
   - A **Short Code (`token`)** valid for `4m`, signed with `client.clientSceret` and containing `{ accessToken }`.
6. **Token Exchange (`POST /Oauth/token`):** The client submits `{ shortcode, clientSceret }`. The server verifies `shortcode` with `clientSceret`, extracts `accessToken`, verifies `accessToken` against the RS256 public key, and returns the decoded user claims.
7. **UserInfo (`GET /auth/getme`):** Returns the authenticated user's profile when a valid RS256 `accesToken` cookie is present.

---

## API Reference

All routes are mounted in `src/app.js` under `/Oauth` and `/auth`.

### OAuth & OIDC Endpoints (`/Oauth`)

#### 1. `GET /Oauth/.well-known/openid-configuration`

Returns the OpenID Connect Discovery document built dynamically from `PROTOCOL`, `HOST`, and `PORT`.

- **Auth Required:** None
- **Response (`200 OK`):**

```json
{
  "issuer": "http://localhost:8080/auth",
  "authorization_endpoint": "http://localhost:8080/auth/login",
  "token_endpoint": "http://localhost:8080/Oauth/token",
  "userinfo_endpoint": "http://localhost:8080/auth/getme",
  "jwks_uri": "http://localhost:8080/Oauth/publickey",
  "response_types_supported": ["code"],
  "subject_types_supported": ["public"],
  "id_token_signing_alg_values_supported": ["RS256"],
  "grant_types_supported": ["authorization_code"],
  "token_endpoint_auth_methods_supported": [
    "client_secret_post",
    "client_secret_basic"
  ]
}
```

---

#### 2. `GET /Oauth/publickey`

Returns the RSA public key in JSON Web Key (JWK) format used to verify `RS256` access tokens.

- **Auth Required:** None
- **Response (`200 OK`):**

```json
{
  "kty": "RSA",
  "n": "<base64url-modulus>",
  "e": "AQAB",
  "use": "sig",
  "alg": "RS256",
  "kid": "my-key-id-1"
}
```

---

#### 3. `POST /Oauth/devloperConsole/signup`

Registers a new OAuth client application, generates `clientId` and `clientSceret`, and emails the credentials to the developer's email address via Mailtrap.

- **Validation:** `ClientDto` (`Name`, `email`, `password`, optional `RedirctUrl`)
- **Request Body:**

```json
{
  "Name": "My App",
  "email": "dev@example.com",
  "password": "password123",
  "RedirctUrl": "http://localhost:3000/callback"
}
```

- `Name` (`string`, required, 2–45 chars)
- `email` (`string`, required, valid email, max 322 chars, unique)
- `password` (`string`, required, 6–66 chars)
- `RedirctUrl` (`string`, optional in `ClientDto`)

- **Response (`200 OK`):**

```json
{
  "success": true,
  "message": " mail sent with clientid and client screet",
  "data": null
}
```

---

#### 4. `POST /Oauth/devloperConsole/login`

Authenticates an existing OAuth client developer and re-sends their `clientId` and `clientSceret` via Mailtrap email.

- **Validation:** `ClientLoginDto`
- **Request Body:**

```json
{
  "email": "dev@example.com",
  "password": "password123"
}
```

- **Response (`200 OK`):**

```json
{
  "success": true,
  "message": " mail sent with clientid and client screet",
  "data": null
}
```

---

#### 5. `POST /Oauth/token`

Exchanges the short-lived `shortcode` (returned by `POST /auth/login?clientId=...`) and `clientSceret` for the verified user payload inside the RS256 access token.

- **Auth Required:** Valid `shortcode` signed with `clientSceret`
- **Request Body:**

```json
{
  "shortcode": "<jwt-returned-from-/auth/login>",
  "clientSceret": "<6-digit-client-secret>"
}
```

- **Response (`200 OK`):**

```json
{
  "success": true,
  "message": "you are now succesfully  login",
  "data": {
    "id": "67...",
    "firstName": "Harsh",
    "lastName": "Yadav",
    "email": "user@example.com",
    "iat": 1733900000,
    "exp": 1733900900
  }
}
```

---

### Auth & User Endpoints (`/auth`)

#### 6. `POST /auth/register`

Registers a new end-user account with `isVerified: false`. Password is hashed with `bcrypt` (10 salt rounds) in a Mongoose `pre("save")` hook.

- **Validation:** `RegisterDto`
- **Request Body:**

```json
{
  "firstName": "Harsh",
  "lastName": "Yadav",
  "email": "user@example.com",
  "password": "password123"
}
```

- `firstName` (`string`, required, 2–45 chars)
- `lastName` (`string`, optional, 2–45 chars)
- `email` (`string`, required, valid email, max 322 chars, unique)
- `password` (`string`, required, 6–66 chars)

- **Response (`201 Created`):**

```json
{
  "succes": true,
  "message": "user is created",
  "data": {
    "_id": "...",
    "firstName": "Harsh",
    "lastName": "Yadav",
    "email": "user@example.com",
    "isVerified": false,
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

---

#### 7. `POST /auth/login?clientId=<clientId>`

Authenticates an end user in the context of a registered OAuth client. Protected by the `clientVerify` middleware, which requires `clientId` as a query parameter.

- **Query Parameters:**
  - `clientId` (`string`, required) — must match a registered `CLIENT` in MongoDB.
- **Request Body:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

- **Response (`200 OK`) — Unverified User:**
  Sends a 6-digit OTP to the user's email (expires in 10 minutes).

```json
{
  "message": "Otp is sent at your email ",
  "msg": "user have client id ",
  "needsVerification": true
}
```

- **Response (`200 OK`) — Verified User:**
  Returns a 4-minute JWT `token` (the `shortcode` used in `POST /Oauth/token`) wrapping the user's RS256 `accessToken` and signed with `client.clientSceret`.

```json
{
  "message": "user is verified and token is sended ",
  "token": "<shortcode-jwt>",
  "msg": "user have client id ",
  "needsVerification": false
}
```

---

#### 8. `POST /auth/verfiyemail`

Verifies a user's 6-digit OTP against the SHA-256 hash stored in `verficationToken` and checks the 10-minute expiration.

- **Validation:** `verifyEmailDto`
- **Request Body:**

```json
{
  "email": "user@example.com",
  "otp": "123456"
}
```

- **Response (`202 Accepted`):**

```json
{
  "success": true,
  "message": "user is verified",
  "data": null
}
```

---

#### 9. `POST /auth/resendotp`

Generates and emails a new 6-digit verification OTP (10-minute expiry) if the user is not yet verified.

- **Request Body:**

```json
{
  "email": "user@example.com"
}
```

- **Response (`200 OK`):**

```json
{
  "success": true,
  "message": "otp resend at your email",
  "data": null
}
```

*(If already verified, returns `"message": "user is already verified"`.)*

---

#### 10. `GET /auth/getme`

OIDC `userinfo_endpoint`. Returns the currently authenticated user's profile.

- **Auth Required:** `accesToken` cookie (verified via `authentication` middleware using `VerifyAccessToken`)
- **Response (`200 OK`):**

```json
{
  "success": true,
  "message": "user found ",
  "data": {
    "_id": "...",
    "firstName": "Harsh",
    "lastName": "Yadav",
    "email": "user@example.com",
    "isVerified": true,
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

---

## Implementation Notes & Current Caveats

The following behaviors reflect the exact current implementation in the codebase:

- **Exact Identifier Spellings:**
  - Mount prefix: `/Oauth` (capital `O`)
  - Routes: `/Oauth/devloperConsole/signup`, `/Oauth/devloperConsole/login`, `/auth/verfiyemail`
  - Fields & cookies: `clientSceret`, `accesToken`, `verficationToken`, `rseetPasswordToken`
  - Response keys: `ApiResponse.create` and `ApiResponse.nocontent` return `"succes": true`, whereas `ok` and `accept` return `"success": true`
- **Redirect URL Field Mismatch:** `src/modules/oauth/dto/clientDetailDto.js` validates `RedirctUrl`, while `src/modules/oauth/services.js` and `src/modules/oauth/model.js` read/store `RedirectUrl`.
- **JWKS Format (`GET /Oauth/publickey`):** Currently returns a single JWK object (`publicJwk`) rather than a standard JWKS `{ "keys": [ ... ] }` wrapper.
- **Email Verification Persistence:** In `src/modules/auth/auth.service.js`, `verfiyEmail` validates the OTP and returns `"user is verified"` without setting `userExist.isVerified = true` or calling `userExist.save()`.
- **OTP Type in `verifyEmailDto`:** `src/modules/auth/dto/verfiyEmail.dto.js` defines `otp: Joi.number()`, while `CreateHash` in `src/common/utils/jwt.utils.js` passes `otp` to `crypto.createHash("sha256").update(...)`, which requires a `string` or `Buffer`.
- **Login vs. `getme` Cookie Delivery:** `POST /auth/login` currently returns the signed `token` in the JSON response body without setting an `accesToken` cookie, while `GET /auth/getme` reads `req.cookies?.accesToken`.
- **Validation Middleware Target:** `src/common/middleware/validate.js` writes the sanitized Joi output to `req.user`, whereas controllers pass `req.body` into services.
- **Global Error Handler:** `src/app.js` does not register an Express error-handling middleware `(err, req, res, next)` for thrown `ApiError` instances.
