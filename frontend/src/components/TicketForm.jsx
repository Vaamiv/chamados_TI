import { useState } from 'react';
import { Alert, Button, Card, Col, Form, Row } from 'react-bootstrap';

const emptyTicket = {
  title: '',
  description: '',
  status: 'ABERTO',
  priority: 'MEDIA'
};

// Formulário reutilizado nas telas de criar e editar chamado.
// A página decide qual endpoint será chamado; este componente só coleta os dados.
function TicketForm({
  initialValues = emptyTicket,
  onSubmit,
  submitText,
  disableStatus = false,
  disableFields = false
}) {
  const [formData, setFormData] = useState({
    ...emptyTicket,
    ...initialValues
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    // Atualiza o campo alterado mantendo os demais valores do formulário.
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    // Entrega os dados para a página dona do formulário.
    // Em TicketCreate isso vira POST /tickets; em TicketEdit vira PUT /tickets/:id.
    event.preventDefault();
    setError('');
    setSaving(true);

    try {
      await onSubmit(formData);
    } catch (err) {
      setError(err.response?.data?.message || 'Não foi possível salvar o chamado.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="content-card">
      <Card.Body>
        {error && <Alert variant="danger">{error}</Alert>}
        {disableFields && (
          <Alert variant="warning">
            Chamados finalizados só podem ser alterados por administradores.
          </Alert>
        )}

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3" controlId="title">
            <Form.Label>Título</Form.Label>
            <Form.Control
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Ex.: Computador não liga"
              data-testid="ticket-title"
              disabled={disableFields}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="description">
            <Form.Label>Descrição</Form.Label>
            <Form.Control
              as="textarea"
              rows={5}
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Descreva o problema com detalhes."
              data-testid="ticket-description"
              disabled={disableFields}
              required
            />
          </Form.Group>

          <Row>
            <Col md={6}>
              <Form.Group className="mb-3" controlId="status">
                <Form.Label>Status</Form.Label>
                <Form.Select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  data-testid="ticket-status"
                  disabled={disableStatus || disableFields}
                >
                  <option value="ABERTO">ABERTO</option>
                  <option value="EM_ANDAMENTO">EM_ANDAMENTO</option>
                  <option value="FINALIZADO">FINALIZADO</option>
                </Form.Select>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group className="mb-3" controlId="priority">
                <Form.Label>Prioridade</Form.Label>
                <Form.Select
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  data-testid="ticket-priority"
                  disabled={disableFields}
                >
                  <option value="BAIXA">BAIXA</option>
                  <option value="MEDIA">MEDIA</option>
                  <option value="ALTA">ALTA</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Button type="submit" variant="primary" data-testid="ticket-submit" disabled={saving || disableFields}>
            {saving ? 'Salvando...' : submitText}
          </Button>
        </Form>
      </Card.Body>
    </Card>
  );
}

export default TicketForm;
