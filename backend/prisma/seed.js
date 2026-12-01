require('dotenv').config();
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// As senhas vêm do .env (nunca escritas no código nem versionadas).
function exigir(nome) {
  const valor = process.env[nome];
  if (!valor) throw new Error(`Defina ${nome} no arquivo backend/.env`);
  return valor;
}

async function main() {
  const usuarios = [
    { nome: 'Dono', email: 'dono@estoquefacil.com', senha: exigir('SEED_DONO_SENHA'), perfil: 'DONO' },
    {
      nome: 'Atendente',
      email: 'atendente@estoquefacil.com',
      senha: exigir('SEED_ATENDENTE_SENHA'),
      perfil: 'ATENDENTE',
    },
  ];

  for (const u of usuarios) {
    const senhaHash = await bcrypt.hash(u.senha, 10);
    // update vazio: rodar o seed de novo não altera usuários já existentes.
    await prisma.usuario.upsert({
      where: { email: u.email },
      update: {},
      create: { nome: u.nome, email: u.email, senhaHash, perfil: u.perfil },
    });
  }

  for (const nome of ['Grãos', 'Bebidas', 'Mercearia']) {
    await prisma.categoria.upsert({ where: { nome }, update: {}, create: { nome } });
  }

  console.log('Seed concluído.');
}

main()
  .catch((e) => {
    console.error(e.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
