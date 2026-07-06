import React, { useState, useEffect } from 'react';
import { useAuth, api } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, ShieldAlert, KeyRound, CheckCircle2 } from 'lucide-react';

const MfaSetup = () => {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [qrCode, setQrCode] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchQrCode = async () => {
    try {
      const { data } = await api.post('/auth/mfa/enable');
      setQrCode(data.qr_code);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al generar código QR para MFA.');
    }
  };

  useEffect(() => {
    if (user?.totp_enabled) {
      navigate('/');
    } else {
      fetchQrCode();
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if(totpCode.length !== 6) {
        setError('El código TOTP debe tener exactamente 6 dígitos.');
        return;
    }
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await api.post('/auth/mfa/confirm', { totp_code: totpCode });
      setSuccess('¡Autenticación en dos pasos habilitada con éxito!');
      await updateProfile();
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Código incorrecto. Revisa que el código sea idéntico al de la aplicación.');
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
        maxWidth: '480px',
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
          background: 'linear-gradient(90deg, transparent, var(--secondary), transparent)'
        }} />

        <form onSubmit={handleSubmit} className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
          <div style={{ textAlign: 'center', marginBottom: '8px' }}>
             <div style={{
              background: 'rgba(59, 130, 246, 0.1)',
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--secondary)',
              marginBottom: '20px',
              boxShadow: '0 0 25px rgba(59, 130, 246, 0.2)'
            }}>
              <ShieldCheck size={28} />
            </div>
            <h2 style={{ fontSize: '28px', color: '#ffffff', marginBottom: '8px' }}>Doble Factor (MFA)</h2>
            <p style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>
              Vincula Google Authenticator para proteger tu cuenta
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

          {/* QR Code Container */}
          {qrCode ? (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '16px',
              padding: '32px',
              gap: '20px'
            }}>
              <img 
                src={qrCode} 
                alt="MFA QR Code" 
                style={{ 
                  width: '180px', 
                  height: '180px', 
                  borderRadius: '12px',
                  border: '6px solid #ffffff',
                  boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
                }} 
              />
              <span style={{ fontSize: '14px', color: 'var(--text-secondary)', textAlign: 'center', lineHeight: '1.5' }}>
                Escanea este código con tu aplicación <strong style={{ color: '#fff' }}>Google Authenticator</strong> o compatible.
              </span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px 0', gap: '16px', color: 'var(--text-secondary)' }}>
                <div style={{ width: '24px', height: '24px', border: '3px solid rgba(59, 130, 246, 0.3)', borderTop: '3px solid var(--secondary)', borderRadius: '50%' }} className="animate-spin" />
                Generando código único...
            </div>
          )}

          <div className="form-group">
            <label className="form-label" style={{ textAlign: 'center' }}>
              CÓDIGO GENERADO (TOTP)
            </label>
            <div className="form-input-wrapper">
                <KeyRound size={20} className="form-icon" style={{ color: 'var(--secondary)' }} />
                <input
                type="text"
                required
                maxLength={6}
                placeholder="000 000"
                className="form-input with-icon"
                style={{ 
                    letterSpacing: '10px', 
                    textAlign: 'center', 
                    fontWeight: 700, 
                    fontSize: '24px',
                    fontFamily: 'monospace'
                }}
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value.replace(/[^0-9]/g, ''))}
                />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px' }}>
            <button type="submit" className="btn btn-primary" disabled={loading || !qrCode} style={{ width: '100%', background: 'linear-gradient(135deg, var(--secondary) 0%, #1e40af 100%)', boxShadow: '0 4px 15px rgba(59, 130, 246, 0.25)' }}>
                {loading ? 'Verificando...' : 'Confirmar y Habilitar'}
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

export default MfaSetup;
