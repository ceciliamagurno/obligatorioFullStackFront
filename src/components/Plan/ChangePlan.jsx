import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updatePlan } from '../../store/slices/authSlice';
import './ChangePlan.css';

const ChangePlan = () => {
  const dispatch = useDispatch();
  const { plan, token } = useSelector((state) => state.auth);

  const handleUpgrade = async () => {
    try {
      alert('¡Felicidades! Has actualizado tu plan a Premium.');
      dispatch(updatePlan('premium'));

    } catch (error) {
      console.error('Error en el cambio de plan:', error);
      alert('No se pudo actualizar el plan. Inténtalo de nuevo.');
    }
  };

  if (plan === 'premium') {
    return null; // No mostrar si ya es Premium
  }

  return (
    <div className="change-plan-container">
      <h4>¡Mejora tu Experiencia!</h4>
      <p>Disfruta de almacenamiento ilimitado y funciones exclusivas.</p>
      <button onClick={handleUpgrade} className="btn btn-primary">
        Actualizar a Premium
      </button>
    </div>
  );
};

export default ChangePlan;
