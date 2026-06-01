import { useState } from 'react';
import { Alert, Button, Card, Container, Form } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { signup } = useAuth();
  const navigate = useNavigate();

  // Chama POST /auth/signup. Depois do cadastro, a pessoa é enviada para login
  // para usar o endpoint POST /auth/login e receber o token JWT.
  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    try {
      await signup(name, email, password);
      navigate('/login', { state: { message: 'Cadastro realizado. Faça login para continuar.' } });
    } catch (err) {
      setError(err.response?.data?.message || 'Não foi possível cadastrar o usuário.');
    }
  }

  return (
    <Container className="page-container auth-container">
      <Card className="content-card">
        <Card.Body>
          <h1 className="page-title">Criar conta</h1>
          <p className="text-muted">Cadastre-se para abrir e acompanhar chamados.</p>

          {error && <Alert variant="danger">{error}</Alert>}

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="name">
              <Form.Label>Nome</Form.Label>
              <Form.Control
                value={name}
                onChange={(event) => setName(event.target.value)}
                data-testid="signup-name"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="email">
              <Form.Label>E-mail</Form.Label>
              <Form.Control
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                data-testid="signup-email"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="password">
              <Form.Label>Senha</Form.Label>
              <Form.Control
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                data-testid="signup-password"
                required
              />
            </Form.Group>

            <Button type="submit" variant="primary" className="w-100" data-testid="signup-submit">
              Cadastrar
            </Button>
          </Form>

          <p className="mt-3 mb-0">
            Já tem conta? <Link to="/login">Entrar</Link>
          </p>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default Signup;
