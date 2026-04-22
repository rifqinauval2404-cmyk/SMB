// D:\LMSDUPE\frontend\src\pages\LoginPageStudent.tsx

import React, { useState, useContext } from 'react'; // Menambahkan useContext
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext'; // Mengimpor AuthContext

// Import aset
import SchoolBackground from '../../assets/bg.jpg';
import SmandaLogo from '../../assets/logosma2.png';

const LoginPageStudent: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false); // State untuk toggle mata
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const auth = useContext(AuthContext); // Inisialisasi AuthContext
  const API_URL = 'http://localhost:5000/api/auth/login-student';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await axios.post(API_URL, { email, password });
      const { token, user } = response.data;

      // --- PERBAIKAN: Sinkronisasi dengan AuthContext ---
      if (auth) {
        auth.login(token, user);
      }
      // --------------------------------------------------

      localStorage.setItem('lmsToken', token);
      localStorage.setItem('lmsRole', user.role);
      localStorage.setItem('lmsUsername', user.username);
      localStorage.setItem('user', JSON.stringify(user));

      if (user.role === 'siswa' || user.role === 'student') {
        navigate('/studentdashboard');
      } else if (user.role === 'guru' || user.role === 'teacher') {
        navigate('/gurudashboard');
      } else {
        setError("Role pengguna tidak dikenali.");
      }

    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Email atau Password salah.';
      setError(errorMessage);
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
          
          /* Style untuk pembungkus input agar icon bisa di dalam */
          .input-container {
            position: relative;
            display: flex;
            align-items: center;
          }
          .input-icon-left {
            position: absolute;
            left: 12px;
            color: #666;
            font-size: 1.2rem;
          }
          .input-icon-right {
            position: absolute;
            right: 12px;
            color: #666;
            cursor: pointer;
            font-size: 1.2rem;
          }
          .input-with-icon {
            padding-left: 40px !important; /* Beri ruang untuk icon kiri */
            padding-right: 40px !important; /* Beri ruang untuk icon mata */
          }
          .btn-login:hover {
            background-color: #333 !important;
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(0,0,0,0.3);
          }
        `}
      </style>

      <div style={overlayStyle}>
        <div style={backButtonStyle} onClick={() => navigate('/homepage')}>
          &larr;
        </div>

        <Link to="/" style={logoContainerStyle}>
          <img src={SmandaLogo} alt="Logo Smanda" style={logoStyle} />
        </Link>

        <main style={mainContentStyle}>
          <div className="animate-pop" style={loginContainerStyle}>
            <h2 style={titleStyle}>Login Siswa</h2>

            <form onSubmit={handleSubmit} style={{ width: '100%' }}>

              {/* INPUT EMAIL DENGAN ICON SURAT */}
              <div style={inputGroupStyle}>
                <label style={labelStyle}>Email:</label>
                <div className="input-container">
                  <i className="bi bi-envelope input-icon-left"></i>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="input-with-icon"
                    style={inputFieldStyle}
                    placeholder="Masukkan email Anda"
                  />
                </div>
              </div>

              {/* INPUT PASSWORD DENGAN ICON GEMBOK & MATA */}
              <div style={inputGroupStyle}>
                <label style={labelStyle}>Password:</label>
                <div className="input-container">
                  <i className="bi bi-lock input-icon-left"></i>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="input-with-icon"
                    style={inputFieldStyle}
                    placeholder="Masukkan kata sandi Anda"
                  />
                  <i
                    className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'} input-icon-right`}
                    onClick={() => setShowPassword(!showPassword)}
                  ></i>
                </div>
              </div>

              {error && (
                <p style={{ color: 'red', marginBottom: '10px', fontSize: '14px', textAlign: 'left' }}>
                  <i className="bi bi-exclamation-circle me-1"></i> {error}
                </p>
              )}

              <button
                type="submit"
                className="btn-login"
                style={submitButtonStyle}
                disabled={loading}
              >
                {loading ? (
                  <><span className="spinner-border spinner-border-sm me-2"></span> Memproses...</>
                ) : 'Masuk'}
              </button>
            </form>

            <p style={toggleTextStyle}>
              Belum punya akun?
              <Link to="/registerstudent" style={toggleLinkStyle}> Daftar di sini</Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
};

// --- STYLES ---
const backgroundStyle: React.CSSProperties = { backgroundImage: `url(${SchoolBackground})`, backgroundSize: 'cover', backgroundPosition: 'center', height: '100vh', display: 'flex', flexDirection: 'column' };
const overlayStyle: React.CSSProperties = { backgroundColor: 'rgba(0, 0, 0, 0.7)', height: '100vh', width: '100%', display: 'flex', flexDirection: 'column', color: 'white', position: 'relative', backdropFilter: 'blur(3px)' };
const logoContainerStyle: React.CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'flex-end' };
const logoStyle: React.CSSProperties = { height: '130px', marginRight: '15px' };
const backButtonStyle: React.CSSProperties = { position: 'absolute', top: '10px', left: '40px', fontSize: '3em', color: 'white', cursor: 'pointer', zIndex: 10, padding: '10px' };
const mainContentStyle: React.CSSProperties = { flexGrow: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '-50px' };
const loginContainerStyle: React.CSSProperties = { backgroundColor: 'white', padding: '40px', borderRadius: '15px', width: '380px', textAlign: 'center', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' };
const titleStyle: React.CSSProperties = { color: '#000', marginBottom: '25px', fontSize: '2em', fontWeight: 'bold' };
const inputGroupStyle: React.CSSProperties = { marginBottom: '20px', textAlign: 'left' };
const labelStyle: React.CSSProperties = { display: 'block', marginBottom: '8px', color: '#333', fontWeight: 'bold', fontSize: '14px' };
const inputFieldStyle: React.CSSProperties = { padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '15px', width: '100%', boxSizing: 'border-box', outline: 'none', transition: 'border-color 0.3s' };
const submitButtonStyle: React.CSSProperties = { backgroundColor: '#000', color: 'white', padding: '12px', borderRadius: '8px', border: 'none', marginTop: '10px', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold', width: '100%', transition: '0.3s' };
const toggleTextStyle: React.CSSProperties = { textAlign: 'center', marginTop: '25px', fontSize: '0.9em', color: '#666' };
const toggleLinkStyle: React.CSSProperties = { color: '#000', textDecoration: 'none', fontWeight: 'bold' };

export default LoginPageStudent;