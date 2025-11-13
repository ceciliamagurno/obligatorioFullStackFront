import React from 'react';
import { useSelector } from 'react-redux';
import './UsageStats.css';

const UsageStats = () => {
  const plan = useSelector((state) => state.auth.plan);
  const bookCount = useSelector((state) => state.libros.listaLibros.length);

  const plusLimit = 10

  if (plan !== 'plus' && plan !== 'premium') {
    return null; 
  }

  return (
    <div className="usage-stats-container">
      <h4>Estadísticas de Uso</h4>
      {plan === 'plus' && (
        <div className="usage-stat">
          <p>Uso del plan Plus:</p>
          <div className="progress">
            <div
              className="progress-bar"
              role="progressbar"
              style={{ width: `${(bookCount / plusLimit) * 100}%` }}
              aria-valuenow={(bookCount / plusLimit) * 100}
              aria-valuemin="0"
              aria-valuemax="100"
            >
              {Math.round((bookCount / plusLimit) * 100)}%
            </div>
          </div>
          <p>{bookCount} de {plusLimit} documentos almacenados</p>
        </div>
      )}
      {plan === 'premium' && (
        <div className="usage-stat">
          <p>Uso del plan Premium:</p>
          <p>{bookCount} documentos almacenados (ilimitado)</p>
        </div>
      )}
    </div>
  );
};

export default UsageStats;
