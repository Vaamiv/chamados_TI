import { Button, Container } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/api';
import TicketForm from '../components/TicketForm';

function TicketCreate() {
  const navigate = useNavigate();

  // POST /tickets cria o chamado no back-end.
  // Após criar, redirecionamos para /tickets/:id para mostrar detalhes e comentários.
  async function handleCreate(formData) {
    const response = await api.post('/tickets', formData);
    navigate(`/tickets/${response.data.ticket.id}`);
  }

  return (
    <Container className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Novo chamado</h1>
          <p className="text-muted mb-0">Informe o problema para registrar uma solicitação de suporte.</p>
        </div>
        <Button as={Link} to="/tickets" variant="outline-secondary">
          Voltar
        </Button>
      </div>
      <TicketForm onSubmit={handleCreate} submitText="Criar chamado" />
    </Container>
  );
}

export default TicketCreate;
