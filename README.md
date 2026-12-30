# 📺 Streaming Desenhos Antigos 2

Plataforma Full Stack dedicada à catalogação e visualização de desenhos animados clássicos. Um ambiente inspirado nos serviços modernos de streaming, desenvolvido para reunir grandes clássicos da animação em um só lugar.

🌐 **Demonstração:** https://streaming-desenhos-antigos-2.vercel.app/

## ✨ Sobre o projeto

O Streaming Desenhos Antigos 2 é uma aplicação web que permite explorar um catálogo de desenhos clássicos, consultar informações sobre suas produções e acessar conteúdos por meio de autenticação.

O projeto conta com uma interface moderna, organização por estúdios e criadores, painel administrativo e integração com banco de dados PostgreSQL.

## 🚀 Funcionalidades

- Catálogo público de desenhos animados.
- Organização de desenhos por estúdios e criadores.
- Pesquisa de títulos.
- Página de detalhes dos desenhos.
- Exibição de capas e informações.
- Autenticação de usuários.
- Área de assinante.
- Controle de acesso à reprodução de vídeos.
- Painel administrativo.
- Cadastro e edição de desenhos.
- Gerenciamento de informações relacionadas a estúdios e criadores.
- Integração com banco de dados PostgreSQL.

## 🛠️ Tecnologias utilizadas

| Tecnologia | Aplicação |
|---|---|
| Next.js | Framework da aplicação |
| React | Interface de usuário |
| TypeScript | Tipagem e desenvolvimento |
| Prisma ORM | Comunicação com o banco |
| PostgreSQL | Banco de dados |
| JWT (Jose) | Autenticação |
| bcryptjs | Proteção de senhas |
| CSS | Estilização |
| Vercel | Hospedagem e publicação |

## 🔐 Acesso para demonstração

A aplicação disponibiliza uma conta de demonstração para conhecer a área de usuário.

- **Usuário:** `usuario`
- **Senha:** `123456`

As credenciais são destinadas exclusivamente à demonstração.

## 🖥️ Executar localmente

### Pré-requisitos

- Node.js
- npm
- Banco de dados PostgreSQL

### 1. Clonar o repositório

```bash
git clone https://github.com/awaldige/streaming-desenhos-antigos-2.git
```

### 2. Entrar na pasta

```bash
cd streaming-desenhos-antigos-2
```

### 3. Instalar as dependências

```bash
npm install
```

### 4. Configurar as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
DATABASE_URL="sua_url_de_conexao_postgresql"
AUTH_SECRET="sua_chave_secreta"
```

Configure os valores de acordo com seu ambiente PostgreSQL. Nunca publique credenciais reais no GitHub.

### 5. Gerar o Prisma Client

```bash
npx prisma generate
```

### 6. Iniciar o projeto

```bash
npm run dev
```

A aplicação estará disponível em:

http://localhost:3000

## ☁️ Deploy

O projeto está publicado na Vercel e utiliza PostgreSQL hospedado na Aiven.

**Acessar aplicação:**  
https://streaming-desenhos-antigos-2.vercel.app/

## 📂 Repositório

https://github.com/awaldige/streaming-desenhos-antigos-2

## 👨‍💻 Desenvolvimento

Projeto desenvolvido por **AW Technology**, com foco em desenvolvimento Full Stack, organização de dados, autenticação e criação de aplicações web modernas.

---

**Streaming Desenhos Antigos 2** — Uma viagem pela história dos desenhos animados.