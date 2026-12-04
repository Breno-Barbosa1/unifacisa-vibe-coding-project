import axios from 'axios';

export const TOKEN_KEY = 'estoquefacil_token';
export const USER_KEY = 'estoquefacil_usuario';

export const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api`,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Token expirado ou inválido: limpa a sessão e volta para o login.
api.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    const ehLogin = erro.config?.url?.includes('/auth/login');
    if (erro.response?.status === 401 && !ehLogin) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.location.assign('/login');
    }
    return Promise.reject(erro);
  },
);

// Extrai a mensagem do formato padrão de erro da API: { erro: { codigo, mensagem, detalhes } }.
export function mensagemDeErro(erro) {
  const corpo = erro.response?.data?.erro;
  if (!corpo) return 'Não foi possível conectar ao servidor.';
  if (corpo.detalhes?.length) return corpo.detalhes.map((d) => d.mensagem).join(' ');
  return corpo.mensagem;
}
