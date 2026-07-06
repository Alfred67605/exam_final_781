import React, { useState, useEffect } from 'react';
import { api } from '../context/AuthContext';
import { Shield, Users, Activity, Lock, Unlock, AlertCircle, ChevronLeft, ChevronRight, RefreshCw, LayoutDashboard } from 'lucide-react';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('users'); // 'users' or 'logs'
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Paginación
  const [usersPage, setUsersPage] = useState(1);
  const [usersTotalPages, setUsersTotalPages] = useState(1);
  const [logsPage, setLogsPage] = useState(1);
  const [logsTotalPages, setLogsTotalPages] = useState(1);
  
  const [actionLoading, setActionLoading] = useState(null); // UUID del usuario en acción

  const fetchUsers = async () => {
    try {
      const { data } = await api.get(`/admin/users?page=${usersPage}`);
      setUsers(data.data);
      setUsersTotalPages(data.meta?.last_page || 1);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchLogs = async () => {
    try {
      const { data } = await api.get(`/admin/audit-logs?page=${logsPage}`);
      setLogs(data.data);
      setLogsTotalPages(data.meta?.last_page || 1);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    setLoading(true);
    if (activeTab === 'users') {
      fetchUsers().finally(() => setLoading(false));
    } else {
      fetchLogs().finally(() => setLoading(false));
    }
  }, [activeTab, usersPage, logsPage]);

  const handleToggleBlock = async (uuid) => {
    setActionLoading(uuid);
    try {
      await api.patch(`/admin/users/${uuid}/block`);
      // Recargar lista local
      await fetchUsers();
    } catch (e) {
      alert(e.response?.data?.error || 'Error al cambiar estado del usuario.');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="dashboard-container animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* HEADER PANEL */}
      <div className="glass-card" style={{ padding: '32px', display: 'flex', alignItems: 'center', gap: '24px' }}>
        <div style={{
          background: 'linear-gradient(135deg, var(--warning) 0%, #d97706 100%)',
          backgroundColor: 'var(--text-warning)', // Fallback
          width: '64px',
          height: '64px',
          borderRadius: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ffffff',
          boxShadow: '0 4px 20px rgba(245, 158, 11, 0.3)'
        }}>
          <Shield size={32} />
        </div>
        <div>
          <h2 style={{ fontSize: '32px', color: '#ffffff', letterSpacing: '-0.02em' }}>Centro de Control (CISO)</h2>
          <p style={{ fontSize: '15px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Consola central de supervisión, auditoría y administración de riesgos.
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* TABS SELECTOR */}
          <div style={{ display: 'flex', gap: '16px' }}>
            <button
              onClick={() => setActiveTab('users')}
              className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-secondary'}`}
              style={{
                gap: '10px',
                fontSize: '15px',
                padding: '12px 24px',
                borderRadius: '12px'
              }}
            >
              <Users size={18} />
              Gestión de Usuarios
            </button>
            <button
              onClick={() => setActiveTab('logs')}
              className={`btn ${activeTab === 'logs' ? 'btn-primary' : 'btn-secondary'}`}
              style={{
                gap: '10px',
                fontSize: '15px',
                padding: '12px 24px',
                borderRadius: '12px'
              }}
            >
              <Activity size={18} />
              Bitácora de Auditoría
            </button>
          </div>

          {/* MAIN CONTENT AREA */}
          <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
              {loading ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 0', gap: '16px', color: 'var(--text-secondary)' }}>
                    <div style={{ width: '32px', height: '32px', border: '3px solid rgba(255, 255, 255, 0.1)', borderTop: '3px solid var(--primary)', borderRadius: '50%' }} className="animate-spin" />
                    <span style={{ fontSize: '15px' }}>Sincronizando registros...</span>
                </div>
              ) : (
                <div className="table-container animate-fade-in">
                  {activeTab === 'users' ? (
                    // TAB USUARIOS
                    <>
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>USUARIO (CORREO)</th>
                          <th>IDENTIFICACIÓN</th>
                          <th>TELÉFONO</th>
                          <th>ROL</th>
                          <th>SALDO</th>
                          <th>ESTADO</th>
                          <th style={{ textAlign: 'center' }}>ACCIONES</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((item) => (
                          <tr key={item.uuid}>
                            <td>
                              <div style={{ fontWeight: 600, color: '#ffffff', fontSize: '15px' }}>{item.full_name}</div>
                              <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{item.email}</div>
                            </td>
                            <td style={{ fontWeight: 500 }}>{item.ci}</td>
                            <td>{item.phone}</td>
                            <td>
                              <span style={{
                                fontSize: '12px',
                                fontWeight: 700,
                                color: item.role === 'ADMIN' ? 'var(--text-warning)' : 'var(--text-secondary)',
                                background: item.role === 'ADMIN' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(255,255,255,0.05)',
                                padding: '4px 10px',
                                borderRadius: '6px'
                              }}>
                                {item.role}
                              </span>
                            </td>
                            <td style={{ fontWeight: 700, color: 'var(--primary)' }}>
                              {item.wallet ? `${parseFloat(item.wallet.balance).toFixed(2)} Bs.` : 'N/A'}
                            </td>
                            <td>
                              {item.is_active ? (
                                <span className="status-badge status-completed">Activo</span>
                              ) : (
                                <span className="status-badge status-failed">Bloqueado</span>
                              )}
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <button
                                onClick={() => handleToggleBlock(item.uuid)}
                                disabled={actionLoading === item.uuid || item.role === 'ADMIN'}
                                className={`btn ${item.is_active ? 'btn-danger' : 'btn-primary'}`}
                                style={{
                                  padding: '8px 14px',
                                  fontSize: '13px',
                                  gap: '6px',
                                  borderRadius: '8px',
                                  width: '120px',
                                  opacity: item.role === 'ADMIN' ? 0.3 : 1
                                }}
                              >
                                {actionLoading === item.uuid ? (
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><RefreshCw size={14} className="animate-spin" />...</span>
                                ) : (
                                  item.is_active ? (
                                    <><Lock size={14} /> Bloquear</>
                                  ) : (
                                    <><Unlock size={14} /> Desbloquear</>
                                  )
                                )}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {/* Paginación de Usuarios */}
                    {usersTotalPages > 1 && (
                      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '20px', padding: '24px', borderTop: '1px solid var(--border-color)' }}>
                        <button
                          disabled={usersPage === 1}
                          onClick={() => setUsersPage(p => p - 1)}
                          className="btn btn-secondary"
                          style={{ padding: '10px 14px' }}
                        >
                          <ChevronLeft size={18} />
                        </button>
                        <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                          Página <strong style={{ color: 'var(--text-primary)' }}>{usersPage}</strong> de {usersTotalPages}
                        </span>
                        <button
                          disabled={usersPage === usersTotalPages}
                          onClick={() => setUsersPage(p => p + 1)}
                          className="btn btn-secondary"
                          style={{ padding: '10px 14px' }}
                        >
                          <ChevronRight size={18} />
                        </button>
                      </div>
                    )}
                    </>
                  ) : (
                    // TAB LOGS DE AUDITORÍA
                    <>
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>FECHA / HORA</th>
                          <th>EVENTO</th>
                          <th>USUARIO RESPONSABLE</th>
                          <th>DIRECCIÓN IP</th>
                          <th>USER AGENT</th>
                          <th>METADATOS</th>
                        </tr>
                      </thead>
                      <tbody>
                        {logs.map((log, index) => (
                          <tr key={index}>
                            <td style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                              {new Date(log.created_at).toLocaleString()}
                            </td>
                            <td style={{ fontWeight: 700, color: 'var(--primary)' }}>
                              {log.event}
                            </td>
                            <td>
                              {log.user ? (
                                <div>
                                  <div style={{ color: '#ffffff', fontWeight: 600 }}>{log.user.full_name}</div>
                                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{log.user.email}</div>
                                </div>
                              ) : (
                                <span style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>Sistema/Invitado</span>
                              )}
                            </td>
                            <td style={{ fontFamily: 'monospace', color: 'var(--text-warning)' }}>
                                {log.ip_address}
                            </td>
                            <td style={{ color: 'var(--text-secondary)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={log.user_agent}>
                              {log.user_agent}
                            </td>
                            <td>
                              {log.metadata ? (
                                <pre style={{
                                  margin: 0,
                                  fontFamily: 'monospace',
                                  fontSize: '11px',
                                  background: 'rgba(0,0,0,0.3)',
                                  border: '1px solid rgba(255,255,255,0.05)',
                                  padding: '8px 12px',
                                  borderRadius: '8px',
                                  color: 'var(--text-secondary)',
                                  maxWidth: '260px',
                                  overflowX: 'auto'
                                }}>
                                  {JSON.stringify(log.metadata, null, 2)}
                                </pre>
                              ) : (
                                <span style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>Sin metadatos</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {/* Paginación de Logs */}
                    {logsTotalPages > 1 && (
                       <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '20px', padding: '24px', borderTop: '1px solid var(--border-color)' }}>
                        <button
                          disabled={logsPage === 1}
                          onClick={() => setLogsPage(p => p - 1)}
                          className="btn btn-secondary"
                          style={{ padding: '10px 14px' }}
                        >
                          <ChevronLeft size={18} />
                        </button>
                        <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                          Página <strong style={{ color: 'var(--text-primary)' }}>{logsPage}</strong> de {logsTotalPages}
                        </span>
                        <button
                          disabled={logsPage === logsTotalPages}
                          onClick={() => setLogsPage(p => p + 1)}
                          className="btn btn-secondary"
                          style={{ padding: '10px 14px' }}
                        >
                          <ChevronRight size={18} />
                        </button>
                      </div>
                    )}
                    </>
                  )}
                </div>
              )}
          </div>
      </div>
    </div>
  );
};

export default AdminPanel;
