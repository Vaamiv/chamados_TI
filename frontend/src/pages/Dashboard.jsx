import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Col, Container, Form, Row, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';

function priorityVariant(priority) {
  // Converte a prioridade do banco em cor de Badge do React Bootstrap.
  if (priority === 'ALTA') return 'danger';
  if (priority === 'MEDIA') return 'warning';
  return 'secondary';
}

function statusVariant(status) {
  // Converte o status do chamado em cor visual para leitura rápida na listagem.
  if (status === 'FINALIZADO') return 'success';
  if (status === 'EM_ANDAMENTO') return 'info';
  return 'primary';
}

function canEditTicket(ticket, user) {
  return ticket.user?.id === user?.id || user?.role === 'TECNICO' || user?.role === 'ADMIN';
}

function canDeleteTicket(ticket, user) {
  return ticket.user?.id === user?.id || user?.role === 'ADMIN';
}

function formatDate(date) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(date));
}

function Dashboard() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('TODOS');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filtros locais da listagem: a API entrega a fila completa e a tela permite
  // pesquisar por título, descrição, autor, prioridade ou status sem nova requisição.
  const normalizedSearch = searchTerm.toLowerCase().trim();
  const filteredTickets = tickets.filter((ticket) => {
    const matchesStatus = statusFilter === 'TODOS' || ticket.status === statusFilter;
    const searchableText = [
      ticket.title,
      ticket.description,
      ticket.status,
      ticket.priority,
      ticket.user?.name,
      ticket.user?.email
    ]
      .join(' ')
      .toLowerCase();

    return matchesStatus && searchableText.includes(normalizedSearch);
  });

  // GET /tickets carrega os chamados do usuário logado.
  // O token é adicionado automaticamente pelo interceptor do Axios.
  async function loadTickets() {
    try {
      const response = await api.get('/tickets');
      setTickets(response.data.tickets);
    } catch (err) {
      setError(err.response?.data?.message || 'Não foi possível carregar os chamados.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTickets();
  }, []);

  // DELETE /tickets/:id remove o chamado e depois atualiza o estado local,
  // evitando uma nova consulta completa para uma interação simples.
  async function handleDelete(ticketId) {
    const confirmed = window.confirm('Deseja excluir este chamado?');

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/tickets/${ticketId}`);
      setTickets((currentTickets) => currentTickets.filter((ticket) => ticket.id !== ticketId));
    } catch (err) {
      setError(err.response?.data?.message || 'Não foi possível excluir o chamado.');
    }
  }

  return (
    <Container className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Chamados de TI</h1>
          <p className="text-muted mb-0">Acompanhe a fila geral de suporte técnico.</p>
        </div>
        <Button as={Link} to="/tickets/new" variant="primary">
          Novo chamado
        </Button>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" role="status" />
        </div>
      ) : tickets.length === 0 ? (
        <Card className="content-card">
          <Card.Body>
            <p className="mb-3">Nenhum chamado cadastrado.</p>
            <Button as={Link} to="/tickets/new" variant="primary">
              Criar primeiro chamado
            </Button>
          </Card.Body>
        </Card>
      ) : (
        <>
          <div className="filters-panel mb-3">
            <Row className="g-3 align-items-end">
              <Col md={8}>
                <Form.Group controlId="ticketSearch">
                  <Form.Label>Buscar chamado</Form.Label>
                  <Form.Control
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Pesquise por título, descrição, autor, prioridade ou status"
                    data-testid="ticket-search"
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="statusFilter">
                  <Form.Label>Status</Form.Label>
                  <Form.Select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                    data-testid="status-filter"
                  >
                    <option value="TODOS">Todos</option>
                    <option value="ABERTO">ABERTO</option>
                    <option value="EM_ANDAMENTO">EM_ANDAMENTO</option>
                    <option value="FINALIZADO">FINALIZADO</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
          </div>

          {filteredTickets.length === 0 ? (
            <Alert variant="info">Nenhum chamado encontrado com os filtros selecionados.</Alert>
          ) : (
            <Row className="g-3">
              {filteredTickets.map((ticket) => (
                <Col md={6} lg={4} key={ticket.id}>
                  <Card className="ticket-card h-100" data-testid="ticket-card">
                    <Card.Body>
                      <div className="d-flex justify-content-between gap-2 align-items-start mb-2">
                        <Card.Title className="ticket-title">{ticket.title}</Card.Title>
                        <Badge bg={priorityVariant(ticket.priority)}>{ticket.priority}</Badge>
                      </div>
                      <Badge bg={statusVariant(ticket.status)} className="mb-3">
                        {ticket.status}
                      </Badge>
                      <Card.Text className="ticket-description">{ticket.description}</Card.Text>
                      <p className="small text-muted mb-1">
                        Autor: {ticket.user?.name || 'Usuário não informado'}
                      </p>
                      <p className="small text-muted mb-1">
                        Aberto em: {formatDate(ticket.createdAt)}
                      </p>
                      <p className="small text-muted mb-3">
                        Comentários: {ticket._count?.comments || 0}
                      </p>
                      <div className="d-flex flex-wrap gap-2">
                        <Button as={Link} to={`/tickets/${ticket.id}`} variant="outline-primary" size="sm">
                          Detalhes
                        </Button>
                        {canEditTicket(ticket, user) && (
                          <Button as={Link} to={`/tickets/${ticket.id}/edit`} variant="outline-secondary" size="sm">
                            Editar
                          </Button>
                        )}
                        {canDeleteTicket(ticket, user) && (
                          <Button variant="outline-danger" size="sm" onClick={() => handleDelete(ticket.id)}>
                            Excluir
                          </Button>
                        )}
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </>
      )}
    </Container>
  );
}

export default Dashboard;
