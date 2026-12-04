import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api, mensagemDeErro } from '../services/api';

const numero = (valor) => Number(String(valor).replace(',', '.'));

export default function ProdutoForm() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const editando = Boolean(id);
  // A API não tem busca por id: a listagem envia o produto pelo estado da navegação.
  const inicial = state?.produto;

  const [categorias, setCategorias] = useState([]);
  const [form, setForm] = useState({
    nome: inicial?.nome ?? '',
    categoriaId: inicial?.categoriaId ?? '',
    precoCusto: inicial?.precoCusto ?? '',
    precoVenda: inicial?.precoVenda ?? '',
    quantidade: inicial?.quantidade ?? 0,
    estoqueMinimo: inicial?.estoqueMinimo ?? 0,
  });
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    api
      .get('/categorias')
      .then(({ data }) => setCategorias(data))
      .catch((e) => setErro(mensagemDeErro(e)));
  }, []);

  if (editando && !inicial) return <Navigate to="/produtos" replace />;

  const muda = (campo) => (e) => setForm({ ...form, [campo]: e.target.value });

  async function enviar(evento) {
    evento.preventDefault();
    setErro('');

    const dados = {
      nome: form.nome.trim(),
      categoriaId: form.categoriaId ? Number(form.categoriaId) : null,
      precoCusto: numero(form.precoCusto),
      precoVenda: numero(form.precoVenda),
      estoqueMinimo: Number(form.estoqueMinimo),
    };
    const quantidade = Number(form.quantidade);

    if (!dados.nome) return setErro('Informe o nome do produto.');
    if (form.precoCusto === '' || Number.isNaN(dados.precoCusto) || dados.precoCusto < 0) {
      return setErro('Informe um preço de custo válido (não pode ser negativo).');
    }
    if (form.precoVenda === '' || Number.isNaN(dados.precoVenda) || dados.precoVenda < 0) {
      return setErro('O preço de venda não pode ser negativo.'); // RN02
    }
    if (!Number.isInteger(dados.estoqueMinimo) || dados.estoqueMinimo < 0) {
      return setErro('O estoque mínimo deve ser um número inteiro maior ou igual a zero.');
    }
    if (!editando && (!Number.isInteger(quantidade) || quantidade < 0)) {
      return setErro('A quantidade deve ser um número inteiro maior ou igual a zero.');
    }

    setEnviando(true);
    try {
      if (editando) {
        // A quantidade só muda por entrada de estoque ou venda, para manter o histórico correto.
        await api.put(`/produtos/${id}`, dados);
      } else {
        await api.post('/produtos', { ...dados, quantidade });
      }
      navigate('/produtos', { replace: true });
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-gray-900">
        {editando ? 'Editar produto' : 'Novo produto'}
      </h1>
      <form onSubmit={enviar} className="cartao space-y-4">
        <div>
          <label htmlFor="nome" className="rotulo">Nome do produto</label>
          <input id="nome" className="campo" value={form.nome} onChange={muda('nome')} maxLength={120} required />
        </div>

        <div>
          <label htmlFor="categoria" className="rotulo">Categoria</label>
          <select id="categoria" className="campo" value={form.categoriaId} onChange={muda('categoriaId')}>
            <option value="">Sem categoria</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>{c.nome}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="custo" className="rotulo">Preço de custo</label>
            <input id="custo" type="number" step="0.01" min="0" inputMode="decimal" className="campo" value={form.precoCusto} onChange={muda('precoCusto')} required />
          </div>
          <div>
            <label htmlFor="venda" className="rotulo">Preço de venda</label>
            <input id="venda" type="number" step="0.01" min="0" inputMode="decimal" className="campo" value={form.precoVenda} onChange={muda('precoVenda')} required />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="quantidade" className="rotulo">Quantidade</label>
            <input id="quantidade" type="number" step="1" min="0" className="campo" value={form.quantidade} onChange={muda('quantidade')} disabled={editando} />
            {editando && (
              <p className="mt-1 text-xs text-gray-500">Para alterar, use Entrada de estoque.</p>
            )}
          </div>
          <div>
            <label htmlFor="minimo" className="rotulo">Estoque mínimo</label>
            <input id="minimo" type="number" step="1" min="0" className="campo" value={form.estoqueMinimo} onChange={muda('estoqueMinimo')} />
          </div>
        </div>

        {erro && <p className="msg-erro" role="alert">{erro}</p>}

        <div className="flex gap-3">
          <Link to="/produtos" className="btn-secundario flex-1">Cancelar</Link>
          <button type="submit" className="btn-primario flex-1" disabled={enviando}>
            {enviando ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </form>
    </div>
  );
}
