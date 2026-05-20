# NexusChat

A production-ready, microservices-based real-time chat application built with TypeScript and Bun. This project implements an API Gateway pattern with event-driven architecture, featuring JWT authentication, multi-database persistence, and Redis caching.

## Table of Contents

- [Architecture](#architecture)
- [Services](#services)
- [Technology Stack](#technology-stack)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Configuration](#configuration)
- [API Reference](#api-reference)
- [Development](#development)
- [Project Structure](#project-structure)
- [Contributing](#contributing)
- [License](#license)

## Architecture

The application follows a microservices architecture with the following key patterns:

- **API Gateway Pattern**: All client requests flow through a single gateway service that handles authentication, request validation, and routing to internal services.
- **Event-Driven Architecture**: Services communicate asynchronously through RabbitMQ for loose coupling and eventual consistency.
- **Database per Service**: Each service manages its own database, promoting independence and scalability.

**Request Flow**: Client requests hit the Gateway Service, which validates JWT tokens and forwards requests to the appropriate internal service (Auth, User, or Chat). Services communicate with each other through RabbitMQ events (e.g., user registration events are published by Auth Service and consumed by User Service to sync profile data).

## Services

### Gateway Service (Port 4000)

The public-facing entry point for all API requests. Responsibilities include:

- JWT token validation and user authentication
- Request routing to internal services
- Request/response transformation
- Rate limiting and security headers (Helmet)

### Auth Service (Port 4003)

Manages user authentication and authorization:

- User registration with password hashing (bcrypt)
- Login with credential validation
- JWT access token and refresh token generation
- Token refresh with rotation
- Token revocation
- Publishes user registration events to RabbitMQ

### User Service (Port 4001)

Manages user profile data:

- User profile retrieval
- User search functionality
- Consumes auth events to sync user data from registration

### Chat Service (Port 4002)

Handles real-time messaging features:

- Conversation creation and management
- Message sending and retrieval
- Redis caching for conversation data
- Message pagination with cursor-based navigation

## Technology Stack

| Category              | Technology           |
| --------------------- | -------------------- |
| Runtime               | Bun                  |
| Language              | TypeScript (ESM)     |
| Package Manager       | Bun                  |
| Web Framework         | Express 5            |
| Auth Service Database | MySQL 8.0 (Prisma)   |
| User Service Database | PostgreSQL 16 (Prisma) |
| Chat Service Database | MongoDB 7            |
| Caching               | Redis 7              |
| Message Broker        | RabbitMQ 3           |
| Validation            | Zod                  |
| Logging               | Pino                 |
| Containerization      | Docker               |

## Prerequisites

- Bun 1.x or higher
- Docker and Docker Compose
- Git

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/your-username/nexus-chat.git
cd nexus-chat
```

### 2. Install dependencies

```bash
bun install
```

### 3. Configure environment variables

Create a `.env` file in the root directory based on the example:

```bash
cp .env.example .env
```

Update the environment variables as needed.

### 4. Start infrastructure services

```bash
docker compose up -d rabbitmq redis mongo user-db auth-db
```

### 5. Build the shared package

```bash
bun --filter @nexusapp/shared build
```

### 6. Start all services (development)

```bash
bun dev
```

Or start individual services:

```bash
bun --filter @nexusapp/gateway-service dev
bun --filter @nexusapp/auth-service dev
bun --filter @nexusapp/user-service dev
bun --filter @nexusapp/chat-service dev
```

### Running with Docker Compose (Production)

To run the entire stack with Docker:

```bash
docker compose up -d
```

This will start all services and their dependencies with health checks and automatic restarts.

## Configuration

### Environment Variables

| Variable                 | Description                       | Default       |
| ------------------------ | --------------------------------- | ------------- |
| `NODE_ENV`               | Environment mode                  | `development` |
| `GATEWAY_PORT`           | Gateway service port              | `4000`        |
| `AUTH_SERVICE_PORT`      | Auth service port                 | `4003`        |
| `USER_SERVICE_PORT`      | User service port                 | `4001`        |
| `CHAT_SERVICE_PORT`      | Chat service port                 | `4002`        |
| `JWT_SECRET`             | Secret for signing access tokens  | -             |
| `JWT_EXPIRES_IN`         | Access token expiry               | `1d`          |
| `JWT_REFRESH_SECRET`     | Secret for signing refresh tokens | -             |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiry              | `30d`         |
| `INTERNAL_API_TOKEN`     | Token for inter-service auth      | -             |
| `AUTH_DB_URL`            | MySQL connection URL              | -             |
| `USER_DB_URL`            | PostgreSQL connection URL         | -             |
| `MONGO_URL`              | MongoDB connection URL            | -             |
| `REDIS_URL`              | Redis connection URL              | -             |
| `RABBITMQ_URL`           | RabbitMQ connection URL           | -             |

### Default Infrastructure Ports

| Service             | Port  |
| ------------------- | ----- |
| RabbitMQ            | 5672  |
| RabbitMQ Management | 15672 |
| Redis               | 6379  |
| MongoDB             | 27017 |
| PostgreSQL          | 5432  |
| MySQL               | 3306  |

## API Reference

### Authentication Endpoints

All authentication endpoints are accessed through the gateway service at `http://localhost:4000`.

#### Register User

```http
POST /auth/register
Content-Type: application/json

{
    "email": "user@example.com",
    "displayName": "John Doe",
    "password": "SecurePassword123!"
}
```

**Response** (201 Created):

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "displayName": "John Doe",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Login

```http
POST /auth/login
Content-Type: application/json

{
    "email": "user@example.com",
    "password": "SecurePassword123!"
}
```

**Response** (200 OK):

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### Refresh Tokens

```http
POST /auth/refresh
Content-Type: application/json

{
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### Revoke Tokens

```http
POST /auth/revoke
Content-Type: application/json

{
    "userId": "uuid"
}
```

### Conversation Endpoints

All conversation endpoints require authentication via Bearer token.

#### Create Conversation

```http
POST /conversations
Authorization: Bearer <access_token>
Content-Type: application/json

{
    "title": "Project Discussion",
    "participantIds": ["user-id-1", "user-id-2"]
}
```

#### List Conversations

```http
GET /conversations
Authorization: Bearer <access_token>
```

#### Get Conversation

```http
GET /conversations/:id
Authorization: Bearer <access_token>
```

### Message Endpoints

#### Send Message

```http
POST /conversations/:id/messages
Authorization: Bearer <access_token>
Content-Type: application/json

{
    "body": "Hello, world!"
}
```

#### List Messages

```http
GET /conversations/:id/messages?limit=50&after=<message_id>
Authorization: Bearer <access_token>
```

### Health Checks

Each service exposes a health endpoint:

```http
GET /health
```

**Response**:

```json
{
  "status": "ok",
  "service": "<service-name>"
}
```

## Development

### Scripts

| Command          | Description                            |
| ---------------- | -------------------------------------- |
| `bun dev`        | Start all services in development mode |
| `bun build`      | Build all packages and services        |
| `bun run lint`   | Run ESLint on all packages             |
| `bun run format` | Check code formatting with Prettier   |
| `bun run typecheck` | Run TypeScript type checking        |

### Database Commands (Auth Service)

```bash
# Generate Prisma Client
bun run --filter @nexusapp/auth-service prisma:generate

# Open Prisma Studio
bun run --filter @nexusapp/auth-service prisma:studio

# Create migration
bun run --filter @nexusapp/auth-service migration:create -- <migration_name>

# Deploy migrations
bun run --filter @nexusapp/auth-service migration:deploy
```

### Code Quality

The project uses:

- ESLint for code linting
- Prettier for code formatting
- TypeScript strict mode for type safety
- Husky for pre-commit hooks

## Project Structure

This is a monorepo managed with Bun workspaces. The root contains `docker-compose.yml` for infrastructure, along with shared TypeScript and workspace configs.

```
nexus-chat/
├── package/
│   └── shared/              # Shared library (@nexusapp/shared)
├── services/
│   ├── gateway-service/     # API Gateway (@nexusapp/gateway-service)
│   ├── auth-service/        # Authentication (@nexusapp/auth-service)
│   ├── user-service/        # User profiles (@nexusapp/user-service)
│   └── chat-service/        # Messaging (@nexusapp/chat-service)
├── docker-compose.yml
├── package.json
└── tsconfig.json
```

**packages/shared**: Shared library containing error classes, event types, HTTP middleware, validation utilities, and logging setup. All services depend on this package.

**services/gateway-service**: The API gateway. Contains controllers that proxy requests to internal services, JWT auth middleware, route definitions, and Zod validation schemas.

**services/auth-service**: Handles authentication. Contains Prisma models for user credentials and refresh tokens, JWT token utilities, and a RabbitMQ publisher that emits events when users register.

**services/user-service**: Manages user profiles. Contains a RabbitMQ consumer that listens for auth events to sync user data, plus repositories and services for user CRUD operations using Sequelize.

**services/chat-service**: Handles messaging. Uses MongoDB for storing conversations and messages, Redis for caching, and follows a repository pattern for data access.


# NexusChat

Uma aplicação de chat em tempo real baseada em microsserviços, pronta para produção, construída com TypeScript e Bun. Este projeto implementa um padrão de API Gateway com arquitetura orientada a eventos, autenticação JWT, persistência multi-banco de dados e cache Redis.

## Sumário

- [Arquitetura](#arquitetura)
- [Serviços](#serviços)
- [Stack Tecnológica](#stack-tecnológica)
- [Pré-requisitos](#pré-requisitos)
- [Primeiros Passos](#primeiros-passos)
- [Configuração](#configuração)
- [Referência da API](#referência-da-api)
- [Desenvolvimento](#desenvolvimento)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Contribuição](#contribuição)
- [Licença](#licença)

## Arquitetura

A aplicação segue uma arquitetura de microsserviços com os seguintes padrões principais:

- **Padrão API Gateway**: Todas as requisições dos clientes passam por um único serviço de gateway que lida com autenticação, validação de requisições e roteamento para serviços internos.
- **Arquitetura Orientada a Eventos**: Os serviços se comunicam de forma assíncrona através do RabbitMQ para baixo acoplamento e consistência eventual.
- **Banco de Dados por Serviço**: Cada serviço gerencia seu próprio banco de dados, promovendo independência e escalabilidade.

**Fluxo de Requisições**: As requisições dos clientes chegam ao Gateway Service, que valida os tokens JWT e repassa as requisições para o serviço interno apropriado (Auth, User ou Chat). Os serviços se comunicam através de eventos RabbitMQ (ex: eventos de registro de usuário são publicados pelo Auth Service e consumidos pelo User Service para sincronizar dados do perfil).

## Serviços

### Gateway Service (Porta 4000)

O ponto de entrada público para todas as requisições da API. Responsabilidades incluem:

- Validação de tokens JWT e autenticação de usuários
- Roteamento de requisições para serviços internos
- Transformação de requisições/respostas
- Rate limiting e headers de segurança (Helmet)

### Auth Service (Porta 4003)

Gerencia autenticação e autorização de usuários:

- Registro de usuários com hash de senha (bcrypt)
- Login com validação de credenciais
- Geração de tokens de acesso e refresh JWT
- Refresh de tokens com rotação
- Revogação de tokens
- Publica eventos de registro de usuário no RabbitMQ

### User Service (Porta 4001)

Gerencia dados de perfil de usuários:

- Recuperação de perfil de usuário
- Funcionalidade de busca de usuários
- Consome eventos de auth para sincronizar dados do usuário do registro

### Chat Service (Porta 4002)

Gerencia funcionalidades de mensagens em tempo real:

- Criação e gerenciamento de conversas
- Envio e recuperação de mensagens
- Cache Redis para dados de conversas
- Paginação de mensagens com navegação por cursor

## Stack Tecnológica

| Categoria              | Tecnologia           |
| --------------------- | -------------------- |
| Runtime               | Bun                  |
| Linguagem             | TypeScript (ESM)     |
| Gerenciador de Pacotes| Bun                  |
| Framework Web         | Express 5            |
| Banco Auth Service    | MySQL 8.0 (Prisma)   |
| Banco User Service    | PostgreSQL 16 (Sequelize) |
| Banco Chat Service    | MongoDB 7            |
| Cache                 | Redis 7              |
| Broker de Mensagens   | RabbitMQ 3           |
| Validação             | Zod                  |
| Logging               | Pino                 |
| Containerização       | Docker               |

## Pré-requisitos

- Bun 1.x ou superior
- Docker e Docker Compose
- Git

## Primeiros Passos

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/nexus-chat.git
cd nexus-chat
```

### 2. Instale as dependências

```bash
bun install
```

### 3. Configure as variáveis de ambiente

Crie um arquivo `.env` no diretório raiz baseado no exemplo:

```bash
cp .env.example .env
```

Atualize as variáveis de ambiente conforme necessário.

### 4. Inicie os serviços de infraestrutura

```bash
docker compose up -d rabbitmq redis mongo user-db auth-db
```

### 5. Compile o package compartilhado

```bash
bun --filter @nexusapp/shared build
```

### 6. Inicie todos os serviços (desenvolvimento)

```bash
bun dev
```

Ou inicie serviços individuais:

```bash
bun --filter @nexusapp/gateway-service dev
bun --filter @nexusapp/auth-service dev
bun --filter @nexusapp/user-service dev
bun --filter @nexusapp/chat-service dev
```

### Executando com Docker Compose (Produção)

Para executar toda a stack com Docker:

```bash
docker compose up -d
```

Isso irá iniciar todos os serviços e suas dependências com checks de saúde e reinícios automáticos.

## Configuração

### Variáveis de Ambiente

| Variável               | Descrição                        | Padrão        |
| ---------------------- | --------------------------------- | ------------- |
| `NODE_ENV`             | Modo de ambiente                  | `development` |
| `GATEWAY_PORT`         | Porta do serviço gateway          | `4000`        |
| `AUTH_SERVICE_PORT`    | Porta do serviço de auth          | `4003`        |
| `USER_SERVICE_PORT`    | Porta do serviço de usuário       | `4001`        |
| `CHAT_SERVICE_PORT`    | Porta do serviço de chat          | `4002`        |
| `JWT_SECRET`           | Segredo para assinar tokens de acesso | -         |
| `JWT_EXPIRES_IN`       | Expiração do token de acesso     | `1d`          |
| `JWT_REFRESH_SECRET`   | Segredo para assinar tokens de refresh | -        |
| `JWT_REFRESH_EXPIRES_IN`| Expiração do token de refresh   | `30d`         |
| `INTERNAL_API_TOKEN`   | Token para auth entre serviços   | -             |
| `AUTH_DB_URL`          | URL de conexão MySQL              | -             |
| `USER_DB_URL`          | URL de conexão PostgreSQL        | -             |
| `MONGO_URL`            | URL de conexão MongoDB           | -             |
| `REDIS_URL`            | URL de conexão Redis             | -             |
| `RABBITMQ_URL`         | URL de conexão RabbitMQ          | -             |

### Portas Padrão da Infraestrutura

| Serviço            | Porta  |
| ------------------ | ------ |
| RabbitMQ           | 5672   |
| RabbitMQ Management| 15672  |
| Redis              | 6379   |
| MongoDB            | 27017  |
| PostgreSQL         | 5432   |
| MySQL              | 3306   |

## Referência da API

### Endpoints de Autenticação

Todos os endpoints de autenticação são acessados através do serviço de gateway em `http://localhost:4000`.

#### Registrar Usuário

```http
POST /auth/register
Content-Type: application/json

{
    "email": "usuario@exemplo.com",
    "displayName": "João Silva",
    "password": "SenhaSegura123!"
}
```

**Resposta** (201 Created):

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "email": "usuario@exemplo.com",
    "displayName": "João Silva",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Login

```http
POST /auth/login
Content-Type: application/json

{
    "email": "usuario@exemplo.com",
    "password": "SenhaSegura123!"
}
```

**Resposta** (200 OK):

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### Refresh de Tokens

```http
POST /auth/refresh
Content-Type: application/json

{
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### Revogar Tokens

```http
POST /auth/revoke
Content-Type: application/json

{
    "userId": "uuid"
}
```

### Endpoints de Conversa

Todos os endpoints de conversa requerem autenticação via token Bearer.

#### Criar Conversa

```http
POST /conversations
Authorization: Bearer <access_token>
Content-Type: application/json

{
    "title": "Discussão do Projeto",
    "participantIds": ["id-usuario-1", "id-usuario-2"]
}
```

#### Listar Conversas

```http
GET /conversations
Authorization: Bearer <access_token>
```

#### Obter Conversa

```http
GET /conversations/:id
Authorization: Bearer <access_token>
```

### Endpoints de Mensagem

#### Enviar Mensagem

```http
POST /conversations/:id/messages
Authorization: Bearer <access_token>
Content-Type: application/json

{
    "body": "Olá, mundo!"
}
```

#### Listar Mensagens

```http
GET /conversations/:id/messages?limit=50&after=<message_id>
Authorization: Bearer <access_token>
```

### Health Checks

Cada serviço expõe um endpoint de saúde:

```http
GET /health
```

**Resposta**:

```json
{
  "status": "ok",
  "service": "<nome-do-serviço>"
}
```

## Desenvolvimento

### Scripts

| Comando            | Descrição                              |
| ------------------ | -------------------------------------- |
| `bun dev`          | Inicia todos os serviços em modo desenvolvimento |
| `bun build`        | Compila todos os packages e serviços   |
| `bun run lint`     | Executa ESLint em todos os packages    |
| `bun run format`   | Verifica formatação de código com Prettier |
| `bun run typecheck`| Executa verificação de tipos TypeScript |

### Comandos de Banco de Dados (Auth Service)

```bash
# Gerar Prisma Client
bun run --filter @nexusapp/auth-service prisma:generate

# Abrir Prisma Studio
bun run --filter @nexusapp/auth-service prisma:studio

# Criar migração
bun run --filter @nexusapp/auth-service migration:create -- <nome_migracao>

# Aplicar migrações
bun run --filter @nexusapp/auth-service migration:deploy
```

### Qualidade de Código

O projeto usa:

- ESLint para lint de código
- Prettier para formatação de código
- TypeScript strict mode para segurança de tipos
- Husky para pre-commit hooks

## Estrutura do Projeto

Este é um monorepo gerenciado com Bun workspaces. A raiz contém `docker-compose.yml` para infraestrutura, junto com configurações compartilhadas de TypeScript e workspaces.

```
nexus-chat/
├── package/
│   └── shared/              # Biblioteca compartilhada (@nexusapp/shared)
├── services/
│   ├── gateway-service/     # API Gateway (@nexusapp/gateway-service)
│   ├── auth-service/        # Autenticação (@nexusapp/auth-service)
│   ├── user-service/        # Perfis de usuário (@nexusapp/user-service)
│   └── chat-service/        # Mensagens (@nexusapp/chat-service)
├── docker-compose.yml
├── package.json
└── tsconfig.json
```

**packages/shared**: Biblioteca compartilhada contendo classes de erro, tipos de eventos, middleware HTTP, utilitários de validação e configuração de logging. Todos os serviços dependem deste package.

**services/gateway-service**: O API gateway. Contém controllers que proxyam requisições para serviços internos, middleware de auth JWT, definições de rotas e schemas de validação Zod.

**services/auth-service**: Gerencia autenticação. Contém modelos Prisma para credenciais de usuário e tokens de refresh, utilitários de tokens JWT e um publicador RabbitMQ que emite eventos quando usuários se registram.

**services/user-service**: Gerencia perfis de usuários. Contém um consumidor RabbitMQ que escuta eventos de auth para sincronizar dados de usuário do registro, mais repositories e serviços para operações CRUD de usuário usando Sequelize.

**services/chat-service**: Gerencia mensagens. Usa MongoDB para armazenar conversas e mensagens, Redis para cache e segue um padrão de repository para acesso a dados.
