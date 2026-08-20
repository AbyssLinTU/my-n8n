# my-n8n Backend API Documentation

**Base URL**: `http://localhost:4000/api`

---

## 🔑 Authentication & Token Management

All tokens are standard JWTs:
- **Access Token**: Valid for 15 minutes. Included in requests as `Authorization: Bearer <accessToken>`.
- **Refresh Token**: Valid for 7 days. Stored in `refreshToken` HttpOnly cookie or passed in request body. Token rotation is enforced on refresh.

### Standard Error Payload Format (`ApiError`)
When any error occurs, the server responds with HTTP status code (400, 401, 404, 500) and the following JSON format:
```json
{
  "error": {
    "name": "UnauthorizedError",
    "statusCode": 401,
    "message": "Invalid email or password",
    "origin": "AuthService.login",
    "potentialCauses": [
      "Incorrect password provided."
    ],
    "suggestion": "Verify your password and try again.",
    "timestamp": "2026-08-19T21:00:00.000Z"
  }
}
```

---

## 📋 Endpoints Overview

### 1. `POST /api/auth/register`
Creates a new user account and returns JWT tokens. Also sets `refreshToken` in an HttpOnly cookie.

- **Headers**: `Content-Type: application/json`
- **Request Body**:
```json
{
  "email": "user@example.com",
  "password": "securepassword123",
  "name": "John Doe"
}
```
- **Response (201 Created)**:
```json
{
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "USER",
      "createdAt": "2026-08-19T21:00:00.000Z",
      "updatedAt": "2026-08-19T21:00:00.000Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6..."
  }
}
```

---

### 2. `POST /api/auth/login`
Authenticates existing user with email/password.

- **Headers**: `Content-Type: application/json`
- **Request Body**:
```json
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```
- **Response (200 OK)**:
```json
{
  "message": "Logged in successfully",
  "data": {
    "user": {
      "id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "USER"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6..."
  }
}
```

---

### 3. `POST /api/auth/refresh`
Rotates the refresh token and returns a fresh access token. Accepts token via HttpOnly cookie `refreshToken` OR request body.

- **Headers**: `Content-Type: application/json`
- **Request Body** (optional if sending cookie):
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6..."
}
```
- **Response (200 OK)**:
```json
{
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6..."
  }
}
```

---

### 4. `POST /api/auth/logout`
Revokes refresh token in database and clears HttpOnly cookie.

- **Headers**: `Content-Type: application/json`
- **Request Body** (optional if sending cookie):
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6..."
}
```
- **Response (200 OK)**:
```json
{
  "message": "Logged out successfully"
}
```

---

### 5. `GET /api/auth/me`
Retrieves current authenticated user's profile.

- **Headers**: `Authorization: Bearer <accessToken>`
- **Response (200 OK)**:
```json
{
  "data": {
    "id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "USER",
    "createdAt": "2026-08-19T21:00:00.000Z",
    "updatedAt": "2026-08-19T21:00:00.000Z"
  }
}
```

---

## ⚡ Workflows API

- `GET /api/workflows` - List all workflows (or filter by `?userId=uuid`)
- `GET /api/workflows/user/:userId` - Get workflows for specific user
- `GET /api/workflows/:id` - Get workflow details by ID
- `POST /api/workflows` - Create workflow
  - Body: `{ "userId": "string", "title": "string", "content": { "nodes": [], "edges": [] } }`
- `PUT /api/workflows/:id` - Update workflow by ID
- `DELETE /api/workflows/:id` - Delete workflow by ID

---

## 🔐 Credentials API

- `GET /api/credentials` - List credentials (or `?userId=uuid`)
- `GET /api/credentials/user/:userId` - List user credentials
- `GET /api/credentials/:id` - Get credential by ID
- `POST /api/credentials` - Create credential
  - Body: `{ "userId": "string", "name": "string", "content": {} }`
- `PUT /api/credentials/:id` - Update credential
- `DELETE /api/credentials/:id` - Delete credential

---

## ⚙️ Executions API

- `GET /api/executions` - List execution logs (or `?userId=uuid`)
- `GET /api/executions/user/:userId` - List executions by user
- `GET /api/executions/:id` - Get execution detail
- `POST /api/executions` - Create execution record
  - Body: `{ "userId": "string", "workflowId": "string", "status": "SUCCESS" | "FAILED" | "RUNNING", "usedByTime": "ISO-Date" }`
- `PUT /api/executions/:id` - Update execution
- `DELETE /api/executions/:id` - Delete execution

---

## 🤖 Instructions for AI Agents & Postman

### Postman Setup:
1. Set variable `baseUrl` = `http://localhost:4000/api`.
2. Execute `POST {{baseUrl}}/auth/login` or `POST {{baseUrl}}/auth/register`.
3. Postman automatically stores `accessToken` and handles `refreshToken` cookies.
4. For protected routes (like `GET {{baseUrl}}/auth/me`), set Header: `Authorization: Bearer {{accessToken}}`.

### AI Agent Integration:
- When performing actions on behalf of a user, use `POST /api/auth/login` to obtain `accessToken`.
- Set `Authorization: Bearer <accessToken>` header on protected endpoints.
- If receiving `401 Unauthorized` with `ApiError` indicating token expiry, execute `POST /api/auth/refresh` to get a new `accessToken` and retry.
