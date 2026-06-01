import { useEffect, useState } from 'react';
import { Alert, Button, Container, Spinner } from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/api';
import TicketForm from '../components/TicketForm';
import { useAuth } from '../context/AuthContext';

function TicketEdit() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState('');

  // GET /tickets/:id busca os dados atuais para preencher o formulário de edição.
  useEffect(() => {
    async function loadTicket() {
      try {
        const response = await api.get(`/tickets/${id}`);
        setTicket(response.data.ticket);
      } catch (err) {
        setError(err.response?.data?.message || 'Não foi possível carregar o chamado.');
      }
    }

    loadTicket();
  }, [id]);

  // PUT /tickets/:id envia as alterações feitas pelo usuário.
  async function handleUpdate(formData) {
    await api.put(`/tickets/${id}`, formData);
    navigate('/tickets');
  }

  return (
    <Container className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Editar chamado</h1>
          <p className="text-muted mb-0">Atualize status, prioridade ou descrição do atendimento.</p>
        </div>
        <Button as={Link} to="/tickets" variant="outline-secondary">
          Voltar
        </Button>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {!ticket && !error ? (
        <div className="text-center py-5">
          <Spinner animation="border" role="status" />
        </div>
      ) : (
        ticket && (
          <TicketForm
            initialValues={{
              title: ticket.title,
              description: ticket.description,
              status: ticket.status,
              priority: ticket.priority
            }}
            onSubmit={handleUpdate}
            submitText="Salvar alterações"
            disableStatus={ticket.status === 'FINALIZADO' && user?.role !== 'ADMIN'}
            disableFields={ticket.status === 'FINALIZADO' && user?.role !== 'ADMIN'}
          />
        )
      )}
    </Container>
  );
}

export default TicketEdit;
