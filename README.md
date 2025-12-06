# 🔐 Auth System API

## Overview
This project implements a robust and secure authentication and API key management system using NestJS, TypeScript, and TypeORM. It provides core functionalities for user registration, JWT-based login, and the generation and validation of API keys for service-to-service authentication, all backed by a PostgreSQL database.

## Features
- **User Authentication**: Secure user registration and login endpoints utilizing JSON Web Tokens (JWT) for session management.
- **Password Hashing**: Implements `bcrypt` for one-way hashing of user passwords, ensuring data security.
- **API Key Management**: Functionality to generate unique, revocable, and optionally expiring API keys for third-party service access.
- **Flexible Authorization**: A custom authentication guard (`AuthenticationGuard`) supports both JWT bearer tokens for users and `X-API-Key` headers for services, enabling granular access control.
- **PostgreSQL Database**: Persistent data storage for users and API keys managed through TypeORM.
- **Dockerized Database**: Includes `docker-compose` for easy setup and management of the PostgreSQL database instance.

## Getting Started
To get this project up and running on your local machine, follow these steps.

### Installation
✨ Clone the repository:
```bash
git clone <repository-url>
cd auth-system
```

📦 Install dependencies:
```bash
npm install
```

🚀 Set up PostgreSQL using Docker:
Ensure Docker is running on your system.
```bash
docker-compose up -d
```
This will start a PostgreSQL container in the background.

### Environment Variables
Create a `.env` file in the root directory of the project, based on the `.env.example` file.
```
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_postgres_password
DB_DATABASE=auth_system

JWT_SECRET=your_super_secret_key
JWT_EXPIRATION_TIME=3600
```
-   `DB_HOST`: Hostname for the PostgreSQL database.
-   `DB_PORT`: Port for the PostgreSQL database.
-   `DB_USERNAME`: Username for database access.
-   `DB_PASSWORD`: Password for database access. **Ensure this matches the `POSTGRES_PASSWORD` in `docker-compose.yml`.**
-   `DB_DATABASE`: Name of the database to connect to.
-   `JWT_SECRET`: A strong, secret key for signing JWT tokens.
-   `JWT_EXPIRATION_TIME`: Expiration time for JWT tokens in seconds (e.g., 3600 for 1 hour).

### Running the Application
To start the application in development mode:
```bash
npm run start:dev
```
The API will be available at `http://localhost:3000` (or the port specified in your `.env` file).

## API Documentation

### Base URL
`http://localhost:3000`

### Endpoints

#### GET /
**Overview**: A simple health check endpoint.
**Request**:
No payload required.

**Response**:
```json
"Hello World!"
```

**Errors**:
- None

#### POST /auth/signup
**Overview**: Registers a new user with an email and password.
**Request**:
```json
{
  "email": "user@example.com",
  "password": "StrongPassword123"
}
```
**Required fields**: `email`, `password`

**Response**:
```json
{
  "id": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
  "email": "user@example.com",
  "created_at": "2023-10-27T10:00:00.000Z",
  "updated_at": "2023-10-27T10:00:00.000Z"
}
```

**Errors**:
- `400 Bad Request`: Validation errors (e.g., invalid email format, password too short).
- `409 Conflict`: User with this email already exists.

#### POST /auth/login
**Overview**: Authenticates a user and returns a JWT access token.
**Request**:
```json
{
  "email": "user@example.com",
  "password": "StrongPassword123"
}
```
**Required fields**: `email`, `password`

**Response**:
```json
{
  "message": "Login successful",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhMWIyYzNkNC1lNWY2LTc4OTAtMTIzNC01Njc4OTBhYmNkZWYiLCJlbWFpbCI6InVzZXJAZXhhbXBsZS5jb20iLCJpYXQiOjE2Nzg5MDgwMDAsImV4cCI6MTY3ODkwODAwMH0.example-jwt-token"
}
```

**Errors**:
- `400 Bad Request`: Validation errors (e.g., invalid email format, empty fields).
- `401 Unauthorized`: Invalid credentials (email or password incorrect).

#### GET /auth/profile
**Overview**: Retrieves the profile information of the authenticated user. Requires a valid JWT.
**Request**:
**Headers**:
`Authorization: Bearer <your_jwt_token>`

No payload required.

**Response**:
```json
{
  "sub": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
  "email": "user@example.com",
  "iat": 1678908000,
  "exp": 1678908000
}
```

**Errors**:
- `401 Unauthorized`: No token provided, invalid token, or expired token.

#### POST /keys/create
**Overview**: Generates a new API key for the authenticated user. Requires a valid JWT.
**Request**:
**Headers**:
`Authorization: Bearer <your_jwt_token>`

**Payload (Optional)**:
```json
{
  "expiresInDays": 30
}
```
**Optional fields**: `expiresInDays` (integer, number of days until the key expires)

**Response**:
```json
{
  "message": "API key created successfully. Store it securely, you will not see it again.",
  "apiKey": "sk_live_abcdef12345678.randomsecretstring",
  "expiresAt": "2023-11-26T10:00:00.000Z"
}
```
`expiresAt` will be null if `expiresInDays` is not provided.

**Errors**:
- `401 Unauthorized`: No token provided, invalid token, or expired token.

#### GET /protected-routes/any
**Overview**: Accesses a route protected by either a JWT token or an API key.
**Request**:
**Headers (either)**:
`Authorization: Bearer <your_jwt_token>`
OR
`X-API-Key: <your_api_key>`

No payload required.

**Response**:
```json
{
  "message": "This data is accessible by both users and services.",
  "user": {
    "id": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
    "email": "user@example.com",
    "created_at": "2023-10-27T10:00:00.000Z",
    "updated_at": "2023-10-27T10:00:00.000Z"
  },
  "authType": "jwt"
}
```
The `user` object structure depends on the `authType`. For `apiKey`, the `user` object will contain the `User` entity linked to the API key.

**Errors**:
- `401 Unauthorized`: No valid token or API key provided, or authentication failed.

#### GET /protected-routes/user-only
**Overview**: Accesses a route specifically protected by a JWT token. API keys are not accepted here.
**Request**:
**Headers**:
`Authorization: Bearer <your_jwt_token>`

No payload required.

**Response**:
```json
{
  "message": "This data is for users only.",
  "user": {
    "sub": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
    "email": "user@example.com",
    "iat": 1678908000,
    "exp": 1678908000
  }
}
```

**Errors**:
- `401 Unauthorized`: No valid JWT token provided, expired token, or an API key was used instead of JWT.

#### GET /protected-routes/service-only
**Overview**: Accesses a route specifically protected by an API key. JWT tokens are not accepted here.
**Request**:
**Headers**:
`X-API-Key: <your_api_key>`

No payload required.

**Response**:
```json
{
  "message": "This data is for services only.",
  "serviceAccount": "service@example.com"
}
```
The `serviceAccount` will reflect the email of the user associated with the API key.

**Errors**:
- `401 Unauthorized`: No valid API key provided, revoked or expired API key, or a JWT was used instead of an API key.

## Usage
Here's a guide on how to interact with the Auth System API using `curl`.

1.  **Register a User**
    First, create a new user account.
    ```bash
    curl -X POST http://localhost:3000/auth/signup \
    -H "Content-Type: application/json" \
    -d '{
      "email": "testuser@example.com",
      "password": "MySecurePassword123"
    }'
    ```
    Expected output will be the new user's details without the password.

2.  **Log In and Obtain JWT**
    Use the registered credentials to log in and receive a JWT.
    ```bash
    curl -X POST http://localhost:3000/auth/login \
    -H "Content-Type: application/json" \
    -d '{
      "email": "testuser@example.com",
      "password": "MySecurePassword123"
    }'
    ```
    Copy the `accessToken` from the response; you'll use it for subsequent protected requests.

3.  **Access User Profile (JWT Protected)**
    Use the `accessToken` to access your profile.
    ```bash
    JWT_TOKEN="YOUR_ACCESS_TOKEN_HERE" # Replace with your actual token
    curl -X GET http://localhost:3000/auth/profile \
    -H "Authorization: Bearer ${JWT_TOKEN}"
    ```

4.  **Create an API Key (JWT Protected)**
    Generate an API key, optionally setting an expiration.
    ```bash
    JWT_TOKEN="YOUR_ACCESS_TOKEN_HERE" # Replace with your actual token
    curl -X POST http://localhost:3000/keys/create \
    -H "Authorization: Bearer ${JWT_TOKEN}" \
    -H "Content-Type: application/json" \
    -d '{"expiresInDays": 90}'
    ```
    **Important**: Store the `apiKey` securely as it will not be retrievable again.

5.  **Access General Protected Route (JWT or API Key)**
    You can use either your JWT or an API key.

    Using JWT:
    ```bash
    JWT_TOKEN="YOUR_ACCESS_TOKEN_HERE"
    curl -X GET http://localhost:3000/protected-routes/any \
    -H "Authorization: Bearer ${JWT_TOKEN}"
    ```

    Using API Key:
    ```bash
    API_KEY="YOUR_API_KEY_HERE" # Replace with your actual API key (e.g., sk_live_... .randomsecretstring)
    curl -X GET http://localhost:3000/protected-routes/any \
    -H "X-API-Key: ${API_KEY}"
    ```

6.  **Access User-Only Protected Route (JWT Only)**
    This route specifically requires a JWT.
    ```bash
    JWT_TOKEN="YOUR_ACCESS_TOKEN_HERE"
    curl -X GET http://localhost:3000/protected-routes/user-only \
    -H "Authorization: Bearer ${JWT_TOKEN}"
    ```

7.  **Access Service-Only Protected Route (API Key Only)**
    This route specifically requires an API key.
    ```bash
    API_KEY="YOUR_API_KEY_HERE"
    curl -X GET http://localhost:3000/protected-routes/service-only \
    -H "X-API-Key: ${API_KEY}"
    ```

## Technologies Used

| Technology    | Description                                       | Link                                                |
| :------------ | :------------------------------------------------ | :-------------------------------------------------- |
| **Node.js**   | JavaScript runtime environment                    | [nodejs.org](https://nodejs.org/)                   |
| **TypeScript**| Superset of JavaScript with static typing         | [typescriptlang.org](https://www.typescriptlang.org/) |
| **NestJS**    | Progressive Node.js framework for building efficient, reliable, and scalable server-side applications | [nestjs.com](https://nestjs.com/)                   |
| **TypeORM**   | ORM for TypeScript and JavaScript (ES7, ES6, ES5). Supports MySQL, PostgreSQL, MariaDB, SQLite, MS SQL Server, Oracle, SAP Hana, WebSQL databases. | [typeorm.io](https://typeorm.org/)                  |
| **PostgreSQL**| Powerful, open-source object-relational database system | [postgresql.org](https://www.postgresql.org/)       |
| **Docker**    | Platform for developing, shipping, and running applications in containers | [docker.com](https://www.docker.com/)               |
| **JWT**       | JSON Web Tokens for secure information exchange   | [jwt.io](https://jwt.io/)                           |
| **Bcrypt**    | Password hashing function                         | [npmjs.com/package/bcrypt](https://www.npmjs.com/package/bcrypt) |
| **Class Validator** | Decorator-based validation for TypeScript/JavaScript classes | [npmjs.com/package/class-validator](https://www.npmjs.com/package/class-validator) |
| **Class Transformer** | Decorator-based object transformation for TypeScript/JavaScript classes | [npmjs.com/package/class-transformer](https://www.npmjs.com/package/class-transformer) |

## Contributing
We welcome contributions to enhance this Auth System API! If you're interested in improving the project, please follow these guidelines:

✨ **Fork the Repository**: Start by forking the project to your GitHub account.

🌿 **Create a New Branch**: For each feature or bug fix, create a new branch. Use descriptive names like `feature/add-rate-limiting` or `fix/jwt-expiration`.

🚀 **Implement Your Changes**: Write clean, maintainable code following existing patterns. Ensure your code is well-tested.

📝 **Commit Your Changes**: Write clear and concise commit messages.

⬆️ **Push and Open a Pull Request**: Push your branch to your fork and then open a pull request to the `main` branch of the original repository. Provide a detailed description of your changes.

🤝 **Code Review**: Be prepared to discuss your changes and address any feedback during the code review process.

## Author Info
- **Your Name**: [Your Social Media Link 1] | [Your Social Media Link 2]

## Badges
[![Node.js](https://img.shields.io/badge/Node.js-18.x-green?logo=node.js&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10.x-red?logo=nestjs&logoColor=white)](https://nestjs.com/)
[![TypeORM](https://img.shields.io/badge/TypeORM-0.3.x-orange?logo=typeorm&logoColor=white)](https://typeorm.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14.x-blue?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-enabled-blue?logo=docker&logoColor=white)](https://www.docker.com/)
[![Build Status](https://img.shields.io/badge/Build-Passing-brightgreen)](https://example.com/your-build-status-link)

[![Readme was generated by Dokugen](https://img.shields.io/badge/Readme%20was%20generated%20by-Dokugen-brightgreen)](https://www.npmjs.com/package/dokugen)