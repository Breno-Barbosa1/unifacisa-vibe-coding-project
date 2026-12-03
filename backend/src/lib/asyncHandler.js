// Express 4 não captura erros de funções async; este wrapper repassa ao errorHandler.
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
