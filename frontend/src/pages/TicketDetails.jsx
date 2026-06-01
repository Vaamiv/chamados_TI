import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Container, Form, ListGroup, Spinner } from 'react-bootstrap';
import { Link, useParams } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';

function canEditTicket(ticket, user) {
  return ticket.user?.id === user?.id || user?.role === 'TECNICO' || user?.role === 'ADMIN';
}

function TicketDetails() {
  // Página ligada à rota /tickets/:id.
  // Ela conversa com GET /tickets/:id, POST /tickets/:id/comments e GET /tickets/:id/comments.
  const { id } = useParams();
  const { user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [savingComment, setSavingComment] = useState(false);

  // GET /tickets/:id carrega chamado e comentários juntos.
  async function loadTicket() {
    try {
      const response = await api.get(`/tickets/${id}`);
      setTicket(response.data.ticket);
      setComments(response.data.ticket.comments || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Não foi possível carregar o chamado.');
    }
  }

  useEffect(() => {
    loadTicket();
  }, [id]);

  // POST /tickets/:id/comments cria um comentário.
  // Depois buscamos GET /tickets/:id/comments para manter a lista sincronizada.
  async function handleSubmitComment(event) {
    event.preventDefault();
    setError('');
    setSavingComment(true);

    try {
      await api.post(`/tickets/${id}/comments`, { message });
      setMessage('');
      const response = await api.get(`/tickets/${id}/comments`);
      setComments(response.data.comments);
    } catch (err) {
      setError(err.response?.data?.message || 'Não foi possível adicionar comentário.');
    } finally {
      setSavingComment(false);
    }
  }

  if (!ticket && !error) {
    return (
      <Container className="page-container text-center">
        <Spinner animation="border" role="status" />
      </Container>
    );
  }

  return (
    <Container className="page-container">
      {error && <Alert variant="danger">{error}</Alert>}

      {ticket && (
        <>
          <div className="page-header">
            <div>
              <h1 className="page-title">{ticket.title}</h1>
              <p className="text-muted mb-0">Chamado aberto por {ticket.user?.name}</p>
            </div>
            <div className="d-flex flex-wrap gap-2">
              <Button as={Link} to="/tickets" variant="outline-secondary">
                Voltar
              </Button>
              {canEditTicket(ticket, user) && (
                <Button as={Link} to={`/tickets/${ticket.id}/edit`} variant="outline-primary">
                  Editar
                </Button>
              )}
            </div>
          </div>

          <Card className="content-card mb-4">
            <Card.Body>
              <div className="d-flex gap-2 mb-3">
                <Badge bg="primary">{ticket.status}</Badge>
                <Badge bg="secondary">{ticket.priority}</Badge>
              </div>
              <p className="mb-0">{ticket.description}</p>
            </Card.Body>
          </Card>

          <Card className="content-card">
            <Card.Body>
              <h2 className="section-title">Comentários</h2>

              <ListGroup className="mb-3">
                {comments.length === 0 ? (
                  <ListGroup.Item>Nenhum comentário registrado.</ListGroup.Item>
                ) : (
                  comments.map((comment) => (
                    <ListGroup.Item key={comment.id}>
                      <strong>{comment.user?.name}:</strong> {comment.message}
                    </ListGroup.Item>
                  ))
                )}
              </ListGroup>

              <Form onSubmit={handleSubmitComment}>
                <Form.Group className="mb-3" controlId="message">
                  <Form.Label>Novo comentário</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    data-testid="comment-message"
                    required
                  />
                </Form.Group>
                <Button type="submit" variant="primary" disabled={savingComment}>
                  {savingComment ? 'Enviando...' : 'Adicionar comentário'}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </>
      )}
    </Container>
  );
}

export default TicketDetails;
