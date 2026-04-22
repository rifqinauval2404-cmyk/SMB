// D:\LMSDUPE\frontend\src\pages\RegisterPageGuru.tsx

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

// Import aset
import SchoolBackground from '../../assets/bg.jpg';
import SmandaLogo from '../../assets/logosma2.png';

const RegisterPageGuru: React.FC = () => {
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [kodeGuru, setKodeGuru] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleNamaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fullNama = e.target.value;
    setNama(fullNama);

    // Logika otomatisasi Kode Guru
    const initials = fullNama
      .split(' ')
      .filter(word => word.length > 0)
      .map(word => word[0])
      .join('')
      .substring(0, 3)
      .toUpperCase();

    setKodeGuru(initials);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // PERBAIKAN: Mengirim role 'guru' agar sinkron dengan ProtectedRoute & Login
      // Pastikan field 'kode_guru' di backend sesuai dengan yang ada di tabel DB
      await axios.post('http://localhost:5000/api/auth/register', {
        username: nama,
        email,
        password,
        kodeGuru: kodeGuru,
        role: 'guru'         // Diubah dari 'teacher' ke 'guru' agar tidak null/salah role
      });

      alert(`Registrasi Berhasil! Kode Guru Anda adalah: ${kodeGuru}`);
      navigate('/login-guru');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal mendaftar. Periksa koneksi backend.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={backgroundStyle}>
      <style>
        {`
          @keyframes popIn {
            0% { opacity: 0; transform: scale(0.9) translateY(20px); }
            100% { opacity: 1; transform: scale(1) translateY(0); }
          }
          .animate-pop { animation: popIn 0.5s cubic-bezier(0.25, 1, 0.5, 1) forwards; }
          
          .input-container {
            position: relative;
            display: flex;
            align-items: center;
          }
          .input-icon-left {
            position: absolute;
            left: 12px;
            color: #666;
            font-size: 1.1rem;
          }
          .input-icon-right {
            position: absolute;
            right: 12px;
            color: #666;
            cursor: pointer;
            font-size: 1.1rem;
          }
          .input-with-icon {
            padding-left: 40px !important;
          }
          .input-with-eye {
            padding-right: 40px !important;
          }
          .btn-register:hover {
            background-color: #333 !important;
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(0,0,0,0.3);
          }
          button:disabled { background-color: #555 !important; cursor: not-allowed; }
        `}
      </style>

      <div style={overlayStyle}>
        <div style={backButtonStyle} onClick={() => navigate('/login-guru')}>
          &larr;
        </div>

        <div style={logoCornerStyle}>
          <img src={SmandaLogo} alt="Logo Smanda" style={logoImageStyle} />
        </div>

        <main style={mainContentStyle}>
          <div className="animate-pop" style={cardStyle}>
            <h2 style={titleStyle}>Registrasi Guru</h2>
            
            <form onSubmit={handleSubmit}>
              <div style={inputGroup}>
                <label style={labelStyle}>Nama Lengkap:</label>
                <div className="input-container">
                  <i className="bi bi-person input-icon-left"></i>
                  <input 
                    type="text" 
                    value={nama} 
                    onChange={handleNamaChange} 
                    placeholder="Nama Lengkap" 
                    className="input-with-icon"
                    style={inputFieldStyle} 
                    required 
                  />
                </div>
              </div>

              <div style={inputGroup}>
                <label style={labelStyle}>Email:</label>
                <div className="input-container">
                  <i className="bi bi-envelope input-icon-left"></i>
                  <input 
                    type="email" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    placeholder="Alamat Email" 
                    className="input-with-icon"
                    style={inputFieldStyle} 
                    required 
                  />
                </div>
              </div>

              <div style={inputGroup}>
                <label style={labelStyle}>Password:</label>
                <div className="input-container">
                  <i className="bi bi-lock input-icon-left"></i>
                  <input 
                    type={showPassword ? "text" : "password"} 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    placeholder="Kata Sandi" 
                    className="input-with-icon input-with-eye"
                    style={inputFieldStyle} 
                    required 
                  />
                  <i 
                    className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'} input-icon-right`}
                    onClick={() => setShowPassword(!showPassword)}
                  ></i>
                </div>
              </div>

              <div style={inputGroup}>
                <label style={labelStyle}>Kode Guru (Otomatis):</label>
                <div className="input-container">
                  <i className="bi bi-person-vcard input-icon-left"></i>
                  <input 
                    type="text" 
                    value={kodeGuru} 
                    readOnly 
                    placeholder="Kode" 
                    className="input-with-icon"
                    style={{...inputFieldStyle, backgroundColor: '#f8f9fa', color: '#6c757d', cursor: 'not-allowed'}} 
                  />
                </div>
              </div>

              {error && (
                <p style={errorText}>
                  <i className="bi bi-exclamation-triangle me-1"></i> {error}
                </p>
              )}

              <button 
                type="submit" 
                className="btn-register"
                style={buttonStyle} 
                disabled={loading}
              >
                {loading ? (
                  <><span className="spinner-border spinner-border-sm me-2"></span> Memproses...</>
                ) : 'Daftar Sekarang'}
              </button>
            </form>

            <p style={footerText}>
              Sudah punya akun? <Link to="/login-guru" style={linkStyle}>Login di sini</Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
};

// Styles tetap sama seperti sebelumnya...
const backgroundStyle: React.CSSProperties = { backgroundImage: `url(${SchoolBackground})`, backgroundSize: 'cover', backgroundPosition: 'center', height: '100vh', width: '100%', display: 'flex', flexDirection: 'column' };
const overlayStyle: React.CSSProperties = { backgroundColor: 'rgba(0,0,0,0.6)', height: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', backdropFilter: 'blur(4px)' };
const backButtonStyle: React.CSSProperties = { position: 'absolute', top: '30px', left: '30px', color: 'white', fontSize: '3rem', cursor: 'pointer', fontWeight: 'bold', zIndex: 10 };
const logoCornerStyle: React.CSSProperties = { position: 'absolute', top: '30px', right: '30px', zIndex: 10 };
const logoImageStyle: React.CSSProperties = { height: '120px', width: 'auto' };
const mainContentStyle: React.CSSProperties = { flexGrow: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '10px' };
const cardStyle: React.CSSProperties = { backgroundColor: 'white', padding: '30px 40px', borderRadius: '15px', width: '420px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)', textAlign: 'center' };
const titleStyle: React.CSSProperties = { color: 'black', marginBottom: '20px', fontSize: '26px', fontWeight: 'bold' };
const inputGroup: React.CSSProperties = { textAlign: 'left', marginBottom: '14px' };
const labelStyle: React.CSSProperties = { display: 'block', color: '#333', fontWeight: 'bold', marginBottom: '6px', fontSize: '13px' };
const inputFieldStyle: React.CSSProperties = { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', boxSizing: 'border-box', fontSize: '14px', transition: '0.3s', outline: 'none' };
const buttonStyle: React.CSSProperties = { width: '100%', padding: '14px', backgroundColor: 'black', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', marginTop: '15px', fontSize: '16px', transition: '0.3s' };
const errorText: React.CSSProperties = { color: '#dc3545', fontSize: '13px', marginTop: '8px', fontWeight: '500', textAlign: 'left' };
const footerText: React.CSSProperties = { color: '#666', marginTop: '20px', fontSize: '14px' };
const linkStyle: React.CSSProperties = { color: '#000', fontWeight: 'bold', textDecoration: 'none' };

export default RegisterPageGuru;