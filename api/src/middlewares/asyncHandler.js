// Envolve controllers assíncronos e encaminha erros para o errorHandler.
// Assim evitamos repetir try/catch em toda função de rota.
function asyncHandler(controller) {
  return function wrappedController(req, res, next) {
    Promise.resolve(controller(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
