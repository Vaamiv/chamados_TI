import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Container, Form, Spinner, Table } from 'react-bootstrap';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';

function roleVariant(role) {
  if (role === 'ADMIN') return 'danger';
  if (role === 'TECNICO') return 'info';
  return 'secondary';
}

function AdminUsers() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // GET /admin/users busca a lista de contas. O back-end só permite essa rota para ADMIN.
  async function loadUsers() {
    try {
      const response = await api.get('/admin/users');
      setUsers(response.data.users);
    } catch (err) {
      setError(err.response?.data?.message || 'Não foi possível carregar usuários.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      loadUsers();
    } else {
      setLoading(false);
      setError('Acesso permitido apenas para administradores.');
    }
  }, [user]);

  // PUT /admin/users/:id/role altera o perfil de um usuário.
  // O admin não pode alterar o próprio perfil para evitar ficar sem acesso por engano.
  async function handleRoleChange(userId, role) {
    setError('');
    setSuccess('');

    try {
      const response = await api.put(`/admin/users/${userId}/role`, { role });
      setUsers((currentUsers) =>
        currentUsers.map((item) => (item.id === userId ? response.data.user : item))
      );
      setSuccess(response.data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Não foi possível atualizar o perfil.');
    }
  }

  return (
    <Container className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Administração</h1>
          <p className="text-muted mb-0">Gerencie perfis de acesso dos usuários.</p>
        </div>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      <Card className="content-card">
        <Card.Body>
          {loading ? (
            <div className="text-center py-4">
              <Spinner animation="border" role="status" />
            </div>
          ) : (
            <Table responsive hover className="align-middle mb-0">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>E-mail</th>
                  <th>Perfil atual</th>
                  <th>Chamados</th>
                  <th>Comentários</th>
                  <th>Alterar perfil</th>
                </tr>
              </thead>
              <tbody>
                {users.map((listedUser) => (
                  <tr key={listedUser.id}>
                    <td>{listedUser.name}</td>
                    <td>{listedUser.email}</td>
                    <td>
                      <Badge bg={roleVariant(listedUser.role)}>{listedUser.role}</Badge>
                    </td>
                    <td>{listedUser._count?.tickets || 0}</td>
                    <td>{listedUser._count?.comments || 0}</td>
                    <td>
                      <div className="d-flex gap-2">
                        <Form.Select
                          value={listedUser.role}
                          onChange={(event) => handleRoleChange(listedUser.id, event.target.value)}
                          disabled={listedUser.id === user?.id}
                          data-testid={`role-select-${listedUser.id}`}
                        >
                          <option value="USUARIO">USUARIO</option>
                          <option value="TECNICO">TECNICO</option>
                          <option value="ADMIN">ADMIN</option>
                        </Form.Select>
                        {listedUser.id === user?.id && (
                          <Button variant="outline-secondary" size="sm" disabled>
                            Você
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}

export default AdminUsers;
