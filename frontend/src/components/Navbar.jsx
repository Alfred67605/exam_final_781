import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, User as UserIcon, Shield, Wallet as WalletIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <nav className="glass-card" style={{
      borderRadius: '0 0 24px 24px',
      borderTop: 'none',
      borderLeft: 'none',
      borderRight: 'none',
      padding: '20px 48px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      marginBottom: '32px'
    }}>
      <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          background: 'linear-gradient(135deg, var(--primary) 0%, #059669 100%)',
          width: '40px',
          height: '40px',
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ffffff',
          boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)'
        }}>
          <WalletIcon size={22} />
        </div>
        <span style={{
          fontFamily: 'var(--font-display)',
          fontSize: '22px',
          fontWeight: 700,
          color: '#ffffff',
          letterSpacing: '-0.02em'
        }}>
          SecureWallet
        </span>
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
        {user.role === 'ADMIN' && (
          <Link 
            to="/admin" 
            className="btn btn-secondary"
            style={{
              color: 'var(--text-warning)',
              borderColor: 'rgba(245, 158, 11, 0.3)',
              background: 'rgba(245, 158, 11, 0.05)',
              padding: '10px 16px',
              fontSize: '14px',
              gap: '8px'
            }}
          >
            <Shield size={18} />
            Administrador
          </Link>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: 'var(--bg-input)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--primary)'
          }}>
            <UserIcon size={20} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)' }}>
              {user.full_name}
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              {user.email}
            </span>
          </div>
        </div>

        <div style={{ width: '1px', height: '30px', background: 'var(--border-color)', margin: '0 8px' }} />

        <button 
          onClick={logout}
          className="btn btn-danger" 
          style={{ padding: '10px 16px', fontSize: '14px', gap: '8px' }}
        >
          <LogOut size={16} />
          Salir
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
