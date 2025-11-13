import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { login } from '../../store/slices/authSlice';
import './Registro.css';

const API_URL = import.meta.env.VITE_API_URL;

const Registro = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [disabled, setDisabled] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setDisabled(true);
    setErrorMessage('');

    if (!name || !username || !password) {
      setErrorMessage('Complete nombre, usuario y contraseña');
      setDisabled(false);
      return;
    }

    if (password !== repeatPassword) {
      setErrorMessage('Las contraseñas no coinciden');
      setDisabled(false);
      return;
    }

    try {
      const signupRes = await fetch(`${API_URL}/v1/auth/singup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, username, password }),
      });

      if (!signupRes.ok) {
        const errorData = await signupRes.json().catch(() => ({}));
        throw new Error(errorData.message || 'Error en el registro');
      }

      const loginRes = await fetch(`${API_URL}/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const loginData = await loginRes.json();

      if (!loginRes.ok) {
        throw new Error(
          loginData.message || 'Error al iniciar sesión después del registro'
        );
      }

      const userWithPlan = { ...loginData.user, plan: 'plus' };
      // Pasar el plan también en el payload para que el reducer lo guarde
      // correctamente en el state y en localStorage inmediatamente.
      dispatch(login({ user: userWithPlan, token: loginData.token, plan: 'plus' }));

      navigate('/dashboard');
    } catch (error) {
      setErrorMessage(error.message || 'No se pudo conectar con el servidor');
    } finally {
      setDisabled(false);
    }
  };

  return (
    <div className="registro-container">
      <div className="registro-form">
        <h2>Registro</h2>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <input
              type="text"
              placeholder="Nombre"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="input-group">
            <input
              type="text"
              placeholder="Usuario"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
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
          <div className="input-group">
            <input
              type="password"
              placeholder="Repetir contraseña"
              value={repeatPassword}
              onChange={(e) => setRepeatPassword(e.target.value)}
            />
          </div>
          {errorMessage && <p className="error-message">{errorMessage}</p>}
          <button type="submit" className="registro-button" disabled={disabled}>
            Registrarse
          </button>
        </form>
        <div className="auth-footer">
          <p>
            ¿Ya tenés cuenta? <Link to="/login">Ingresar</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Registro;
