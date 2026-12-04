# EstoqueFácil - Frontend

Aplicação web responsiva (React 18, Vite 5, React Router, Tailwind CSS e Axios) que consome a API do backend.

## Como rodar

Com o backend em execução (`http://localhost:3000`):

```bash
cd frontend
cp .env.example .env      # Windows (cmd): copy .env.example .env
npm install
npm run dev               # http://localhost:5173
```

O `FRONTEND_URL` do `backend/.env` deve ser `http://localhost:5173` (CORS).

## Telas

| Rota | Tela | Perfil |
|---|---|---|
| `/login` | Login | público |
| `/` | Painel (atalhos e alerta de estoque baixo) | dono, atendente |
| `/produtos` | Lista e busca de produtos, etiqueta "baixo" | dono, atendente |
| `/produtos/novo`, `/produtos/:id/editar` | Cadastro e edição | dono |
| `/estoque/entrada` | Entrada de estoque | dono |
| `/vender` | Nova venda | dono, atendente |

## Decisões

- A sessão (token JWT) fica no `localStorage`; token expirado leva de volta ao login.
- O controle de perfil no frontend só esconde telas; a segurança real está no backend.
- Na edição de produto a quantidade fica bloqueada: ela só muda por entrada de estoque ou venda, preservando o histórico.
- O alerta de estoque baixo do painel é exclusivo do dono, como a rota da API. Na lista de produtos, ambos os perfis veem a etiqueta "baixo".
- Há manifest para instalação como PWA, mas não há service worker (sem funcionamento offline, fora do MVP).

## Scripts

`npm run dev`, `npm run build`, `npm run lint`, `npm run format`.
