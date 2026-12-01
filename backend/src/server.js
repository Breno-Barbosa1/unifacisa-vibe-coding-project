const app = require('./app');
const { port } = require('./config');

app.listen(port, () => {
  console.log(`API EstoqueFácil rodando em http://localhost:${port}`);
});
