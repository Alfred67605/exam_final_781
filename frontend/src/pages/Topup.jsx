import React, { useState } from 'react';
import { api, useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Landmark, ShieldAlert, CheckCircle2, DollarSign } from 'lucide-react';

const Topup = () => {
  const { updateProfile } = useAuth();
  const navigate = useNavigate();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const { data } = await api.post('/wallet/topup', { amount: parseFloat(amount) });
      setSuccess(data.message || 'Recarga de saldo completada con éxito.');
      await updateProfile(); // Refresh balance context
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Error al procesar la recarga.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '85vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div className="glass-card animate-slide-up" style={{
        width: '100%',
        maxWidth: '440px',
        padding: '48px 40px',
        position: 'relative'
      }}>
        {/* Glow decoration */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '50%',
          height: '2px',
          background: 'linear-gradient(90deg, transparent, var(--primary), transparent)'
        }} />

        <form onSubmit={handleSubmit} className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          <div style={{ textAlign: 'center', marginBottom: '8px' }}>
            <div style={{
              background: 'rgba(16, 185, 129, 0.1)',
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--primary)',
              marginBottom: '20px',
              boxShadow: 'var(--glow-shadow)'
            }}>
              <Landmark size={28} />
            </div>
            <h2 style={{ fontSize: '32px', color: '#ffffff', marginBottom: '8px' }}>Recargar Saldo</h2>
            <p style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>
              Añade fondos a tu billetera instantáneamente
            </p>
          </div>

          {error && (
            <div className="alert alert-error">
              <ShieldAlert size={18} className="alert-icon" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="alert alert-success">
              <CheckCircle2 size={18} className="alert-icon" />
              <span>{success}</span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label" style={{ textAlign: 'center' }}>
              MONTO A RECARGAR (BS.)
            </label>
            <div className="form-input-wrapper">
                <DollarSign size={20} className="form-icon" style={{ color: 'var(--primary)' }} />
                <input
                type="number"
                step="0.01"
                required
                min="0.01"
                max="10000"
                placeholder="0.00"
                className="form-input with-icon"
                style={{ fontSize: '28px', fontWeight: 700, padding: '16px 48px', color: 'var(--primary)' }}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                />
            </div>
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)', textAlign: 'center', marginTop: '8px' }}>
              Límite máximo por operación: <strong style={{ color: '#fff' }}>10,000.00 Bs.</strong>
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px' }}>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
                {loading ? 'Procesando...' : 'Confirmar Recarga'}
            </button>

            <button 
                type="button" 
                className="btn btn-secondary" 
                style={{ width: '100%' }}
                onClick={() => navigate('/')}
            >
                Cancelar y Volver
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Topup;
