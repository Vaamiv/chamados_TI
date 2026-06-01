import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppNavbar from './components/AppNavbar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import About from './pages/About';
import AdminUsers from './pages/AdminUsers';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import MyAccount from './pages/MyAccount';
import Signup from './pages/Signup';
import TicketCreate from './pages/TicketCreate';
import TicketDetails from './pages/TicketDetails';
import TicketEdit from './pages/TicketEdit';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppNavbar />

        <Routes>
          <Route path="/" element={<Navigate to="/tickets" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/about" element={<About />} />

          {/* Rotas dentro de ProtectedRoute exigem token JWT salvo no localStorage. */}
          <Route element={<ProtectedRoute />}>
            <Route path="/tickets" element={<Dashboard />} />
            <Route path="/tickets/new" element={<TicketCreate />} />
            <Route path="/tickets/:id" element={<TicketDetails />} />
            <Route path="/tickets/:id/edit" element={<TicketEdit />} />
            <Route path="/account" element={<MyAccount />} />
            <Route path="/admin/users" element={<AdminUsers />} />
          </Route>

          <Route path="*" element={<Navigate to="/tickets" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
