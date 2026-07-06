import React, { useState, useEffect, useRef } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';

const Captcha = ({ onVerify }) => {
  const canvasRef = useRef(null);
  const [captchaText, setCaptchaText] = useState('');
  const [userInput, setUserInput] = useState('');
  const [error, setError] = useState('');

  const generateRandomChar = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    return chars.charAt(Math.floor(Math.random() * chars.length));
  };

  const drawCaptcha = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Background
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw interference lines
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.strokeStyle = `rgba(0,0,0, ${Math.random() * 0.2})`;
      ctx.lineWidth = Math.random() * 3;
      ctx.stroke();
    }
    
    // Draw interference dots
    for (let i = 0; i < 50; i++) {
      ctx.beginPath();
      ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, Math.random() * 2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,0,0, ${Math.random() * 0.2})`;
      ctx.fill();
    }

    let text = '';
    const textLength = 6;
    
    for (let i = 0; i < textLength; i++) {
      const char = generateRandomChar();
      text += char;
      
      const fontSize = 24 + Math.random() * 10;
      ctx.font = `bold ${fontSize}px monospace`;
      
      // Random colors for characters
      const colors = ['#0f172a', '#1e293b', '#334155', '#475569', '#0284c7'];
      ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
      
      ctx.save();
      // Translate and rotate for distortion
      ctx.translate(20 + i * 35, 30 + Math.random() * 10);
      ctx.rotate((Math.random() - 0.5) * 0.4);
      ctx.fillText(char, 0, 0);
      ctx.restore();
    }
    
    setCaptchaText(text);
    setUserInput('');
    setError('');
    onVerify(false); // Reset parent verification state
  };

  useEffect(() => {
    drawCaptcha();
  }, []);

  const handleChange = (e) => {
    const val = e.target.value;
    setUserInput(val);
    
    if (val.length === captchaText.length) {
      if (val === captchaText) {
        setError('');
        onVerify(true);
      } else {
        setError('Los caracteres no coinciden.');
        onVerify(false);
      }
    } else {
      setError('');
      onVerify(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: '#ffffff',
        border: '1px solid var(--border-color)',
        padding: '8px',
        borderRadius: '12px'
      }}>
        <canvas 
          ref={canvasRef} 
          width="240" 
          height="60" 
          style={{ borderRadius: '8px', cursor: 'pointer' }}
          onClick={drawCaptcha}
          title="Haz clic para cambiar la imagen"
        />
        <button 
          type="button" 
          onClick={drawCaptcha}
          style={{
            background: 'rgba(56, 189, 248, 0.1)',
            border: 'none',
            color: 'var(--primary)',
            padding: '12px',
            borderRadius: '50%',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: '8px'
          }}
        >
          <RefreshCw size={20} />
        </button>
      </div>
      
      <div className="form-input-wrapper">
        <ShieldCheck size={18} className="form-icon" style={{ color: userInput === captchaText ? 'var(--text-success)' : 'var(--text-secondary)' }} />
        <input 
          type="text" 
          placeholder="Escribe el texto de la imagen"
          value={userInput}
          onChange={handleChange}
          className="form-input with-icon"
          required
          style={{
             borderColor: userInput === captchaText ? 'var(--text-success)' : (error ? 'var(--text-error)' : 'var(--border-color)'),
             boxShadow: userInput === captchaText ? '0 0 0 2px rgba(16, 185, 129, 0.2)' : 'none'
          }}
        />
      </div>
      {error && <span style={{ fontSize: '12px', color: 'var(--text-error)' }}>{error}</span>}
      {userInput === captchaText && <span style={{ fontSize: '12px', color: 'var(--text-success)' }}>CAPTCHA verificado correctamente.</span>}
    </div>
  );
};

export default Captcha;
