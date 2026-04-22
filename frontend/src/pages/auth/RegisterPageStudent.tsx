// D:\LMSDUPE\frontend\src\pages\RegisterPageStudent.tsx

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

// Import aset
import SchoolBackground from '../../assets/bg.jpg';
import SmandaLogo from '../../assets/logosma2.png';

const RegisterPageStudent: React.FC = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [kelas, setKelas] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const API_URL = 'http://localhost:5000/api/auth/register';

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        // PERBAIKAN: Nama properti harus sesuai dengan yang diminta authController
        const dataToSend = {
            username: username,
            email: email,
            password: password,
            className: kelas.toUpperCase(), // Ubah dari 'kelas' menjadi 'className'
            role: 'siswa'
        };

        try {
            const response = await axios.post(API_URL, dataToSend);
            if (response.status === 201 || response.status === 200) {
                alert('Registrasi berhasil! Silakan Login.');
                navigate('/loginstudent');
            }
        } catch (err: any) {
            // Menampilkan pesan error spesifik dari backend jika ada
            const errorMessage = err.response?.data?.message || 'Gagal terhubung ke server.';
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
                }
                .input-with-icon {
                    padding-left: 40px !important;
                }
                .btn-register:hover {
                    background-color: #333 !important;
                    transform: translateY(-2px);
                    box-shadow: 0 5px 15px rgba(0,0,0,0.3);
                }
                `}
            </style>
            
            <div style={overlayStyle}>
                <div style={backButtonStyle} onClick={() => navigate('/loginstudent')}> &larr; </div>

                <Link to="/" style={logoContainerStyle}>
                    <img src={SmandaLogo} alt="Logo Smanda" style={logoStyle} />
                </Link>

                <main style={mainContentStyle}>
                    <div className="animate-pop" style={loginContainerStyle}>
                        <h2 style={titleStyle}>Registrasi Siswa</h2>

                        <form onSubmit={handleSubmit} style={{ width: '100%' }}>
                            {/* USERNAME */}
                            <div style={inputGroupStyle}>
                                <label style={labelStyle}>Username:</label>
                                <div className="input-container">
                                    <i className="bi bi-person input-icon-left"></i>
                                    <input
                                        type="text"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        required
                                        className="input-with-icon"
                                        style={inputFieldStyle}
                                        placeholder="Username"
                                    />
                                </div>
                            </div>

                            {/* KELAS */}
                            <div style={inputGroupStyle}>
                                <label style={labelStyle}>Kelas:</label>
                                <div className="input-container">
                                    <i className="bi bi-mortarboard input-icon-left"></i>
                                    <input
                                        type="text"
                                        value={kelas}
                                        onChange={(e) => setKelas(e.target.value)}
                                        required
                                        className="input-with-icon"
                                        style={inputFieldStyle}
                                        placeholder="Contoh: MIA 1 atau IIS 2"
                                    />
                                </div>
                            </div>

                            {/* EMAIL */}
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
                                        placeholder="Email Anda"
                                    />
                                </div>
                            </div>

                            {/* PASSWORD */}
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
                                        placeholder="Kata Sandi"
                                    />
                                    <i 
                                        className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'} input-icon-right`}
                                        onClick={() => setShowPassword(!showPassword)}
                                    ></i>
                                </div>
                            </div>

                            {error && <div style={errorAlertStyle}><i className="bi bi-exclamation-triangle-fill me-2"></i>{error}</div>}

                            <button type="submit" className="btn-register" style={submitButtonStyle} disabled={loading}>
                                {loading ? (
                                    <><span className="spinner-border spinner-border-sm me-2"></span> Memproses...</>
                                ) : 'Daftar Sekarang'}
                            </button>
                        </form>

                        <p style={toggleTextStyle}>
                            Sudah punya akun? <Link to="/loginstudent" style={toggleLinkStyle}> Login di sini</Link>
                        </p>
                    </div>
                </main>
            </div>
        </div>
    );
};

// --- STYLES (Tetap sama) ---
const backgroundStyle: React.CSSProperties = { backgroundImage: `url(${SchoolBackground})`, backgroundSize: 'cover', backgroundPosition: 'center', height: '100vh', display: 'flex', flexDirection: 'column' };
const overlayStyle: React.CSSProperties = { backgroundColor: 'rgba(0, 0, 0, 0.7)', height: '100vh', width: '100%', display: 'flex', flexDirection: 'column', color: 'white', backdropFilter: 'blur(4px)' };
const logoContainerStyle: React.CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'flex-end' };
const logoStyle: React.CSSProperties = { height: '130px', marginRight: '15px' };
const backButtonStyle: React.CSSProperties = { position: 'absolute', top: '10px', left: '40px', fontSize: '3em', color: 'white', cursor: 'pointer', zIndex: 10, padding: '10px' };
const mainContentStyle: React.CSSProperties = { flexGrow: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '0px' };
const loginContainerStyle: React.CSSProperties = { backgroundColor: 'white', padding: '30px 40px', borderRadius: '15px', boxShadow: '0 10px 25px rgba(0, 0, 0, 0.5)', display: 'flex', flexDirection: 'column', width: '400px', textAlign: 'center' };
const titleStyle: React.CSSProperties = { color: '#000', marginBottom: '20px', fontSize: '1.8em', fontWeight: 'bold' };
const inputGroupStyle: React.CSSProperties = { marginBottom: '15px', textAlign: 'left' };
const labelStyle: React.CSSProperties = { display: 'block', marginBottom: '5px', color: '#333', fontWeight: 'bold', fontSize: '14px' };
const inputFieldStyle: React.CSSProperties = { padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '15px', width: '100%', boxSizing: 'border-box', outline: 'none' };
const errorAlertStyle: React.CSSProperties = { color: '#721c24', backgroundColor: '#f8d7da', border: '1px solid #f5c6cb', padding: '10px', borderRadius: '8px', marginTop: '10px', fontSize: '13px', textAlign: 'left' };
const submitButtonStyle: React.CSSProperties = { backgroundColor: '#000', color: 'white', padding: '12px', borderRadius: '8px', border: 'none', marginTop: '20px', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold', width: '100%', transition: '0.3s' };
const toggleTextStyle: React.CSSProperties = { textAlign: 'center', marginTop: '20px', fontSize: '0.9em', color: '#666' };
const toggleLinkStyle: React.CSSProperties = { color: '#000', textDecoration: 'none', fontWeight: 'bold' };

export default RegisterPageStudent;