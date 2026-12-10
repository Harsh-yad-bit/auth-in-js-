# Auth Service

A Node.js authentication REST API built with Express 5, MongoDB (Mongoose), Joi validation, bcrypt password hashing, JWT access/refresh tokens via HTTP-only cookies, and email OTP verification using Nodemailer (Mailtrap SMTP).

## Tech Stack

- **Runtime / Framework:** Node.js (ES Modules), Express `^5.3.0`
- **Database:** MongoDB with Mongoose `^9.13.3`
- **Authentication & Security:** `jsonwebtoken` `^9.0.3`, `bcrypt` `^6.0.0`, `cookie-parser` `^1.4.7`, Node `crypto` (SHA-256 & CSPRNG OTP/tokens)
- **Validation:** Joi `^18.3.2`
- **Email:** Nodemailer `^10.6.6` (configured for Mailtrap Sandbox SMTP)
- **Environment & Dev:** `dotenv` `^18.0.10`, `nodemon` `^3.1.14`

## Project Structure

```text
auth/
├── env.example                        # Environment variable template
├── package.json
├── server.js                          # App bootstrap, DB connection, HTTP server
└── src/
    ├── app.js                         # Express app setup, middleware, and /auth router
    ├── common/
    │   ├── Dto/
    │   │   └── Base.dto.js            # Base Joi DTO validator (abortEarly: false, stripUnknown: true)
    │   ├── db/
    │   │   └── db.config.js           # Mongoose connection helper
    │   ├── middleware/
    │   │   └── validate.js            # Request body validation middleware
    │   └── utils/
    │       ├── Api.Error.js           # Custom ApiError class (400, 401, 403, 404)
    │       ├── Api.Response.js        # Standardized JSON response helpers (200, 201, 202, 204)
    │       ├── jwt.utils.js           # JWT sign/verify, SHA-256 hashing, OTP & token generators
    │       └── mail.js                # Nodemailer Mailtrap transporter & OTP email sender
    └── modules/
        ├── auth/
        │   ├── auth.controller.js     # Route handlers & cookie management
        │   ├── auth.middleware.js     # Cookie JWT authentication guard
        │   ├── auth.model.js          # Mongoose User schema & bcrypt hooks
        │   ├── auth.routes.js         # Auth router definitions
        │   ├── auth.service.js        # Business logic (register, login, verify, resend, getMe)
        │   └── dto/
        │       ├── Logindto.js        # Joi schema for login
        │       ├── Register.dto.js    # Joi schema for registration
        │       └── verfiyEmail.dto.js # Joi schema for email OTP verification
        └── uploads/                   # Empty placeholder directory
```

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory based on `env.example`:

```bash
cp env.example .env
```

Fill in the variables:

| Variable | Description | Default |
| --- | --- | --- |
| `PORT` | Port for the HTTP server | `8080` |
| `DATABASE_URI` | MongoDB connection URI | — |
| `SMTP_USER` | Mailtrap SMTP username | — |
| `SMTP_PASS` | Mailtrap SMTP password | — |
| `ACCESS_TOKEN_SCERET` | Secret key used to sign/verify access JWTs | — |
| `ACCESS_TOKEN_EXPIRE_IN` | Access token expiration (e.g. `15m`) | `15m` |
| `REFRESH_TOKEN_SCERET` | Secret key used to sign/verify refresh JWTs | — |
| `REFRESH_TOKEN_EXPIRE_IN` | Refresh token expiration (e.g. `7d`) | `7d` |

> **Note:** `ACCESS_TOKEN_SCERET` and `REFRESH_TOKEN_SCERET` use that exact spelling in `env.example` and `src/common/utils/jwt.utils.js`.

### 3. Run the Server

```bash
npm start
```

This runs `nodemon server.js`, connects to MongoDB via `DATABASE_URI`, and starts listening on `PORT` (or `8080`).

## Authentication Flow

1. **Register (`POST /auth/register`):** Creates a user document in MongoDB with `isVerified: false`. The password is automatically hashed with `bcrypt` (10 salt rounds) in a Mongoose `pre("save")` hook.
2. **Login (`POST /auth/login`):** Validates email and password.
   - If the user is **not verified**, generates a 6-digit numeric OTP, sends it via Mailtrap SMTP, saves its SHA-256 hash (`verficationToken`) with a 10-minute expiry (`verificationTokenExpiresIn`), and responds with `needsVerification: true`.
   - If the user **is verified**, issues JWT access and refresh tokens, stores `refreshToken` on the user document, sets `accesToken` and `refreshToken` HTTP-only cookies, and responds with `needsVerification: false`.
3. **Verify Email (`POST /auth/verfiyemail`):** Validates the submitted OTP hash against `verficationToken` and checks expiry. On success, sets `isVerified: true`, issues access & refresh tokens, stores them in cookies, and returns them in the response body.
4. **Resend OTP (`POST /auth/resendotp`):** Generates and emails a fresh 6-digit OTP (10-minute expiry) if the account is not yet verified.
5. **Get Current User (`GET /auth/getme`):** Protected by the `authentication` middleware, which reads the `accesToken` cookie, verifies the JWT, ensures the user exists and is verified, and returns the user profile.

## API Reference

All routes are mounted under `/auth` in `src/app.js`.

### `POST /auth/register`

Register a new user account.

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

### `POST /auth/login`

Authenticate with email and password. Triggers OTP delivery if unverified, or sets auth cookies if verified.

- **Validation:** `LoginDto`
- **Request Body:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

- **Response (`200 OK`) — Unverified User:**

```json
{
  "message": "Otp is sent at your email ",
  "needsVerification": true
}
```

- **Response (`200 OK`) — Verified User:**
  Sets `accesToken` and `refreshToken` cookies (`httpOnly: true`, `secure: true`).

```json
{
  "message": "user is verified",
  "needsVerification": false
}
```

---

### `POST /auth/verfiyemail`

Verify a user's email address with the 6-digit OTP.

- **Validation:** `verifyEmailDto`
- **Request Body:**

```json
{
  "email": "user@example.com",
  "otp": "123456"
}
```

- **Response (`202 Accepted`):**
  Sets `accesToken` and `refreshToken` cookies (`httpOnly: true`, `secure: true`).

```json
{
  "success": true,
  "message": "user is verified",
  "data": {
    "accesToken": "<jwt>",
    "refreshToken": "<jwt>"
  }
}
```

---

### `POST /auth/resendotp`

Resend a verification OTP to an unverified email address.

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

### `GET /auth/getme`

Fetch the currently authenticated user's profile.

- **Auth Required:** `accesToken` cookie (via `authentication` middleware)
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
    "isVerified": true
  }
}
```

## Implementation Notes & Current Caveats

- **Exact Identifier Spellings:** Keep in mind the current spellings used in routes, cookies, and responses:
  - Route: `/auth/verfiyemail`
  - Cookie: `accesToken`
  - Env vars: `ACCESS_TOKEN_SCERET`, `REFRESH_TOKEN_SCERET`
  - `ApiResponse.create` returns `"succes": true`
- **Secure Cookies on Localhost:** Both `login` and `verifyEmail` set cookies with `secure: true`. In local HTTP environments, some HTTP clients/browsers may not send `Secure` cookies over non-HTTPS connections.
- **OTP DTO Type:** `src/modules/auth/dto/verfiyEmail.dto.js` validates `otp` with `Joi.number()`, while `CreateHash` in `src/common/utils/jwt.utils.js` passes it to `crypto.createHash("sha256").update(...)`, which expects a string/Buffer rather than a number.
- **Error Handling & Middleware:** `src/app.js` does not currently register a global Express error-handling middleware for thrown `ApiError` instances.
- **Controller Body Reference:** `src/common/middleware/validate.js` assigns the validated payload to `req.user`, while `auth.controller.js` passes `req.body` into `authService`.
- **Uploads Module:** `src/modules/uploads/` is currently empty.
