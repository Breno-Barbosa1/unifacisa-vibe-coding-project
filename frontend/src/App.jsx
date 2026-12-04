import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import RotaProtegida from './components/RotaProtegida';
import Login from './pages/Login';
import Painel from './pages/Painel';
import Produtos from './pages/Produtos';
import ProdutoForm from './pages/ProdutoForm';
import EntradaEstoque from './pages/EntradaEstoque';
import NovaVenda from './pages/NovaVenda';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <RotaProtegida>
            <Layout />
          </RotaProtegida>
        }
      >
        <Route index element={<Painel />} />
        <Route path="produtos" element={<Produtos />} />
        <Route path="produtos/novo" element={<RotaProtegida somenteDono><ProdutoForm /></RotaProtegida>} />
        <Route path="produtos/:id/editar" element={<RotaProtegida somenteDono><ProdutoForm /></RotaProtegida>} />
        <Route path="estoque/entrada" element={<RotaProtegida somenteDono><EntradaEstoque /></RotaProtegida>} />
        <Route path="vender" element={<NovaVenda />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
