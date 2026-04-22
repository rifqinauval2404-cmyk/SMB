// FILE: frontend/src/pages/HomePage.tsx

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion'; // Import Motion untuk animasi tombol

// Pastikan path ini sesuai dengan lokasi file BlurText Anda
import BlurText from '../components/bits/BlurText';

import SchoolBackground from '../assets/bg.jpg';
import SMAN2Logo from '../assets/logosma2.png';
import SMBLogo from '../assets/logosmandaputih.png';

const HomePage: React.FC = () => {
    const [showDropdown, setShowDropdown] = useState(false);
    const navigate = useNavigate();

    const handleNavigation = (role: 'student' | 'teacher') => {
        if (role === 'student') {
            navigate('/loginstudent');
        } else {
            navigate('/login-guru');
        }
    };

    return (
        <div style={backgroundStyle}>
            {/* Style CSS manual untuk animasi lama dihapus karena diganti Framer Motion */}
            <style>
                {`
                    .nav-login-btn {
                        background-color: rgba(255, 255, 255, 0.1);
                        color: white;
                        padding: 10px 25px;
                        border: 1px solid rgba(255, 255, 255, 0.5);
                        border-radius: 8px;
                        cursor: pointer;
                        font-weight: bold;
                        transition: all 0.3s;
                        backdrop-filter: blur(5px);
                    }

                    .nav-login-btn:hover {
                        background-color: white;
                        color: #000;
                        border-color: white;
                    }

                    .dropdown-item {
                        background-color: white;
                        color: black;
                        transition: 0.3s;
                        padding: 12px;
                        cursor: pointer;
                        font-weight: bold;
                        text-align: center;
                    }

                    .dropdown-item:hover {
                        background-color: #f0f0f0 !important;
                        color: #000 !important;
                    }
                `}
            </style>

            {/* --- NAVBAR --- */}
            <nav style={navbarStyle}>
                <div style={navContainer}>
                    <div style={logoWrapper}>
                        <img src={SMAN2Logo} alt="Logo SMAN 2" style={navLogoStyle} />
                        <div style={{ width: '1px', height: '30px', backgroundColor: 'rgba(255,255,255,0.3)', margin: '0 5px' }} />
                        <img src={SMBLogo} alt="Logo SMB" style={navLogoStyleSMB} />
                    </div>

                    <div style={{ position: 'relative' }}>
                        <button
                            className="nav-login-btn"
                            onClick={() => setShowDropdown(!showDropdown)}
                        >
                            LOGIN {showDropdown ? '▲' : '▼'}
                        </button>

                        {showDropdown && (
                            <div style={navDropdownStyle}>
                                <div className="dropdown-item" onClick={() => handleNavigation('student')}>
                                    Login Siswa
                                </div>
                                <div className="dropdown-item" style={{ borderTop: '1px solid #eee' }} onClick={() => handleNavigation('teacher')}>
                                    Login Guru
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </nav>

            {/* --- MAIN CONTENT --- */}
            <div style={overlayStyle}>
                <main style={mainContentStyle} className="flex flex-col items-center justify-center">

                    {/* IMPLEMENTASI BLUR TEXT 1: Judul Kecil */}
                    <div className="mb-2">
                        <BlurText
                            text="Selamat datang di"
                            delay={50}
                            animateBy="words"
                            direction="top"
                            style={{fontSize: '32px', fontWeight: '300'}}
                            className="!text-8xl !font-light !text-white" />
                    </div>

                    {/* IMPLEMENTASI BLUR TEXT 2: Judul Besar */}
                    <div className="mb-8">
                        <BlurText
                            text="SMANDA BELAJAR"
                            delay={150}
                            animateBy="letters"
                            direction="bottom"
                            style={{ fontSize: '70px', fontWeight: '900' }}
                            className="!text-[180px] !font-black !text-white"
                        />
                    </div>

                    {/* IMPLEMENTASI MOTION BUTTON: Efek mirip BlurText */}
                    {/* Kita gunakan motion.button agar valid secara HTML (tidak menaruh <p> di dalam <button>) */}
                    <motion.button
                        style={exploreButtonStyle}
                        initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
                        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        transition={{ duration: 0.8, delay: 1, ease: "easeOut" }} // Delay 1 detik agar muncul setelah teks selesai
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => navigate('/loginstudent')}
                    >
                        Mulai Belajar
                    </motion.button>

                </main>
            </div>
        </div>
    );
};

// --- STYLES (Tetap sama, hanya yang bentrok dengan Tailwind di text yang dihapus) ---

const navbarStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '80px',
    backgroundColor: 'rgba(90, 56, 56, 0.2)',
    backdropFilter: 'blur(15px)',
    zIndex: 1000,
    display: 'flex',
    alignItems: 'center',
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
};

const navContainer: React.CSSProperties = {
    width: '100%',
    padding: '0 40px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
};

const logoWrapper: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
};

const navLogoStyle: React.CSSProperties = {
    height: '50px',
    width: 'auto'
};

const navLogoStyleSMB: React.CSSProperties = {
    height: '40px',
    width: 'auto'
};

const navDropdownStyle: React.CSSProperties = {
    position: 'absolute',
    top: '100%',
    right: 0,
    marginTop: '15px',
    width: '180px',
    backgroundColor: 'white',
    borderRadius: '10px',
    boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
    overflow: 'hidden',
    
};

const backgroundStyle: React.CSSProperties = {
    backgroundImage: `url(${SchoolBackground})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    height: '100vh',
    width: '100%'
};

const overlayStyle: React.CSSProperties = {
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    height: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center'
};

const mainContentStyle: React.CSSProperties = {
    textAlign: 'center',
    color: 'white',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
};


const exploreButtonStyle: React.CSSProperties = {
    backgroundColor: '#fff',
    color: '#000',
    padding: '16px 45px',
    border: 'none',
    borderRadius: '50px',
    fontSize: '1.1rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    marginTop: '30px'
};

export default HomePage;