// D:\LMSDUPE\frontend\src\pages\LoginPageGuru.tsx

import React, { useState, useContext } from 'react'; // Tambahkan useContext
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext'; // Sesuaikan path ini dengan letak AuthContext kamu

// Import aset
import SchoolBackground from '../../assets/bg.jpg';
import SmandaLogo from '../../assets/logosma2.png';

const LoginPageGuru: React.FC = () => {
  const [kode_guru, setKodeGuru] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  
  // Ambil fungsi login dari AuthContext
  const auth = useContext(AuthContext);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Mengirimkan kode_guru sesuai yang diminta req.body di backend
      const response = await axios.post('http://localhost:5000/api/auth/login-guru', {
        kode_guru: kode_guru.trim().toUpperCase(),
        password: password
      });

      // PERBAIKAN: Destrukturisasi data secara FLAT sesuai respon backend
      const { token, id, username, role, kode_guru: resKodeGuru } = response.data;

      if (!token) {
        throw new Error("Token tidak diterima dari server.");
      }

      // 1. Simpan ke LocalStorage (untuk persistensi saat refresh)
      localStorage.setItem('lmsToken', token);
      localStorage.setItem('lmsRole', role);
      localStorage.setItem('lmsUserId', id);
      localStorage.setItem('lmsUsername', username || resKodeGuru);
      localStorage.setItem('user', JSON.stringify(response.data));

      // 2. PERBAIKAN UTAMA: Update AuthContext agar ProtectedRoute memberikan izin akses
      if (auth && auth.login) {
        await auth.login(token, { id, username, role });
      }

      alert('Login Guru Berhasil!');
      
      // 3. Arahkan ke dashboard
      navigate('/gurudashboard');
      
    } catch (err: any) {
      const message = err.response?.data?.message || 'Kode Guru atau Password salah';
      setError(message);
      console.error("Login Error:", err.response?.data);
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
            font-size: 1.1rem;
            cursor: pointer;
          }
          .input-with-icon {
            padding-left: 40px !important;
            padding-right: 40px !important;
          }
          .btn-guru:hover {
            background-color: #333 !important;
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(0,0,0,0.3);
          }
          button:disabled { background-color: #555 !important; cursor: not-allowed; }
        `}
      </style>

      <div style={overlayStyle}>
        <div style={backButtonStyle} onClick={() => navigate('/homepage')}>
          &larr;
        </div>

        <div style={logoCornerStyle}>
          <img src={SmandaLogo} alt="Logo Smanda" style={logoImageStyle} />
        </div>

        <main style={mainContentStyle}>
          <div className="animate-pop" style={cardStyle}>
            <h2 style={titleStyle}>Login Guru</h2>

            <form onSubmit={handleLogin}>
              <div style={inputGroup}>
                <label style={labelStyle}>Kode Guru:</label>
                <div className="input-container">
                  <i className="bi bi-person-vcard input-icon-left"></i>
                  <input
                    type="text"
                    value={kode_guru}
                    onChange={(e) => setKodeGuru(e.target.value.toUpperCase())}
                    placeholder="Contoh: RSC"
                    className="input-with-icon"
                    style={inputFieldStyle}
                    maxLength={3}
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
                    placeholder="Masukkan password"
                    className="input-with-icon"
                    style={inputFieldStyle}
                    required
                  />
                  <i
                    className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'} input-icon-right`}
                    onClick={() => setShowPassword(!showPassword)}
                  ></i>
                </div>
              </div>

              {error && (
                <p style={errorText}>
                  <i className="bi bi-exclamation-circle me-1"></i> {error}
                </p>
              )}

              <button
                type="submit"
                className="btn-guru"
                style={buttonStyle}
                disabled={loading}
              >
                {loading ? (
                  <><span className="spinner-border spinner-border-sm me-2"></span> Memproses...</>
                ) : 'Masuk'}
              </button>
            </form>

            <p style={footerText}>
              Belum punya akun? <Link to="/register-guru" style={linkStyle}>Daftar di sini</Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
};

// --- STYLES ---
const backgroundStyle: React.CSSProperties = { backgroundImage: `url(${SchoolBackground})`, backgroundSize: 'cover', backgroundPosition: 'center', height: '100vh', width: '100%', display: 'flex', flexDirection: 'column' };
const overlayStyle: React.CSSProperties = { backgroundColor: 'rgba(0,0,0,0.6)', height: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', backdropFilter: 'blur(4px)' };
const backButtonStyle: React.CSSProperties = { position: 'absolute', top: '30px', left: '30px', color: 'white', fontSize: '3rem', cursor: 'pointer', fontWeight: 'bold', zIndex: 10 };
const logoCornerStyle: React.CSSProperties = { position: 'absolute', top: '30px', right: '30px', zIndex: 10 };
const logoImageStyle: React.CSSProperties = { height: '120px', width: 'auto' };
const mainContentStyle: React.CSSProperties = { flexGrow: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '-20px' };
const cardStyle: React.CSSProperties = { backgroundColor: 'white', padding: '40px', borderRadius: '15px', width: '380px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)', textAlign: 'center' };
const titleStyle: React.CSSProperties = { color: 'black', marginBottom: '25px', fontSize: '28px', fontWeight: 'bold' };
const inputGroup: React.CSSProperties = { textAlign: 'left', marginBottom: '20px' };
const labelStyle: React.CSSProperties = { display: 'block', color: '#333', fontWeight: 'bold', marginBottom: '8px', fontSize: '14px' };
const inputFieldStyle: React.CSSProperties = { width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #ddd', boxSizing: 'border-box', fontSize: '15px', outline: 'none' };
const buttonStyle: React.CSSProperties = { width: '100%', padding: '14px', backgroundColor: 'black', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px', fontSize: '16px', transition: '0.3s' };
const errorText: React.CSSProperties = { color: 'red', fontSize: '13px', marginBottom: '15px', fontWeight: '500', textAlign: 'left' };
const footerText: React.CSSProperties = { color: '#666', marginTop: '20px', fontSize: '14px' };
const linkStyle: React.CSSProperties = { color: '#000', fontWeight: 'bold', textDecoration: 'none' };

export default LoginPageGuru;