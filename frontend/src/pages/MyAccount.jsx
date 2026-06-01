import { useState } from 'react';
import { Alert, Button, Card, Container, Form } from 'react-bootstrap';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';

function MyAccount() {
  const { user } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  // PUT /users/me/password altera a senha do próprio usuário autenticado.
  // Essa tela vale para USUARIO, TECNICO e ADMIN.
  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const response = await api.put('/users/me/password', {
        currentPassword,
        newPassword
      });
      setSuccess(response.data.message);
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setError(err.response?.data?.message || 'Não foi possível alterar a senha.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Container className="page-container auth-container">
      <Card className="content-card">
        <Card.Body>
          <h1 className="page-title">Minha conta</h1>
          <p className="text-muted">
            {user?.name} - {user?.email} - Perfil: {user?.role}
          </p>

          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="currentPassword">
              <Form.Label>Senha atual</Form.Label>
              <Form.Control
                type="password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                data-testid="current-password"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="newPassword">
              <Form.Label>Nova senha</Form.Label>
              <Form.Control
                type="password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                data-testid="new-password"
                required
              />
            </Form.Group>

            <Button type="submit" variant="primary" disabled={saving} data-testid="password-submit">
              {saving ? 'Alterando...' : 'Alterar senha'}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default MyAccount;
