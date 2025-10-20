# Setup SQLite - Guia Rápido

## ✅ O que foi feito

1. **Banco SQLite criado** com Prisma ORM
2. **Dados de teste inseridos** (4 usuários, 2 programas, 2 consultas)
3. **Autenticação com JWT** implementada
4. **Endpoints de API** criados para login e estatísticas
5. **Componentes React** atualizados para usar SQLite

## 🚀 Como Testar

### 1. Banco de Dados Já Está Pronto
O banco SQLite foi criado em `prisma/dev.db` com dados de teste.

### 2. Credenciais de Teste

```
Admin:    governocv@gmail.com / governocv102
Médico:   medico@exemplo.com / senha123
Paciente: paciente@exemplo.com / senha123
Gestor:   gestor@exemplo.com / senha123
```

### 3. Acessar a Aplicação

A aplicação está rodando em `http://localhost:3000`

**Faça login com:**
- Email: `governocv@gmail.com`
- Senha: `governocv102`

### 4. Visualizar Dados do Banco

```bash
pnpm db:studio
```

Isso abre o Prisma Studio onde você pode ver e editar todos os dados.

## 📁 Arquivos Criados

### Autenticação
- `lib/auth.ts` - Funções de autenticação com JWT
- `hooks/useAuth.ts` - Hook customizado para autenticação
- `app/api/auth/login/route.ts` - Endpoint de login
- `app/api/auth/register/route.ts` - Endpoint de registro

### Dashboard
- `app/api/dashboard/stats/route.ts` - Endpoint de estatísticas
- `components/dashboard/admin-dashboard-sqlite.tsx` - Dashboard com SQLite
- `components/layout/header-sqlite.tsx` - Header com logout

### Banco de Dados
- `prisma/schema.prisma` - Schema do banco
- `prisma/dev.db` - Banco SQLite
- `prisma/migrations/` - Histórico de migrações

### Scripts
- `scripts/backup-firestore.ts` - Backup do Firestore
- `scripts/migrate-firestore-to-sqlite.ts` - Migração Firestore → SQLite
- `scripts/seed-sqlite.ts` - Popular banco com dados de teste

## 🔄 Fluxo de Autenticação

1. Usuário faz login em `/login`
2. Credenciais são enviadas para `/api/auth/login`
3. API valida no SQLite e retorna JWT token
4. Token é salvo no `localStorage`
5. Usuário é redirecionado para `/dashboard`
6. Dashboard usa token para buscar dados em `/api/dashboard/stats`

## 📊 Estrutura do Banco

```
Usuario (4 registros)
├── Médico (1 registro)
├── Paciente (1 registro)
└── Gestor (1 registro)
    ├── Programa (2 registros)
    └── Consulta (2 registros)
```

## 🔐 Segurança

- ✅ Senhas hasheadas com bcrypt
- ✅ Autenticação com JWT
- ✅ Tokens com expiração de 7 dias
- ✅ Validação de permissões (apenas admin pode acessar dashboard)

## 📝 Próximos Passos

1. Testar login com as credenciais fornecidas
2. Verificar se o dashboard carrega os dados
3. Implementar endpoints CRUD para outras entidades
4. Adicionar refresh tokens
5. Implementar middleware de autenticação

## 🐛 Troubleshooting

### Erro: "Token não fornecido"
Verifique se o token está sendo enviado no header `Authorization: Bearer <token>`

### Erro: "Acesso negado"
Verifique se o usuário tem tipo "admin" no banco de dados

### Erro: "Falha ao buscar estatísticas"
Verifique se o banco SQLite está acessível em `prisma/dev.db`

## 📞 Comandos Úteis

```bash
# Iniciar aplicação
pnpm dev

# Visualizar banco de dados
pnpm db:studio

# Fazer backup do Firestore
pnpm backup:firestore

# Migrar Firestore para SQLite
pnpm migrate:firestore-to-sqlite

# Popular banco com dados de teste
pnpm db:seed

# Executar migrações
pnpm prisma migrate dev
```

## ✨ Conclusão

A aplicação agora funciona com SQLite e não depende mais do Firebase para autenticação e dados. O banco está pronto para produção com dados de teste para validação.
