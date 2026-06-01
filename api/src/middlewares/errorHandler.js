// Middleware final de erros do Express.
// Qualquer erro não tratado em um controller chega aqui pelo asyncHandler.
function errorHandler(error, req, res, next) {
  console.error(error);

  return res.status(500).json({
    message: 'Erro interno do servidor.'
  });
}

module.exports = errorHandler;
