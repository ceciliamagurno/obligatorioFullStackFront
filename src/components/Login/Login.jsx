import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { login as loginAction } from '../../store/slices/authSlice';
import { useNavigate, Link } from 'react-router-dom';
import './Login.css';

const API_URL = import.meta.env.VITE_API_URL;

const Login = ({ onLogin }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [username, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [disabled, setDisabled] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const isAuthenticated = useSelector((state) => state.auth?.isAuthenticated);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!username || !password) {
      setErrorMessage('Complete usuario y contraseña');
      return;
    }

    setDisabled(true);
    setErrorMessage('');

    try {
      const res = await fetch(`${API_URL}/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json().catch(() => ({}));
      console.log('RESPUESTA LOGIN:', data);

      if (!res.ok) {
        setErrorMessage(data.message || data.error || `Error (${res.status})`);
        return;
      }

      const userNormalized = { username };
      const plan = data.plan;

      localStorage.setItem('user', JSON.stringify(userNormalized));
      localStorage.setItem('token', data.token);
      localStorage.setItem('plan', plan);

      dispatch(loginAction({ user: userNormalized, token: data.token, plan }));

      navigate('/dashboard');
    } catch (err) {
      console.error('Login error:', err);
      setErrorMessage('No se pudo conectar con el servidor');
    } finally {
      setDisabled(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  return (
    <div className="login-container">
      <div className="login-form">
        <h2>Ingresar</h2>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <input
              type="text"
              placeholder="Usuario"
              value={username}
              onChange={(e) => setUserName(e.target.value)}
            />
          </div>
          <div className="input-group">
            <input
              type="password"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {errorMessage && <p className="error-message">{errorMessage}</p>}
          <button type="submit" className="login-button" disabled={disabled}>
            Login
          </button>
        </form>
        <div className="auth-footer">
          <p>
            ¿No tenés cuenta? <Link to="/registro">Registrarse</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;