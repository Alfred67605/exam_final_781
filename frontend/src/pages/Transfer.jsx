import React, { useState, useEffect } from 'react';
import { api, useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, ShieldAlert, ShieldCheck, Timer, UserCheck, AlertTriangle, User, Banknote, FileText, CheckCircle2 } from 'lucide-react';

// Helper para generar UUID v4 compatible con navegadores antiguos y modernos
const generateUuid = () => {
  try {
    return window.crypto.randomUUID();
  } catch (e) {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
};

const Transfer = () => {
  const { updateProfile } = useAuth();
  const navigate = useNavigate();

  // Estados del Formulario (Paso 1)
  const [destinatario, setDestinatario] = useState('');
  const [monto, setMonto] = useState('');
  const [descripcion, setDescripcion] = useState('');
  
  // Estados de Transferencia Creada (Paso 2)
  const [transfer, setTransfer] = useState(null);
  const [totpCode, setTotpCode] = useState('');
  const [timeLeft, setTimeLeft] = useState(0); // Temporizador de confirmación
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Efecto para el temporizador de cuenta regresiva (TTL 120s)
  useEffect(() => {
    if (!transfer || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setError('La solicitud de transferencia ha expirado.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [transfer, timeLeft]);

  // Paso 1: Iniciar transferencia
  const handleInitiate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const idempotencyKey = generateUuid();
      
      const { data } = await api.post('/transfers', {
        destinatario,
        monto: parseFloat(monto),
        descripcion
      }, {
        headers: { 'Idempotency-Key': idempotencyKey } // RS-05: Evita dobles cobros
      });

      setTransfer(data.data);
      setTimeLeft(data.data.expires_in);
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Error al iniciar la transferencia.');
    } finally {
      setLoading(false);
    }
  };

  // Paso 2: Confirmar transferencia
  const handleConfirm = async (e) => {
    e.preventDefault();
    if (timeLeft <= 0) return;
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const { data } = await api.post(`/transfers/${transfer.uuid}/confirm`, {
        totp_code: transfer.requires_totp ? totpCode : null
      });
      setSuccess(data.message || 'Transferencia procesada con éxito.');
      await updateProfile(); // Recargar saldo
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Error al confirmar la transferencia.');
    } finally {
      setLoading(false);
    }
  };

  // Paso 2: Cancelar transferencia
  const handleCancel = async () => {
    if (!transfer) return;
    setLoading(true);
    setError('');
    try {
      await api.post(`/transfers/${transfer.uuid}/cancel`);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Error al cancelar la transferencia.');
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
        maxWidth: '520px',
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

        {!transfer ? (
          // PASO 1: INICIAR TRANSFERENCIA
          <form onSubmit={handleInitiate} className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            <div style={{ textAlign: 'center', marginBottom: '8px' }}>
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
                <ArrowUpRight size={32} />
              </div>
              <h2 style={{ fontSize: '32px', color: '#ffffff', marginBottom: '8px' }}>Enviar Dinero</h2>
              <p style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>
                Envía saldo de forma segura a cualquier usuario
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
                <label className="form-label">CORREO O TELÉFONO DEL DESTINATARIO</label>
                <div className="form-input-wrapper">
                    <User size={18} className="form-icon" />
                    <input
                    type="text"
                    required
                    placeholder="ejemplo@securewallet.com o 70000003"
                    className="form-input with-icon"
                    value={destinatario}
                    onChange={(e) => setDestinatario(e.target.value)}
                    />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">MONTO A ENVIAR (BS.)</label>
                <div className="form-input-wrapper">
                    <Banknote size={18} className="form-icon" style={{ color: 'var(--primary)' }} />
                    <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    className="form-input with-icon"
                    style={{ fontSize: '24px', fontWeight: 700, color: 'var(--primary)' }}
                    value={monto}
                    onChange={(e) => setMonto(e.target.value)}
                    />
                </div>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  Límites: Mínimo 1.00 Bs. — Máximo 5,000.00 Bs.
                </span>
              </div>

              <div className="form-group">
                <label className="form-label">DESCRIPCIÓN (OPCIONAL)</label>
                <div className="form-input-wrapper" style={{ alignItems: 'flex-start' }}>
                    <FileText size={18} className="form-icon" style={{ marginTop: '14px' }} />
                    <textarea
                    placeholder="Ej. Pago de almuerzo"
                    className="form-input with-icon"
                    style={{ height: '90px', resize: 'none', paddingTop: '14px' }}
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px' }}>
                <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
                {loading ? 'Preparando envío...' : 'Continuar al Resumen'}
                </button>

                <button 
                type="button" 
                className="btn btn-secondary" 
                style={{ width: '100%' }}
                onClick={() => navigate('/')}
                >
                Volver
                </button>
            </div>
          </form>
        ) : (
          // PASO 2: MOSTRAR DESTINATARIO Y CONFIRMAR EXPLÍCITAMENTE (RF-07)
          <form onSubmit={handleConfirm} className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ textAlign: 'center', marginBottom: '8px' }}>
              <div style={{
                background: 'rgba(245, 158, 11, 0.1)',
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-warning)',
                marginBottom: '20px',
                boxShadow: '0 0 25px rgba(245, 158, 11, 0.15)'
              }}>
                <UserCheck size={32} />
              </div>
              <h2 style={{ fontSize: '28px', color: '#ffffff', marginBottom: '12px' }}>Confirma tu Envío</h2>
              <p style={{ fontSize: '15px', color: 'var(--text-secondary)' }}>
                Revisa los datos del destinatario con cuidado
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

            {/* Ficha Resumen Destinatario Premium */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '16px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Destinatario</span>
                <span style={{ fontSize: '16px', fontWeight: 700, color: '#ffffff' }}>{transfer.receiver.full_name}</span>
              </div>
              <div style={{ height: '1px', background: 'rgba(255,255,255,0.05)' }} />
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Correo asociado</span>
                <span style={{ fontSize: '14px', color: 'var(--text-primary)' }}>{transfer.receiver.email}</span>
              </div>
              <div style={{ height: '1px', background: 'rgba(255,255,255,0.05)' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Monto a enviar</span>
                <span style={{ fontSize: '22px', fontWeight: 800, color: 'var(--primary)' }}>{parseFloat(transfer.amount).toFixed(2)} Bs.</span>
              </div>
              <div style={{ height: '1px', background: 'rgba(255,255,255,0.05)' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Detalle</span>
                <span style={{ fontSize: '14px', color: 'var(--text-primary)', fontStyle: 'italic', textAlign: 'right', maxWidth: '60%' }}>
                    {transfer.description || 'Sin descripción'}
                </span>
              </div>
            </div>

            {/* Temporizador */}
            {timeLeft > 0 ? (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                color: 'var(--text-warning)',
                fontSize: '14px',
                padding: '12px',
                background: 'rgba(245, 158, 11, 0.05)',
                borderRadius: '8px',
                border: '1px solid rgba(245, 158, 11, 0.1)'
              }}>
                <Timer size={16} />
                <span>Tiempo restante para confirmar: <strong style={{ fontFamily: 'monospace', fontSize: '16px' }}>{timeLeft}s</strong></span>
              </div>
            ) : (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                color: 'var(--text-error)',
                fontSize: '14px',
                padding: '12px',
                background: 'rgba(239, 68, 68, 0.05)',
                borderRadius: '8px',
                border: '1px solid rgba(239, 68, 68, 0.1)'
              }}>
                <AlertTriangle size={16} />
                <span>Esta solicitud ha expirado. Debes iniciar otra.</span>
              </div>
            )}

            {/* Requerimiento TOTP (>500 Bs) */}
            {transfer.requires_totp && timeLeft > 0 && (
              <div className="form-group">
                <label className="form-label" style={{ color: 'var(--text-warning)', textAlign: 'center' }}>
                  ALTO MONTO DETECTADO: REQUIERE CÓDIGO TOTP
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="000 000"
                  className="form-input"
                  style={{ 
                    textAlign: 'center', 
                    letterSpacing: '10px', 
                    border: '1px solid rgba(245, 158, 11, 0.5)',
                    fontSize: '24px',
                    fontWeight: 700,
                    fontFamily: 'monospace'
                  }}
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/[^0-9]/g, ''))}
                />
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px' }}>
                <button 
                type="submit" 
                className="btn btn-primary" 
                disabled={loading || timeLeft <= 0} 
                style={{ width: '100%' }}
                >
                {loading ? 'Procesando...' : 'Confirmar Transferencia'}
                </button>

                <button 
                type="button" 
                className="btn btn-secondary" 
                style={{ width: '100%', borderColor: 'rgba(239, 68, 68, 0.3)', color: 'var(--text-error)' }}
                onClick={handleCancel}
                disabled={loading}
                >
                Cancelar y Volver
                </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Transfer;
