# Projeto de Dashboard de Pedidos

Este é um projeto full-stack com um backend em Node.js/Express e um frontend em Angular/TypeScript.

## Pré-requisitos

Antes de começar, você precisa ter os seguintes softwares instalados na sua máquina:
*   [Node.js](https://nodejs.org/) (que inclui o `npm`)
*   [MongoDB](https://www.mongodb.com/try/download/community) (é necessário que o serviço do MongoDB esteja em execução)

---

## Passo a Passo para Rodar Localmente

Para rodar a aplicação, você precisará de **dois terminais** abertos simultaneamente, um para o backend e um para o frontend.

### 1. Backend

**No primeiro terminal:**

1.  **Navegue até a pasta do backend:**
    ```bash
    cd backend
    ```

2.  **Crie o arquivo de ambiente:**
    Crie um arquivo chamado `.env` na pasta `backend` com o seguinte conteúdo:
    ```ini
    PORT=3000
    DATABASE_URL=mongodb://localhost:27017/order_management
    ```

3.  **Instale as dependências:**
    ```bash
    npm install
    ```

4.  **Inicie o servidor backend:**
    ```bash
    npm start
    ```
    O terminal deverá mostrar uma mensagem confirmando que o servidor está rodando na porta 3000 e conectado ao MongoDB. Deixe este terminal aberto.

---

### 2. Frontend

**No segundo terminal:**

1.  **Navegue até a pasta do frontend:**
    ```bash
    cd frontend
    ```

2.  **Instale as dependências:**
    *Se você encontrar erros aqui (como `ENOLOCK`), use o comando alternativo.*
    ```bash
    npm install
    ```
    *Comando alternativo em caso de erro:*
    ```bash
    npm install --no-audit
    ```

3.  **Inicie o servidor de desenvolvimento do frontend:**
    ```bash
    npm start
    ```
    O terminal deverá compilar a aplicação e informar que ela está disponível em `http://localhost:4200`.

---

### 3. Acessando a Aplicação

Abra seu navegador e acesse a seguinte URL:

&gt; **http://localhost:4200**

Você deverá ver a interface do sistema de pedidos.
