import { Button, Container, Nav, Navbar } from 'react-bootstrap';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Navbar comum entre as páginas. Ela mostra links públicos quando não há login
// e links do CRUD de chamados quando existe token salvo.
function AppNavbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    // Botão "Sair": limpa localStorage pelo AuthContext e envia a pessoa para login.
    logout();
    navigate('/login');
  }

  return (
    <Navbar bg="dark" data-bs-theme="dark" expand="lg" className="app-navbar">
      <Container>
        <Navbar.Brand as={Link} to={isAuthenticated ? '/tickets' : '/login'}>
          Chamados TI
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-navbar" />
        <Navbar.Collapse id="main-navbar">
          <Nav className="me-auto">
            {isAuthenticated && (
              <>
                <Nav.Link as={NavLink} to="/tickets">
                  Chamados
                </Nav.Link>
                <Nav.Link as={NavLink} to="/tickets/new">
                  Novo chamado
                </Nav.Link>
                <Nav.Link as={NavLink} to="/account">
                  Minha conta
                </Nav.Link>
                {user?.role === 'ADMIN' && (
                  <Nav.Link as={NavLink} to="/admin/users">
                    Administração
                  </Nav.Link>
                )}
              </>
            )}
            <Nav.Link as={NavLink} to="/about">
              Sobre
            </Nav.Link>
          </Nav>

          <Nav className="align-items-lg-center gap-2">
            {isAuthenticated ? (
              <>
                <span className="navbar-user">{user?.name}</span>
                <Button variant="outline-light" size="sm" onClick={handleLogout}>
                  Sair
                </Button>
              </>
            ) : (
              <>
                <Nav.Link as={NavLink} to="/login">
                  Login
                </Nav.Link>
                <Nav.Link as={NavLink} to="/signup">
                  Cadastro
                </Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default AppNavbar;
