# Sistema de Gestão de Clientes

## 🚀 Apresentação

Sistema de Gestão de Clientes é uma aplicação desenvolvida para empresas que precisam gerenciar informações de clientes de forma eficiente. O sistema permite o cadastro, edição e visualização de informações dos clientes, além de gerar relatórios detalhados.

A aplicação foi construída com foco em escalabilidade, manutenibilidade e qualidade de código, utilizando uma arquitetura robusta com Firebase no backend.

## ✨ Principais Funcionalidades

- **Gestão de Usuários:** Cadastro, edição, desativação e controle de acesso por papéis (Administrador, Gerente, Financeiro).
- **Gestão de Clientes:** CRUD completo de clientes.
- **Trilha de Auditoria:** Sistema de histórico completo para todas as alterações em dados de clientes, garantindo rastreabilidade e segurança.
- **Prevenção de Duplicidade:** Mecanismo robusto com transações atômicas para evitar o cadastro de clientes com o mesmo CPF.
- **Geração de Relatórios:** Funcionalidade para extrair relatórios detalhados.

## 🛠️ Stack de Tecnologias

### Frontend

- **React 18**: Biblioteca para construção da interface de usuário
- **Vite**: Build tool moderna e rápida para desenvolvimento
- **TypeScript**: Superset do JavaScript com tipagem estática
- **Tailwind CSS**: Framework CSS utilitário para estilização
- **shadcn/ui**: Biblioteca de componentes React moderna e acessível
- **Lucide React**: Ícones SVG otimizados para React

### Backend & Infraestrutura

- **Firebase Authentication**: Sistema de autenticação seguro e escalável
- **Firestore**: Banco de dados NoSQL em tempo real
- **Firebase Storage**: Armazenamento de arquivos na nuvem
- **Firebase Security Rules**: Regras de segurança no lado servidor

### Ferramentas de Desenvolvimento

- **ESLint**: Linting de código para manter qualidade e consistência
- **TypeScript Strict Mode**: Tipagem rigorosa para maior confiabilidade
- **Vite Dev Server**: Servidor de desenvolvimento com Hot Module Replacement
- **Git**: Controle de versão distribuído

### Bibliotecas Adicionais

- **date-fns**: Manipulação de datas
- **React Hook Form**: Gerenciamento de formulários eficiente
- **Zod**: Validação de esquemas TypeScript-first
- **jsPDF**: Geração de documentos PDF
- **ExcelJS**: Geração de planilhas Excel

## 📂 Arquitetura e Estrutura do Projeto

O projeto segue uma arquitetura componentizada e com separação de responsabilidades, facilitando a manutenção e a escalabilidade.

### 🏗️ Estrutura de Pastas

```
src/
├── components/           # Componentes React reutilizáveis
│   ├── Auth/            # Componentes de autenticação e autorização
│   │   ├── change-password-form.tsx
│   │   ├── first-login-check.tsx
│   │   ├── forgot-password-modal.tsx
│   │   ├── protected-route.tsx
│   │   └── role-guard.tsx
│   ├── Calculations/    # Componentes para cálculos financeiros
│   │   └── lucro-calculator.tsx
│   ├── Contents/        # Componentes de exibição de conteúdo
│   │   ├── cliente-details.tsx
│   │   ├── comprovantes-view.tsx
│   │   ├── download-file-popover.tsx
│   │   ├── lucro-resultado.tsx
│   │   ├── user-creation-warning.tsx
│   │   ├── user-info.tsx
│   │   └── user-management.tsx
│   ├── Forms/           # Formulários para entrada de dados
│   │   ├── cliente-form.tsx
│   │   ├── custos-processo-form.tsx
│   │   ├── custos-venda-form.tsx
│   │   ├── edit-cliente-modal.tsx
│   │   └── user-form.tsx
│   ├── Headers/         # Componentes de cabeçalho
│   │   └── header.tsx
│   ├── Inputs/          # Componentes de entrada personalizados
│   │   └── input-custos-tab.tsx
│   ├── Tabs/            # Componentes de navegação por abas
│   │   └── TabsTriggers/
│   └── ui/              # Componentes base do shadcn/ui
│       ├── alert-dialog.tsx
│       ├── alert.tsx
│       ├── badge.tsx
│       ├── button.tsx
│       ├── card.tsx
│       ├── dialog.tsx
│       ├── input.tsx
│       ├── label.tsx
│       ├── popover.tsx
│       ├── scroll-to-top-button.tsx
│       ├── separator.tsx
│       └── tabs.tsx
├── contexts/            # Gerenciamento de estado global
│   ├── alert-context.tsx
│   ├── auth-context.tsx
│   ├── authenticated-providers.tsx
│   ├── cliente-context.tsx
│   ├── form-cadastro-context.tsx
│   ├── index.tsx
│   └── user-management-context.tsx
├── hooks/               # Hooks customizados
│   └── useAsyncState.ts
├── lib/                 # Utilitários e configurações
│   ├── formatters.ts
│   ├── utils.ts
│   ├── excel/           # Geração de planilhas Excel
│   │   ├── ExcelGenerator.ts
│   │   ├── index.ts
│   │   ├── types.ts
│   │   └── utils.ts
│   └── pdf/             # Geração de relatórios PDF
│       ├── index.ts
│       ├── PDFGenerator.tsx
│       ├── styles.ts
│       ├── types.ts
│       ├── utils.ts
│       ├── components/
│       │   ├── ClientDetails.tsx
│       │   ├── ClientHistory.tsx
│       │   ├── CostsSection.tsx
│       │   ├── ExecutiveSummary.tsx
│       │   └── PDFHeader.tsx
│       └── templates/
├── screens/             # Telas principais da aplicação
│   ├── home.tsx
│   ├── login.tsx
│   └── tabs/
│       ├── adminPanel.tsx
│       ├── clientCreate.tsx
│       ├── clientList.tsx
│       └── dashboard.tsx
├── services/            # Camada de serviços (Firebase)
│   ├── cleanup-duplicates.ts
│   ├── firebase-admin-helper.ts
│   ├── firebase-auth.ts
│   ├── firebase-clientes.ts
│   ├── firebase-comprovantes.ts
│   ├── firebase-users.ts
│   └── index.ts
├── types/               # Definições de tipos TypeScript
│   ├── auth.ts
│   └── cliente.ts
└── utils/               # Funções utilitárias
    └── create-user-helper.ts
```

### 🔧 Componentes Principais

#### **Autenticação (`components/Auth/`)**

- `protected-route.tsx`: Protege rotas que requerem autenticação
- `role-guard.tsx`: Controla acesso baseado em papéis de usuário
- `change-password-form.tsx`: Formulário para alteração de senha
- `first-login-check.tsx`: Verificação de primeiro login
- `forgot-password-modal.tsx`: Modal para recuperação de senha

#### **Contextos (`contexts/`)**

- `auth-context.tsx`: Gerencia estado de autenticação global
- `cliente-context.tsx`: Gerencia estado dos dados de clientes
- `user-management-context.tsx`: Gerencia operações de usuários
- `form-cadastro-context.tsx`: Estado compartilhado de formulários
- `alert-context.tsx`: Sistema de notificações globais

#### **Serviços (`services/`)**

- `firebase-auth.ts`: Operações de autenticação
- `firebase-clientes.ts`: CRUD de clientes no Firestore
- `firebase-users.ts`: Gerenciamento de usuários
- `firebase-comprovantes.ts`: Upload e gerenciamento de arquivos
- `cleanup-duplicates.ts`: Utilitário para limpeza de dados duplicados

#### **Geração de Relatórios (`lib/`)**

- `lib/pdf/`: Sistema completo de geração de PDFs com componentes reutilizáveis
- `lib/excel/`: Geração de planilhas Excel para exportação de dados

### 🎯 Padrões de Arquitetura

- **Separação de Responsabilidades**: Cada pasta tem uma responsabilidade específica
- **Composição de Componentes**: Componentes pequenos e focados que podem ser combinados
- **Estado Global Controlado**: Uso de Context API para estado que precisa ser compartilhado
- **Tipagem Forte**: TypeScript em modo strict para maior confiabilidade
- **Camada de Serviços**: Abstração das operações do Firebase para facilitar testes e manutenção

## 📜 Scripts Disponíveis

### Desenvolvimento

```bash
npm run dev          # Inicia o servidor de desenvolvimento
npm run build        # Compila o projeto para produção
npm run preview      # Preview da build de produção
npm run lint         # Executa o linter ESLint
```

### Comandos Úteis

#### Desenvolvimento Local

```bash
# Instalar dependências
npm install

# Rodar em modo desenvolvimento com hot reload
npm run dev

# Verificar erros de linting
npm run lint

# Gerar build de produção
npm run build

# Testar build localmente
npm run preview
```

#### Git Workflow

```bash
# Verificar status atual
git status

# Adicionar alterações
git add .

# Commit com mensagem descritiva
git commit -m "feat: adicionar nova funcionalidade"

# Enviar para repositório remoto
git push origin nome-da-branch
```

## 🏁 Como Começar

Siga os passos abaixo para clonar o repositório, configurar e rodar o sistema em sua máquina:

### Pré-requisitos

- Node.js (versão 22.15 ou superior)
- npm (ou outro gerenciador de pacotes como pnpm/yarn)

### Passos

1. **Clone o repositório:**

   ```bash
   git clone https://github.com/seu-usuario/sistema-gestao-clientes
   cd sistema-gestao-clientes
   ```

2. **Instale as dependências:**

   ```bash
   npm install
   ```

3. **Configure as Variáveis de Ambiente:**

   Crie um arquivo `.env.local` na raiz do projeto e adicione as credenciais do seu projeto Firebase:

   ```env
   VITE_FIREBASE_API_KEY=sua_api_key
   VITE_FIREBASE_AUTH_DOMAIN=seu_projeto.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=seu_projeto_id
   VITE_FIREBASE_STORAGE_BUCKET=seu_projeto.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
   VITE_FIREBASE_APP_ID=1:123456789:web:abcdef
   VITE_FIREBASE_MEASUREMENT_ID=G-ABCDEFG
   ```

4. **Execute o projeto em modo de desenvolvimento:**

   ```bash
   npm run dev
   ```

5. **Acesse o sistema:**

   Abra o navegador e acesse o endereço `http://localhost:5173/`.

## 🔐 Funcionalidades Técnicas

### Segurança

- **Autenticação Firebase**: Sistema robusto de login e controle de sessão
- **Controle de Acesso por Papéis**: Diferentes níveis de permissão (Admin, Gerente, Financeiro)
- **Proteção de Rotas**: Componentes que garantem acesso apenas a usuários autenticados
- **Regras de Segurança Firestore**: Validação no lado servidor

### Performance

- **Lazy Loading**: Carregamento otimizado de componentes
- **Tipagem Estática**: TypeScript em modo strict para detecção precoce de erros
- **Build Otimizada**: Vite para bundling rápido e eficiente
- **Hot Module Replacement**: Desenvolvimento ágil com atualizações instantâneas

### Auditoria e Rastreabilidade

- **Histórico de Alterações**: Trilha completa de modificações em dados de clientes
- **Prevenção de Duplicatas**: Sistema de validação para evitar CPFs duplicados
- **Logs de Sistema**: Monitoramento de operações críticas

### Geração de Documentos

- **Relatórios PDF**: Sistema modular para criação de relatórios personalizados
- **Exportação Excel**: Funcionalidade para extrair dados em planilhas
- **Templates Reutilizáveis**: Componentes para diferentes tipos de documento

## 🤝 Contribuição

### Padrões de Desenvolvimento

#### Commits

Utilizamos [Conventional Commits](https://www.conventionalcommits.org/) para padronizar mensagens:

```bash
feat: adicionar nova funcionalidade
fix: corrigir bug específico
docs: atualizar documentação
style: alterações de formatação
refactor: refatoração de código
test: adicionar ou modificar testes
chore: tarefas de manutenção
```

#### Branches

- `main`: Branch principal com código estável
- `dev`: Branch de desenvolvimento
- `feature/nome-da-feature`: Novas funcionalidades
- `fix/nome-do-bug`: Correções de bugs
- `hotfix/nome-do-hotfix`: Correções urgentes em produção

#### Pull Requests

1. Crie uma branch a partir de `dev`
2. Implemente suas alterações
3. Execute `npm run lint` para verificar qualidade do código
4. Teste suas alterações localmente
5. Abra um Pull Request para `dev` com descrição detalhada

### Guias de Estilo

#### TypeScript

- Use tipagem explícita sempre que possível
- Evite `any`, prefira `unknown` quando necessário
- Crie interfaces para objetos complexos
- Use enums para constantes relacionadas

#### React

- Componentes funcionais com hooks
- Evite inline styles, use classes CSS ou styled-components
- Props bem tipadas com interfaces
- Uso consistente de Context API para estado global

#### Estrutura de Arquivos

- Um componente por arquivo
- Nomes de arquivos em kebab-case
- Organize imports: externos, internos, relativos
- Exporte componentes no final do arquivo

---

**Desenvolvido com ❤️ para facilitar a gestão de clientes**
