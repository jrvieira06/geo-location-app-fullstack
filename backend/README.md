# Backend - Geo App

Backend simples em Node.js + Express + Mongoose.

## Requisitos

- Node.js 18+
- MongoDB rodando localmente (ou string de conexão em nuvem)

## Passos

```bash
cd backend
cp .env.example .env   # opcional: ajuste MONGO_URI e PORT se quiser
npm install
npm run dev            # ou npm start
```

A API ficará disponível em `http://localhost:3000` (ou na porta configurada).

### Rotas

- `GET /` - Healthcheck
- `GET /api/places` - Lista todos os registros
- `POST /api/places` - Cria um novo registro

Corpo esperado no `POST /api/places`:

```json
{
  "title": "Título",
  "description": "Descrição",
  "laboratory": "Laboratório X",
  "latitude": -8.05,
  "longitude": -34.9,
  "photo": "data:image/jpeg;base64,...."  // opcional: pode enviar data URI (será salva no servidor) ou uma URL pública
}
```

### Upload de imagens

Ao enviar `photo` como uma data URI (por exemplo `data:image/jpeg;base64,....`), o backend irá decodificar a imagem e salvá-la em `backend/uploads/`, expondo-a em `/uploads/<arquivo>`.

Exemplo de resposta após criar um registro com foto:

```json
{
  "_id": "...",
  "title": "...",
  "photo": "http://SEU_IP:3000/uploads/169...jpg",
  "createdAt": "..."
}
```

Se preferir armazenar imagens em um serviço externo (Cloudinary, S3, etc.), podemos integrar isso posteriormente — por ora, o salvamento local permite rodar o projeto sem serviços adicionais.

### MongoDB Atlas

1. Crie uma conta no MongoDB Atlas e crie um cluster gratuito.
2. Crie um usuário de banco e copie a string de conexão (connection string).
3. Copie `.env.example` para `.env` e atualize `MONGO_URI` com a string do Atlas.

```bash
cd backend
copy .env.example .env
# edite .env e cole a string do Atlas em MONGO_URI
npm install
npm run dev
```
