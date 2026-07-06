import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldAlert, KeyRound, Mail, ArrowRight, ShieldCheck, LockKeyhole } from 'lucide-react';

const Login = () => {
  const { login, verifyMfa } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [mfaRequired, setMfaRequired] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await login(email, password);
      if (res.mfaRequired) {
        setMfaRequired(true);
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Error al iniciar sesión.');
    } finally {
      setLoading(false);
    }
  };

  const handleMfaSubmit = async (e) => {
    e.preventDefault();
    if(totpCode.length !== 6) {
        setError('El código debe tener 6 dígitos.');
        return;
    }
    setLoading(true);
    setError('');
    try {
      await verifyMfa(totpCode);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Código TOTP incorrecto.');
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
        {/* Glow effect at the top of card */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '50%',
          height: '2px',
          background: 'linear-gradient(90deg, transparent, var(--primary), transparent)'
        }} />

        {!mfaRequired ? (
          // LOGIN ESTÁNDAR
          <form onSubmit={handleLoginSubmit} className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            <div style={{ textAlign: 'center', marginBottom: '4px' }}>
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
                <LockKeyhole size={28} />
              </div>
              <h2 style={{ fontSize: '32px', color: '#ffffff', marginBottom: '8px' }}>SecureWallet</h2>
              <p style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>
                Inicia sesión en tu cuenta segura
              </p>
            </div>

            {error && (
              <div className="alert alert-error">
                <ShieldAlert size={18} className="alert-icon" />
                <span>{error}</span>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="form-group">
                <label className="form-label">CORREO ELECTRÓNICO</label>
                <div className="form-input-wrapper">
                  <Mail size={18} className="form-icon" />
                  <input
                    type="email"
                    required
                    placeholder="correo@ejemplo.com"
                    className="form-input with-icon"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">CONTRASEÑA</label>
                <div className="form-input-wrapper">
                  <KeyRound size={18} className="form-icon" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••••••"
                    className="form-input with-icon"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', marginTop: '8px' }}>
              {loading ? (
                 <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                   <div style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid #fff', borderRadius: '50%' }} className="animate-spin" />
                   Ingresando...
                 </span>
              ) : (
                <>
                  Ingresar a la Billetera
                  <ArrowRight size={18} />
                </>
              )}
            </button>

            <div style={{ textAlign: 'center', marginTop: '4px' }}>
              <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                ¿No tienes cuenta?{' '}
                <Link to="/register" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>
                  Regístrate aquí
                </Link>
              </span>
            </div>
          </form>
        ) : (
          // SEGUNDO PASO DE AUTENTICACIÓN (MFA / TOTP)
          <form onSubmit={handleMfaSubmit} className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            <div style={{ textAlign: 'center', marginBottom: '4px' }}>
              <div style={{
                background: 'rgba(16, 185, 129, 0.1)',
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--primary)',
                marginBottom: '20px',
                boxShadow: 'var(--glow-shadow)'
              }}>
                <ShieldCheck size={32} />
              </div>
              <h2 style={{ fontSize: '28px', color: '#ffffff', marginBottom: '12px' }}>Seguridad Activa</h2>
              <p style={{ fontSize: '15px', color: 'var(--text-secondary)', padding: '0 10px' }}>
                Ingresa el código de 6 dígitos generado por tu aplicación Authenticator
              </p>
            </div>

            {error && (
              <div className="alert alert-error">
                <ShieldAlert size={18} className="alert-icon" />
                <span>{error}</span>
              </div>
            )}

            <div className="form-group">
              <label className="form-label" style={{ textAlign: 'center' }}>
                CÓDIGO TOTP (6 DÍGITOS)
              </label>
              <input
                type="text"
                required
                maxLength={6}
                placeholder="000 000"
                className="form-input"
                style={{ 
                    textAlign: 'center', 
                    letterSpacing: '12px', 
                    fontSize: '28px', 
                    fontWeight: 700,
                    padding: '16px',
                    fontFamily: 'monospace'
                }}
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value.replace(/[^0-9]/g, ''))}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px' }}>
                <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
                {loading ? 'Verificando...' : 'Confirmar Acceso'}
                </button>

                <button 
                type="button" 
                className="btn btn-secondary" 
                style={{ width: '100%' }}
                onClick={() => {
                    setMfaRequired(false);
                    setTotpCode('');
                    setError('');
                }}
                >
                Volver al Login
                </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
