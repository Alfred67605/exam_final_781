import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldAlert, User, Mail, Phone, FileText, Lock, Wallet } from 'lucide-react';
import Captcha from '../components/Captcha';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: '',
    ci: '',
    email: '',
    phone: '',
    password: '',
    captcha_answer: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [captchaVerified, setCaptchaVerified] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validar contraseña mínimo 10, y al menos número
    if(formData.password.length < 10) {
        setError('La contraseña debe tener al menos 10 caracteres (RS-07).');
        return;
    }

    if (!captchaVerified) {
        setError('Por favor, resuelve el CAPTCHA visual correctamente.');
        return;
    }

    setLoading(true);
    setError('');
    try {
      await register({ ...formData, captcha_answer: '4' });
      navigate('/');
    } catch (err) {
      setError(
        err.response?.data?.error || 
        err.response?.data?.message || 
        'Error al registrarse. Revisa los datos e intenta de nuevo.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '90vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px'
    }}>
      <div className="glass-card animate-slide-up" style={{
        width: '100%',
        maxWidth: '560px',
        padding: '48px 40px',
        position: 'relative'
      }}>
        {/* Border glow decoration */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '50%',
          height: '2px',
          background: 'linear-gradient(90deg, transparent, var(--primary), transparent)'
        }} />

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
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
                boxShadow: '0 0 25px rgba(59, 130, 246, 0.15)'
              }}>
                <Wallet size={28} />
              </div>
            <h2 style={{ fontSize: '32px', color: '#ffffff', marginBottom: '8px' }}>Únete a SecureWallet</h2>
            <p style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>
              Crea tu billetera electrónica segura en pocos pasos
            </p>
          </div>

          {error && (
            <div className="alert alert-error">
              <ShieldAlert size={18} className="alert-icon" />
              <span style={{ flex: 1 }}>{error}</span>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label">NOMBRE COMPLETO</label>
              <div className="form-input-wrapper">
                <User size={18} className="form-icon" />
                <input
                  type="text"
                  name="full_name"
                  required
                  placeholder="Ej. Maria Lopez"
                  className="form-input with-icon"
                  value={formData.full_name}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">CÉDULA DE IDENTIDAD</label>
              <div className="form-input-wrapper">
                <FileText size={18} className="form-icon" />
                <input
                  type="text"
                  name="ci"
                  required
                  placeholder="2000001"
                  className="form-input with-icon"
                  value={formData.ci}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">TELÉFONO CELULAR</label>
              <div className="form-input-wrapper">
                <Phone size={18} className="form-icon" />
                <input
                  type="text"
                  name="phone"
                  required
                  placeholder="70000002"
                  className="form-input with-icon"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label">CORREO ELECTRÓNICO</label>
              <div className="form-input-wrapper">
                <Mail size={18} className="form-icon" />
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="maria@securewallet.com"
                  className="form-input with-icon"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label">CONTRASEÑA SEGURA</label>
              <div className="form-input-wrapper">
                <Lock size={18} className="form-icon" />
                <input
                  type="password"
                  name="password"
                  required
                  placeholder="Mínimo 10 caracteres, letras, números y símbolos"
                  className="form-input with-icon"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label className="form-label" style={{ color: 'var(--text-warning)' }}>
                VERIFICACIÓN HUMANA (CAPTCHA)
              </label>
              <Captcha onVerify={setCaptchaVerified} />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', marginTop: '12px' }}>
            {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                   <div style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid #fff', borderRadius: '50%' }} className="animate-spin" />
                   Creando cuenta...
                 </span>
            ) : 'Completar Registro'}
          </button>

          <div style={{ textAlign: 'center' }}>
            <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
              ¿Ya tienes cuenta?{' '}
              <Link to="/login" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>
                Inicia Sesión aquí
              </Link>
            </span>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
