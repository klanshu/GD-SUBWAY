import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const Login = () => {
  const [role, setRole] = useState('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  // Automatically fill admin credentials when admin is selected for convenience in demo
  const handleRoleChange = (e) => {
    const selectedRole = e.target.value;
    setRole(selectedRole);
    if (selectedRole === 'admin') {
      setEmail('admin@gdsubway.com');
      setPassword('admin123');
    } else {
      setEmail('');
      setPassword('');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5005/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();
      
      if (!response.ok) {
        toast.error(data.error || 'Login failed', { theme: 'dark' });
        return;
      }

      // Verify the role matches
      if (role === 'admin' && data.user.role !== 'admin') {
        toast.error('You do not have admin privileges', { theme: 'dark' });
        return;
      }
      if (role === 'user' && data.user.role === 'admin') {
        toast.error('Please select Admin from the Login dropdown to login with admin credentials', { theme: 'dark' });
        return;
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      toast.success('Login successful', { theme: 'dark' });

      // Redirect based on role
      if (data.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
      
      window.location.reload(); 
    } catch (err) {
      toast.error('Cannot connect to server', { theme: 'dark' });
    }
  };

  return (
    <div className="container animate-fade-in flex justify-center items-center" style={{ minHeight: '70vh' }}>
      <div className="glass-card" style={{ padding: '3rem', width: '100%', maxWidth: '400px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '2rem', fontSize: '2rem' }}>Welcome Back</h2>
        <form onSubmit={handleLogin}>
          
          <div className="input-group">
            <label className="input-label">Login As</label>
            <select 
              className="input-field" 
              value={role} 
              onChange={handleRoleChange}
              style={{ cursor: 'pointer' }}
            >
              <option value="user" style={{ color: 'black' }}>User</option>
              <option value="admin" style={{ color: 'black' }}>Admin</option>
            </select>
          </div>

          <div className="input-group">
            <label className="input-label">Email / User ID</label>
            <input 
              type="text" 
              className="input-field" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
              placeholder="Enter your email"
            />
          </div>
          <div className="input-group">
            <label className="input-label">Password</label>
            <input 
              type="password" 
              className="input-field" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
              placeholder="Enter your password"
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
            Login
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-muted)' }}>
          New here? <Link to="/signup" style={{ color: 'var(--primary)', textDecoration: 'none' }}>Create an account</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
