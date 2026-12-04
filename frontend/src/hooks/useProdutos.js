import { useEffect, useState } from 'react';
import { api, mensagemDeErro } from '../services/api';

// Busca produtos ativos (com atraso de 300 ms para não consultar a cada tecla).
export function useProdutos(busca) {
  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    let ativo = true;
    setCarregando(true);
    const temporizador = setTimeout(async () => {
      try {
        const { data } = await api.get('/produtos', {
          params: { busca: busca || undefined, limit: 100 },
        });
        if (ativo) {
          setProdutos(data.itens);
          setErro('');
        }
      } catch (e) {
        if (ativo) setErro(mensagemDeErro(e));
      } finally {
        if (ativo) setCarregando(false);
      }
    }, 300);
    return () => {
      ativo = false;
      clearTimeout(temporizador);
    };
  }, [busca, versao]);

  return { produtos, carregando, erro, recarregar: () => setVersao((v) => v + 1) };
}
