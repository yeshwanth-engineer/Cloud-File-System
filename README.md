# ☁️ Cloud File Storage Application

A REST API for secure cloud file storage built with Java, Spring Boot, AWS S3, PostgreSQL, Docker and JWT authentication.

## Architecture

```text
Client
  |
  | REST + JWT
  v
Spring Boot API
  |             \
  |              \--> AWS S3 (file data)
  v
PostgreSQL (users + file metadata)
```

## Features

- JWT authentication
- User registration and login
- Upload files to AWS S3
- List authenticated user's files
- Download files from S3
- Delete files from S3
- PostgreSQL metadata storage
- Dockerized application and PostgreSQL
- Environment-based configuration
- User-level file ownership

## Requirements

- Java 21
- Maven 3.9+
- Docker Desktop
- AWS account with an S3 bucket

## AWS setup

Create an S3 bucket in your chosen region. Do not commit AWS credentials to GitHub.

For local development, configure AWS credentials using your AWS CLI profile or environment variables.

The application needs S3 permissions equivalent to:
- s3:PutObject
- s3:GetObject
- s3:DeleteObject

## Run locally

Create `.env` from `.env.example` and fill in your values.

Then:

```bash
mvn spring-boot:run
```

The API starts at:

```text
http://localhost:8080
```

## Run with Docker

```bash
docker compose up --build
```

## API

### Register

```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "yeshwanth",
  "email": "yeshwanth@example.com",
  "password": "password123"
}
```

### Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "yeshwanth",
  "password": "password123"
}
```

Response:

```json
{
  "token": "YOUR_JWT_TOKEN"
}
```

Use the token on protected endpoints:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

### Upload

```http
POST /api/files/upload
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: multipart/form-data
file=<your-file>
```

### List files

```http
GET /api/files
Authorization: Bearer YOUR_JWT_TOKEN
```

### Download

```http
GET /api/files/{id}/download
Authorization: Bearer YOUR_JWT_TOKEN
```

### Delete

```http
DELETE /api/files/{id}
Authorization: Bearer YOUR_JWT_TOKEN
```

## Security notes

- Never commit `.env`.
- Never put AWS access keys directly in Java source code.
- Use an IAM user/role with only the S3 permissions required by the application.
- For production, prefer short-lived AWS credentials or an IAM role instead of long-lived access keys.
- Replace the development JWT secret before deployment.
- `ddl-auto: update` is convenient for development; production should use migrations such as Flyway or Liquibase.

## Resume description

- Developed a cloud-based file storage REST API using Java, Spring Boot, AWS S3, PostgreSQL and Docker.
- Implemented JWT authentication and user-level file ownership for secure file operations.
- Built REST APIs for uploading, downloading, listing and deleting files while storing metadata in PostgreSQL.
- Integrated AWS S3 for scalable object storage and containerized the application for consistent deployment.

## License

MIT
