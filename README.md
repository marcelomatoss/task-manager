# Task Manager - Guia unico

Aplicacao full stack (Next.js + MySQL) para gerenciamento de tarefas com autenticacao JWT. Este README unico traz instalacao, execucao, testes e referencia da API.

## Visao geral
- Frontend: Next.js 15, React 18, TypeScript, Tailwind CSS
- Backend: Next.js API Routes, MySQL 8, JWT, bcrypt, Zod
- Testes: Jest + Supertest

## Requisitos
- Node.js 18+ e npm 9+
- MySQL 8 rodando localmente (porta 3306 por padrao)
- Permissao para criar banco/tabelas e editar `.env`

## Setup rapido
1) Instale as dependencias
```bash
npm install
```

2) Crie o arquivo `.env` a partir do modelo e ajuste credenciais/segredo
```bash
copy .env.example .env   # Windows
# ou: cp .env.example .env
```
Preencha:
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=sua_senha_aqui
DB_NAME=task_manager
JWT_SECRET=altere_para_um_seguro
NODE_ENV=development
```

3) Prepare o banco (MySQL deve estar rodando)
```bash
npm run setup-db    # cria banco e tabelas users/tasks conforme .env
# se ja existir banco e quiser apenas garantir as tabelas:
npm run init-db
```

4) Rode a aplicacao
```bash
npm run dev
```
Acesse http://localhost:3000

5) Testes automatizados (Jest + Supertest)
```bash
npm test
```
Certifique-se de que o MySQL esta ativo e o `.env` preenchido.

## Comandos uteis
- `npm run dev` - servidor de desenvolvimento
- `npm run build` / `npm start` - build e start para producao
- `npm run setup-db` - cria banco e tabelas conforme .env
- `npm run init-db` - garante apenas as tabelas
- `npm test` - testes com cobertura
- `npm run test:watch` - testes em modo watch

## Referencia da API
Base URL: `http://localhost:3000`
Autenticacao: header `Authorization: Bearer <token>` (obrigatorio para rotas de tarefas).

### Autenticacao
**POST /api/auth/register**
- Body: `{ "name": "John Doe", "email": "john@example.com", "password": "minimo8" }`
- Sucesso (201): retorna `message` e `user` (id, name, email).

**POST /api/auth/login**
- Body: `{ "email": "john@example.com", "password": "minimo8" }`
- Sucesso (200): retorna `token` e `user`.

### Tarefas (token obrigatorio)
**GET /api/tasks**
- Query opcional `status` (`pending`, `in_progress`, `completed`).
- Sucesso (200): `{ "tasks": [...] }` apenas do usuario logado.

**POST /api/tasks**
- Body: `{ "title": "Minha tarefa", "description": "opcional", "status": "pending" }`
- Regras: `title` obrigatorio (1-255), `status` opcional.
- Sucesso (201): `{ "task": {...} }`.

**PUT /api/tasks/:id**
- Body opcional com `title`, `description`, `status` (pelo menos um campo).
- Sucesso (200): `{ "task": {...} }`.

**DELETE /api/tasks/:id**
- Sucesso (200): `{ "message": "Task deleted successfully" }`.

### Exemplos com curl
Registrar:
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane","email":"jane@example.com","password":"senha1234"}'
```
Login:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jane@example.com","password":"senha1234"}'
```
Listar tarefas:
```bash
curl -X GET http://localhost:3000/api/tasks \
  -H "Authorization: Bearer SEU_TOKEN"
```
Criar tarefa:
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Authorization: Bearer SEU_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Docs","description":"Escrever README"}'
```
Atualizar tarefa:
```bash
curl -X PUT http://localhost:3000/api/tasks/1 \
  -H "Authorization: Bearer SEU_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"completed"}'
```
Deletar tarefa:
```bash
curl -X DELETE http://localhost:3000/api/tasks/1 \
  -H "Authorization: Bearer SEU_TOKEN"
```

## Problemas comuns
- **Falha na conexao com MySQL**: verifique servico rodando (Services/XAMPP) e credenciais; tente `DB_HOST=127.0.0.1`.
- **Acesso negado**: usuario/senha no `.env` incorretos ou sem permissao para criar banco/tabelas.
- **Porta 3000 em uso**: `set PORT=3001 && npm run dev` (Windows) ou `PORT=3001 npm run dev`.

## Resumo rapido
1) `npm install`
2) configurar `.env`
3) `npm run setup-db`
4) `npm run dev`
5) `npm test` (opcional para validar)
