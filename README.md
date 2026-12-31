# Finance Dashboard API

Uma API moderna para gerenciamento financeiro, construída por **Alfredo Corrêa Lima Junior (@oalfredojr)** como parte dos estudos Full Stack.

## 🌐 Live Demo

- **API:** https://finance-dashboard-api-02m4.onrender.com — health check: https://finance-dashboard-api-02m4.onrender.com/health
- **Frontend (live app):** https://finance-dashboard-web-rho.vercel.app
- **Frontend repository:** https://github.com/oalfredojr/finance-dashboard-web

> Deployed on Render (API) + Vercel (frontend) + Neon (PostgreSQL), all on free tiers. The API sleeps after inactivity, so the first request may take ~1 minute to wake up.

---

## 🚀 Tecnologias Utilizadas

- **Node.js**
- **Express**
- **PostgreSQL**
- **Clean Architecture** (Controllers, Use-Cases, Repositories, Helpers)
- **ES Modules**
- **bcrypt** para hash de senhas
- **UUID** para IDs únicos
- **Validator** para validações

---

## 📁 Estrutura de Pastas

```
finance-dashboard-api/
│   index.js
│   package.json
│   .env
│   .eslintrc.json
│   .prettierrc.json
│
├── src/
│   ├── controllers/
│   │   ├── create-user.js
│   │   ├── get-user-by-id.js
│   │   └── update-user.js
│   │
│   ├── use-cases/
│   │   ├── create-user.js
│   │   ├── get-user-by-id.js
│   │   └── update-user.js
│   │
│   ├── repositories/
│   │   └── postgres/
│   │       ├── create-user.js
│   │       ├── get-user-by-email.js
│   │       ├── get-user-by-id.js
│   │       └── update-user.js
│   │
│   ├── db/
│   │   └── postgres/
│   │       ├── helper.js
│   │       └── migrations/
│   │           ├── 01-init.sql
│   │           └── exec.js
│   │
│   ├── errors/
│   │   └── user.js
│   │
│   ├── helpers/
│   │   └── http-helper.js
│   │
│   └── routes/
│       └── users.js
```

---

## 📋 Pré-requisitos

- Node.js (versão 18 ou superior)
- PostgreSQL
- npm ou yarn

---

## 🛠️ Instalação e Configuração

1. **Clone o repositório:**

    ```bash
    git clone <url-do-repositorio>
    cd finance-dashboard-api
    ```

2. **Instale as dependências:**

    ```bash
    npm install
    ```

3. **Configure o banco de dados PostgreSQL:**
    - Crie um banco de dados chamado `financeapp`
    - Configure as variáveis de ambiente no arquivo `.env` (veja exemplo abaixo)

4. **Execute as migrações:**

    ```bash
    npm run migrations
    ```

5. **Inicie o servidor:**
    ```bash
    npm run dev
    ```

---

## ⚙️ Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto com as seguintes variáveis:

```env
PORT=8080
POSTGRES_USER=seu_usuario
POSTGRES_PASSWORD=sua_senha
POSTGRES_PORT=5432
POSTGRES_HOST=localhost
POSTGRES_DB=financeapp
```

---

## 📌 Funcionalidades da API

### Autenticação

- **POST /api/auth/register** - Registrar novo usuário
- **POST /api/auth/login** - Fazer login (retorna JWT token)

**Campos para login:**

- `email` (string)
- `password` (string)

**Resposta do login:**

```json
{
    "user": {
        "id": "uuid",
        "first_name": "string",
        "last_name": "string",
        "email": "string"
    },
    "token": "jwt-token"
}
```

**Como usar o token:**
Inclua no header das requisições: `Authorization: Bearer <token>`

### Usuários (Requer Autenticação)

- **GET /api/users/:userId** - Obter dados do usuário
- **PATCH /api/users/:userId** - Atualizar usuário

### Transações (Requer Autenticação)

- **POST /api/transactions** - Criar uma nova transação
- **GET /api/transactions/user/:userId** - Listar transações do usuário
- **PATCH /api/transactions/:transactionId** - Atualizar transação
- **DELETE /api/transactions/:transactionId** - Deletar transação

**Campos obrigatórios para criação de transação:**

- `user_id` (UUID)
- `name` (string)
- `date` (string, formato ISO 8601)
- `amount` (number, positivo)
- `type` (string: "EARNING", "EXPENSE", "INVESTMENT")

**Filtros disponíveis para listagem:**

- `type` - Filtrar por tipo (EARNING, EXPENSE, INVESTMENT)
- `month` e `year` - Filtrar por mês/ano
- `limit` - Limitar número de resultados (1-100)

### Dashboard (Requer Autenticação)

- **GET /api/transactions/dashboard/:userId** - Resumo financeiro do usuário

**Filtros disponíveis:**

- `month` e `year` - Filtrar resumo por mês/ano

**Resposta inclui:**

- `balance` - Saldo total (ganhos - gastos - investimentos)
- `totals` - Totais por tipo (EARNING, EXPENSE, INVESTMENT)
- `categories` - Quebra por categoria (top 10)

---

## 🧪 Testes

Testes automatizados (node:test, sem precisar de banco):

```bash
npm test
```

---

## 📝 Scripts Disponíveis

- `npm run dev` - Inicia o servidor em modo de desenvolvimento
- `npm run migrations` - Executa as migrações do banco de dados
- `npm run postinstall` - Configura hooks do Husky

---

## 🔒 Segurança

- Senhas são hasheadas com bcrypt e nunca retornadas nas respostas
- Autenticação JWT; cada usuário só acessa os próprios dados
  (o `userId` da URL precisa ser o dono do token, senão 403)
- CORS restrito às origens de `CORS_ORIGINS`
- E-mail único no cadastro (sem diferenciar maiúsculas)
- Validação de entrada com validator
- Estrutura em camadas para separação de responsabilidades

---

## 📈 Melhorias Futuras

- Implementar autenticação JWT
- Adicionar testes unitários e de integração
- Implementar funcionalidades de transações financeiras
- Adicionar documentação com Swagger
- Implementar rate limiting e CORS
- Adicionar logging estruturado

---

## 👨‍💻 Autor

**Alfredo Corrêa Lima Junior (@prazerjuba | @oalfredojr)**

Desenvolvedor Full Stack em evolução 🔥

---

---

## 🚀 Deploy (Neon + Render/Railway + Vercel)

### 1. Banco de dados — Neon

1. Crie um projeto em https://neon.tech e um banco `financeapp`.
2. Copie a **connection string** (começa com `postgresql://...`).

### 2. API — Render (ou Railway)

1. Novo **Web Service** a partir deste repositório do GitHub.
2. Build command: `npm install` · Start command: `npm start`.
3. Variáveis de ambiente:
   - `DATABASE_URL` = connection string do Neon
   - `JWT_SECRET` = segredo forte (ex.: `openssl rand -hex 32`)
   - `CORS_ORIGINS` = URL do frontend na Vercel
     (ex.: `https://finance-dashboard-web.vercel.app`)
   - `PORT` é injetada automaticamente pela plataforma.
4. Rode as migrações uma vez (shell do serviço ou localmente com o
   mesmo `DATABASE_URL` no `.env`): `npm run migrations`.
5. Confira `https://<sua-api>/health` → `{"status":"OK"}`.

### 3. Frontend — Vercel

No repositório `finance-dashboard-web`: importe na Vercel e configure
`NEXT_PUBLIC_API_URL=https://<sua-api>/api`. Depois volte na API e
confirme que a origem da Vercel está em `CORS_ORIGINS`.
