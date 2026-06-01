import { useEffect, useState } from 'react';
import { Alert, Button, Card, Container, Form } from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Quando o cadastro redireciona para login, exibimos uma mensagem clara.
  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
    }
  }, [location.state]);

  async function handleSubmit(event) {
    // Envia e-mail e senha para POST /auth/login por meio do AuthContext.
    // Se a API retornar token, o usuário é levado ao dashboard de chamados.
    event.preventDefault();
    setError('');

    try {
      await login(email, password);
      navigate('/tickets');
    } catch (err) {
      setError(err.response?.data?.message || 'Não foi possível fazer login.');
    }
  }

  return (
    <Container className="page-container auth-container">
      <Card className="content-card">
        <Card.Body>
          <h1 className="page-title">Entrar no sistema</h1>
          <p className="text-muted">Acesse seus chamados de suporte técnico.</p>

          {successMessage && <Alert variant="success">{successMessage}</Alert>}
          {error && <Alert variant="danger">{error}</Alert>}

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="email">
              <Form.Label>E-mail</Form.Label>
              <Form.Control
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                data-testid="login-email"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="password">
              <Form.Label>Senha</Form.Label>
              <Form.Control
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                data-testid="login-password"
                required
              />
            </Form.Group>

            <Button type="submit" variant="primary" className="w-100" data-testid="login-submit">
              Entrar
            </Button>
          </Form>

          <p className="mt-3 mb-0">
            Ainda não tem conta? <Link to="/signup">Cadastre-se</Link>
          </p>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default Login;
