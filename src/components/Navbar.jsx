import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingCart, LogOut, User } from 'lucide-react';

const Navbar = ({ cartCount, user, setUser }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    navigate('/login');
  };

  const isAdmin = user?.role === 'admin';

  return (
    <nav className="navbar container">
      <div className="nav-content glass">
        <Link to={isAdmin ? '/admin' : '/'} className="nav-logo gradient-text">
          Grab & Go
        </Link>
        <div className="nav-links">
          {/* Hide Menu for Admin */}
          {!isAdmin && (
            <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>Menu</Link>
          )}
          
          {isAdmin && (
            <Link to="/admin" className={`nav-link ${location.pathname === '/admin' ? 'active' : ''}`}>Admin Dashboard</Link>
          )}

          {user?.role === 'user' && (
            <Link to="/track" className={`nav-link ${location.pathname === '/track' ? 'active' : ''}`}>Track Order</Link>
          )}

          {/* Hide Cart for Admin */}
          {!isAdmin && (
            <Link to="/cart" className="cart-icon">
              <ShoppingCart size={20} />
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </Link>
          )}

          {user ? (
            <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
              <LogOut size={16} /> Logout
            </button>
          ) : (
            <Link to="/login" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
              <User size={16} /> Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
