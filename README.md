# Desafio Conector n8n - True Random Number Generator

Este projeto contém o código-fonte para um conector n8n personalizado (`n8n-nodes-random`) e a infraestrutura Docker (`n8n-infra`) para executá-lo.

O conector `Random` possui uma operação ("True Random Number Generator") que aceita um Mínimo e um Máximo e retorna um número aleatório real, buscando-o da API `random.org`.

## Pré-requisitos

* [Docker Desktop](https://www.docker.com/products/docker-desktop/)
* [Node.js (LTS)](https://nodejs.org/) (e `npm`)
* (Opcional: `git` para clonar o template)

## Como Instalar e Rodar

O projeto está dividido em duas pastas principais (assumindo que estão no mesmo diretório, como `Documentos/`):
* `desafio-n8n`: Contém a infraestrutura do Docker (`docker-compose.yml` e a pasta `custom-nodes`).
* `n8n-nodes-random`: Contém o código-fonte do conector (baseado no `n8n-nodes-starter`).

---

### 1. Subindo a Infraestrutura (Docker + n8n)

1.  Abra um terminal e navegue até a pasta da infraestrutura:
    ```bash
    cd desafio-n8n/n8n-infra
    ```
    *(Ajuste o caminho se o seu for diferente)*

2.  Suba os containers do n8n e do Postgres:
    ```bash
    docker-compose up -d
    ```
3.  Acesse `http://localhost:5678` no seu navegador e crie sua conta de administrador.

---

### 2. Instalando o Conector Personalizado

Este projeto usa o "método de cópia" (em vez de `npm link`) para garantir a compatibilidade com Docker no Windows, que pode ter problemas com atalhos (symlinks).

**2.1. Compile o Conector**

1.  Abra um **novo** terminal e navegue até a pasta do conector:
    ```bash
    cd n8n-nodes-random
    ```
    *(Ajuste o caminho se o seu for diferente)*

2.  Instale as dependências de desenvolvimento:
    ```bash
    npm install
    ```
3.  Compile o código TypeScript para JavaScript (isso cria uma pasta `dist`):
    ```bash
    npm run build
    ```

**2.2. Instale o Conector no n8n**

1.  No seu explorador de arquivos, copie a pasta `dist` e o arquivo `package.json` de `n8n-nodes-random/`.
2.  Cole ambos dentro da pasta `desafio-n8n/n8n-infra/custom-nodes/`. (Apague qualquer `dist` ou `node_modules` antigos que estiverem lá).
3.  Abra um terminal **dentro** da pasta `custom-nodes`:
    ```bash
    cd ../desafio-n8n/n8n-infra/custom-nodes 
    ```
4.  Instale as dependências de produção que o n8n precisa ler:
    ```bash
    npm install
    ```

**2.3. Reinicie o n8n (Método Garantido)**

1.  Volte para a pasta `n8n-infra`:
    ```bash
    cd ..
    ```
2.  **Pare e remova** os containers para limpar qualquer cache de nós:
    ```bash
    docker-compose down
    ```
3.  Suba os containers novamente:
    ```bash
    docker-compose up -d
    ```

---

### 3. Como Usar

1.  Aguarde um minuto para o n8n iniciar.
2.  Acesse `http://localhost:5678`.
3.  Crie um novo workflow, clique no `+` para adicionar um nó e procure por **"Random"**.
4.  Configure os campos "Min", "Max" e execute o nó para ver o número aleatório na saída.
