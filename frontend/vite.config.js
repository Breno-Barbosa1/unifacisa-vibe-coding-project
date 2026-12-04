import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// A porta 5173 precisa coincidir com FRONTEND_URL do backend (CORS).
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
});
