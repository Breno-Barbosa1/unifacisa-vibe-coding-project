// Valida body, query ou params com um schema Zod; erros caem no errorHandler.
function validate(schema, origem = 'body') {
  return (req, res, next) => {
    try {
      req[origem] = schema.parse(req[origem]);
      next();
    } catch (err) {
      next(err);
    }
  };
}

module.exports = { validate };
