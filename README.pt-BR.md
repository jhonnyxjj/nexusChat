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

## Contribuição

1. Fork o repositório
2. Crie sua branch de funcionalidade (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

## Licença

Este projeto está licenciado sob a Licença ISC.