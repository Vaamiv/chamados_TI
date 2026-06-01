import { Card, Container } from 'react-bootstrap';

function About() {
  return (
    <Container className="page-container">
      <Card className="content-card">
        <Card.Body>
          <h1 className="page-title">Sobre o sistema</h1>
          <p>
            O Sistema de Chamados de TI é uma aplicação acadêmica full-stack para cadastro,
            autenticação e gerenciamento de solicitações de suporte técnico.
          </p>
          <p className="mb-0">
            O front-end React consome uma API REST em Express. A API usa JWT para proteger rotas,
            bcryptjs para salvar senhas com segurança e Prisma ORM com SQLite para persistência.
          </p>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default About;
