# Guia de Migração: Firebase → SQLite

## 📋 Visão Geral

Este guia descreve como fazer backup do Firestore e migrar todos os dados para SQLite, permitindo que a aplicação funcione de forma independente do Firebase.

## 🔧 Pré-requisitos

- Node.js 18+
- pnpm instalado
- Arquivo `.env` configurado com `DATABASE_URL` e `JWT_SECRET`

## 📦 Arquivos Criados

### Scripts
- `scripts/backup-firestore.ts` - Faz backup de todas as coleções do Firestore em JSON
- `scripts/migrate-firestore-to-sqlite.ts` - Migra dados do Firestore para SQLite

### Banco de Dados
- `prisma/schema.prisma` - Schema do SQLite com todas as tabelas
- `prisma/dev.db` - Banco de dados SQLite (criado automaticamente)

### Autenticação
- `lib/auth.ts` - Funções de autenticação com JWT
- `app/api/auth/login/route.ts` - Endpoint de login com SQLite
- `app/api/auth/register/route.ts` - Endpoint de registro com SQLite

## 🚀 Passo a Passo

### 1. Fazer Backup do Firestore

```bash
pnpm backup:firestore
```

Isso vai:
- Conectar ao Firestore usando os credenciais configurados
- Exportar todas as coleções (usuarios, medicos, pacientes, gestores, programas, consultas)
- Salvar em `backups/firestore-backup-TIMESTAMP.json`

### 2. Migrar Dados para SQLite

```bash
pnpm migrate:firestore-to-sqlite
```

Isso vai:
- Ler os dados do Firestore
- Criar usuários com senhas hasheadas
- Migrar todas as relações
- Salvar tudo no SQLite

**Nota:** Se você já tem um backup JSON, você pode modificar o script para ler do arquivo em vez do Firestore.

### 3. Verificar os Dados

```bash
pnpm db:studio
```

Isso abre o Prisma Studio onde você pode visualizar e editar os dados do SQLite.

## 🔐 Autenticação

### Login com SQLite

**Endpoint:** `POST /api/auth/login`

```json
{
  "email": "usuario@exemplo.com",
  "password": "senha123"
}
```

**Resposta:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "usuario": {
    "id": "user_123",
    "email": "usuario@exemplo.com",
    "nome": "Nome do Usuário",
    "tipo": "admin"
  }
}
```

### Registrar Novo Usuário

**Endpoint:** `POST /api/auth/register`

```json
{
  "email": "novo@exemplo.com",
  "password": "senha123",
  "nome": "Novo Usuário",
  "tipo": "user"
}
```

## 📊 Schema do Banco de Dados

### Tabelas Principais

- **Usuario** - Usuários do sistema (admin, medico, paciente, gestor)
- **Medico** - Dados específicos de médicos
- **Paciente** - Dados específicos de pacientes
- **Gestor** - Dados específicos de gestores
- **Programa** - Programas de telemedicina
- **Consulta** - Consultas realizadas
- **BackupLog** - Log de backups realizados

## 🔄 Fluxo de Dados

```
Firestore
    ↓
backup:firestore (JSON)
    ↓
migrate:firestore-to-sqlite
    ↓
SQLite (dev.db)
    ↓
Aplicação Next.js
```

## ⚠️ Considerações Importantes

1. **Senhas:** As senhas do Firestore serão hasheadas com bcrypt ao migrar
2. **UIDs:** Os UIDs do Firestore serão preservados para rastreabilidade
3. **Timestamps:** As datas serão convertidas para o formato SQLite
4. **Backup:** Sempre faça backup antes de migrar
5. **Testes:** Teste a migração em um ambiente de desenvolvimento primeiro

## 🐛 Troubleshooting

### Erro: "DATABASE_URL not found"
Verifique se o arquivo `.env` existe e contém `DATABASE_URL`.

### Erro: "Firestore connection failed"
Verifique se os credenciais do Firebase estão corretos em `lib/firestore-server.ts`.

### Erro: "Email already exists"
O usuário já foi migrado. Você pode deletar o banco e fazer a migração novamente.

## 📝 Próximos Passos

1. Atualizar componentes React para usar os novos endpoints de autenticação
2. Implementar refresh tokens
3. Adicionar middleware de autenticação
4. Criar endpoints CRUD para todas as entidades
5. Implementar backup automático periódico

## 📞 Suporte

Para mais informações sobre Prisma, visite: https://www.prisma.io/docs/
