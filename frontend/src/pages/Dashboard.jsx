import React, { useState, useEffect } from 'react';
import { useAuth, api } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Wallet, ShieldCheck, ShieldAlert, ArrowUpRight, ArrowDownLeft, Landmark, RefreshCw, ChevronLeft, ChevronRight, Activity } from 'lucide-react';

const Dashboard = () => {
  const { user, updateProfile } = useAuth();
  const [balance, setBalance] = useState(0.00);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Paginación del historial (RF-08)
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  const fetchWalletDetails = async () => {
    try {
      const walletRes = await api.get('/wallet');
      setBalance(walletRes.data.data.balance);
    } catch (e) {
      console.error('Error loading wallet balance', e);
    }
  };

  const fetchHistory = async () => {
    try {
      const historyRes = await api.get(`/transactions?page=${page}`);
      setTransactions(historyRes.data.data);
      // Laravel pagination variables
      setTotalPages(historyRes.data.meta?.last_page || 1);
    } catch (e) {
      console.error('Error loading history', e);
    }
  };

  const reloadDashboard = async () => {
    setRefreshing(true);
    await Promise.all([updateProfile(), fetchWalletDetails(), fetchHistory()]);
    setRefreshing(false);
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchWalletDetails(), fetchHistory()]).finally(() => setLoading(false));
  }, [page]);

  if (loading && page === 1) {
    return (
      <div className="dashboard-container" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
            <div className="glass-card skeleton" style={{ minHeight: '220px' }}></div>
            <div className="glass-card skeleton" style={{ minHeight: '220px' }}></div>
        </div>
        <div className="glass-card skeleton" style={{ minHeight: '400px' }}></div>
      </div>
    );
  }

  return (
    <div className="dashboard-container animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* SECCIÓN SUPERIOR: SALDO + MFA + ACCIONES */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        
        {/* CARD DE BILLETERA (SALDO BS.) */}
        <div className="glass-card" style={{
          padding: '36px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          minHeight: '220px',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Decorative background circle */}
          <div style={{
            position: 'absolute',
            right: '-40px',
            bottom: '-40px',
            width: '160px',
            height: '160px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(16, 185, 129, 0.1) 0%, transparent 70%)',
          }} />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>
                SALDO DISPONIBLE
              </span>
              <h1 style={{ fontSize: '48px', fontWeight: 700, color: '#ffffff', marginTop: '4px', fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                {parseFloat(balance).toFixed(2)} <span style={{ fontSize: '20px', fontWeight: 500, color: 'var(--primary)' }}>Bs.</span>
              </h1>
            </div>
            <div style={{
              background: 'rgba(16, 185, 129, 0.1)',
              padding: '12px',
              borderRadius: '12px',
              color: 'var(--primary)',
              boxShadow: 'var(--glow-shadow)'
            }}>
              <Wallet size={28} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px', marginTop: '32px', position: 'relative', zIndex: 10 }}>
            <Link to="/topup" className="btn btn-primary" style={{ flex: 1, textDecoration: 'none' }}>
              <Landmark size={18} />
              Recargar
            </Link>
            <Link to="/transfer" className="btn btn-secondary" style={{ flex: 1, textDecoration: 'none' }}>
              <ArrowUpRight size={18} />
              Enviar Dinero
            </Link>
          </div>
        </div>

        {/* CARD DE SEGURIDAD (MFA / GOOGLE AUTHENTICATOR) */}
        <div className="glass-card" style={{
          padding: '36px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          minHeight: '220px',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Decorative background circle */}
          <div style={{
            position: 'absolute',
            right: '-40px',
            bottom: '-40px',
            width: '160px',
            height: '160px',
            borderRadius: '50%',
            background: user.totp_enabled ? 'radial-gradient(circle, rgba(59, 130, 246, 0.1) 0%, transparent 70%)' : 'radial-gradient(circle, rgba(239, 68, 68, 0.1) 0%, transparent 70%)',
          }} />

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>
                SEGURIDAD DE LA CUENTA
                </span>
                <div style={{
                    background: user.totp_enabled ? 'rgba(59, 130, 246, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    padding: '12px',
                    borderRadius: '12px',
                    color: user.totp_enabled ? 'var(--secondary)' : 'var(--text-error)',
                }}>
                    {user.totp_enabled ? <ShieldCheck size={28} /> : <ShieldAlert size={28} />}
                </div>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '16px' }}>
              {user.totp_enabled ? (
                <>
                  <div className="status-badge status-completed" style={{ background: 'rgba(59, 130, 246, 0.15)', color: 'var(--secondary)', borderColor: 'rgba(59, 130, 246, 0.3)' }}>
                    <ShieldCheck size={14} />
                    MFA Habilitado
                  </div>
                  <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>App Autenticadora Activa</span>
                </>
              ) : (
                <>
                  <div className="status-badge status-failed">
                    <ShieldAlert size={14} />
                    MFA Inactivo
                  </div>
                  <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Cuenta vulnerable</span>
                </>
              )}
            </div>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '16px', lineHeight: '1.6' }}>
              La autenticación en dos pasos protege tu cuenta exigiendo un código temporal al iniciar sesión y en transferencias de alto valor.
            </p>
          </div>

          {!user.totp_enabled && (
            <Link to="/mfa-setup" className="btn btn-primary" style={{
              background: 'linear-gradient(135deg, var(--secondary) 0%, #1e40af 100%)',
              boxShadow: '0 4px 15px rgba(59, 130, 246, 0.25)',
              marginTop: '24px',
              textDecoration: 'none',
              position: 'relative',
              zIndex: 10
            }}>
              Configurar Google Authenticator
            </Link>
          )}
        </div>

      </div>

      {/* HISTORIAL DE MOVIMIENTOS (RF-08) */}
      <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ padding: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
                background: 'rgba(255, 255, 255, 0.05)',
                padding: '12px',
                borderRadius: '12px',
                color: 'var(--text-primary)'
            }}>
                <Activity size={24} />
            </div>
            <div>
                <h3 style={{ fontSize: '22px', color: '#ffffff' }}>Historial de Movimientos</h3>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>Transacciones, recargas y envíos recientes</p>
            </div>
          </div>
          <button 
            onClick={reloadDashboard}
            disabled={refreshing}
            className="btn btn-secondary" 
            style={{ padding: '10px 16px', fontSize: '14px' }}
          >
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
            {refreshing ? 'Actualizando...' : 'Actualizar'}
          </button>
        </div>

        {transactions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-secondary)' }}>
            <div style={{ background: 'rgba(255,255,255,0.02)', width: '80px', height: '80px', borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                <Activity size={32} style={{ opacity: 0.5 }} />
            </div>
            <p style={{ fontSize: '16px' }}>Aún no has realizado movimientos en tu cuenta.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>FECHA</th>
                  <th>TIPO</th>
                  <th>DESCRIPCIÓN</th>
                  <th>CONTRAPARTE</th>
                  <th style={{ textAlign: 'right' }}>MONTO</th>
                  <th style={{ textAlign: 'right' }}>BALANCE RESULTANTE</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.uuid}>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                      {new Date(tx.created_at).toLocaleString()}
                    </td>
                    <td>
                      {tx.type === 'TOPUP' && (
                        <div className="status-badge status-completed" style={{ background: 'rgba(16, 185, 129, 0.1)' }}>
                          <Landmark size={12} /> Recarga
                        </div>
                      )}
                      {tx.type === 'TRANSFER_SENT' && (
                        <div className="status-badge status-failed">
                          <ArrowUpRight size={12} /> Envío
                        </div>
                      )}
                      {tx.type === 'TRANSFER_RECEIVED' && (
                        <div className="status-badge status-completed">
                          <ArrowDownLeft size={12} /> Recepción
                        </div>
                      )}
                    </td>
                    <td style={{ fontWeight: 500 }}>
                      {tx.description || <span style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>Sin descripción</span>}
                    </td>
                    <td>
                      {tx.counterpart ? (
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{tx.counterpart.full_name}</span>
                          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{tx.counterpart.email}</span>
                        </div>
                      ) : (
                        <span style={{ fontStyle: 'italic', color: 'var(--text-secondary)' }}>N/A</span>
                      )}
                    </td>
                    <td style={{ 
                      textAlign: 'right', 
                      fontWeight: 700, 
                      fontSize: '15px',
                      color: tx.type === 'TRANSFER_SENT' ? 'var(--text-error)' : 'var(--text-success)'
                    }}>
                      {tx.type === 'TRANSFER_SENT' ? '-' : '+'}{parseFloat(tx.amount).toFixed(2)} Bs.
                    </td>
                    <td style={{ textAlign: 'right', color: 'var(--text-secondary)', fontWeight: 600, fontSize: '15px' }}>
                      {parseFloat(tx.balance_after).toFixed(2)} Bs.
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Paginación */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '20px', padding: '24px', borderTop: '1px solid var(--border-color)' }}>
                <button
                  disabled={page === 1}
                  onClick={() => setPage(p => p - 1)}
                  className="btn btn-secondary"
                  style={{ padding: '10px 14px' }}
                >
                  <ChevronLeft size={18} />
                </button>
                <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                  Página <strong style={{ color: 'var(--text-primary)' }}>{page}</strong> de {totalPages}
                </span>
                <button
                  disabled={page === totalPages}
                  onClick={() => setPage(p => p + 1)}
                  className="btn btn-secondary"
                  style={{ padding: '10px 14px' }}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

    </div>
  );
};

export default Dashboard;
