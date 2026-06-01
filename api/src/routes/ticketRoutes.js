const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const asyncHandler = require('../middlewares/asyncHandler');
const ticketController = require('../controllers/ticketController');
const commentController = require('../controllers/commentController');

const router = express.Router();

// O middleware é aplicado no router inteiro porque todo CRUD de chamados é protegido.
router.use(authMiddleware);

router.post('/', asyncHandler(ticketController.createTicket));
router.get('/', asyncHandler(ticketController.listTickets));
router.get('/:id', asyncHandler(ticketController.getTicketById));
router.put('/:id', asyncHandler(ticketController.updateTicket));
router.delete('/:id', asyncHandler(ticketController.deleteTicket));

// Comentários são recursos filhos de chamados, por isso ficam na rota /tickets/:id/comments.
router.post('/:id/comments', asyncHandler(commentController.createComment));
router.get('/:id/comments', asyncHandler(commentController.listComments));

module.exports = router;
