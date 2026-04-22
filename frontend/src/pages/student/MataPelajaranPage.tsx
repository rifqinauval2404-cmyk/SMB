// D:\LMSDUPE\frontend\src\pages\MataPelajaranPage.tsx

import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom'; // Tambahkan useLocation
import SmandaLogo from '../../assets/logosma2.png';

// Import background assets
import BgMatematika from '../../assets/bgmatematika.jpg';
import BgEkonomi from '../../assets/bgekonomi.jpg';
import BgBiologi from '../../assets/bgbiologi.jpg';
import BgFisika from '../../assets/bgfisika.jpg';
import BgMatematikaMinat from '../../assets/bgmatematika_minat.jpg';

const BG_MAP: Record<string, string> = {
    "matematika-wajib": BgMatematika,
    "ekonomi": BgEkonomi,
    "biologi": BgBiologi,
    "fisika": BgFisika,
    "matematika-minat": BgMatematikaMinat
};

const MataPelajaranPage: React.FC = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation(); // Inisialisasi useLocation
    const [showDropdown, setShowDropdown] = useState(false);
    const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

    const [materiDinamis, setMateriDinamis] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [kodeGuru, setKodeGuru] = useState("??");

    // Deteksi menu aktif untuk styling bold
    const isDashboardActive = location.pathname.includes('/studentdashboard');
    const isMataPelajaranActive = location.pathname.includes('/mata-pelajaran');

    // --- LOGIKA MENGAMBIL DATA USER DARI LOCALSTORAGE ---
    const rawUser = localStorage.getItem('user');
    const userSiswa = rawUser ? JSON.parse(rawUser) : {};
    const kelasSiswa = userSiswa.kelas || userSiswa.kelasId;

    useEffect(() => {
        if (id && kelasSiswa) {
            const loadData = async () => {
                setLoading(true);
                await Promise.all([fetchDataMateri(), fetchGuruPengampu()]);
                setLoading(false);
            };
            loadData();
        } else {
            setLoading(false);
        }
    }, [id, kelasSiswa]);

    const fetchDataMateri = async () => {
        try {
            const formattedMapelId = id ? id.toUpperCase() : '';
            const query = new URLSearchParams({
                mapelId: formattedMapelId,
                kelasId: kelasSiswa 
            }).toString();

            const response = await fetch(`http://localhost:5000/api/materials?${query}`);
            
            if (response.ok) {
                const data = await response.json();
                const grouped = groupDataByBab(data);
                setMateriDinamis(grouped);
            } else {
                setMateriDinamis([]);
            }
        } catch (error) {
            console.error("Gagal mengambil materi:", error);
            setMateriDinamis([]);
        }
    };

    const fetchGuruPengampu = async () => {
        try {
            const formattedMapelId = id ? id.toUpperCase() : '';
            const query = new URLSearchParams({
                mapelId: formattedMapelId,
                kelasId: kelasSiswa || ''
            }).toString();

            const response = await fetch(`http://localhost:5000/api/guru-pengampu/search?${query}`);
            const data = await response.json();

            if (data && data.kodeGuru) {
                setKodeGuru(data.kodeGuru);
            } else {
                setKodeGuru("??");
            }
        } catch (error) {
            setKodeGuru("--");
        }
    };

    const groupDataByBab = (data: any[]) => {
        if (!Array.isArray(data) || data.length === 0) return [];
        const groups: any = {};
        data.forEach(item => {
            const babId = item.bab || "1";
            if (!groups[babId]) {
                groups[babId] = {
                    id: babId,
                    nama: item.namaBab || `MATERI BAB ${babId}`,
                    items: []
                };
            }
            groups[babId].items.push({
                type: item.tipe || 'File',
                title: item.judul || 'Tanpa Judul',
                status: 'Belum Selesai',
                info: item.deskripsi,
                fileUrl: item.filePath
            });
        });
        return Object.values(groups);
    };

    const scrollToSection = (sectionId: string) => {
        const element = sectionRefs.current[sectionId];
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const displayTitle = id?.replace('-', ' ').toUpperCase();

    return (
        <div style={containerStyle}>
            <style>
                {`
                    .no-scrollbar::-webkit-scrollbar { display: none; }
                    .custom-sidebar-scroll::-webkit-scrollbar { width: 6px; }
                    .custom-sidebar-scroll::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 10px; }
                `}
            </style>

            <nav style={navbarStyle}>
                <div style={navLeftSection}>
                    <img src={SmandaLogo} alt="Logo" style={navLogoStyle} />
                    
                    {/* Mata Pelajaran Saya - Bold jika aktif */}
                    <span 
                        style={isMataPelajaranActive ? navItemActive : navItemStyle} 
                        onClick={() => navigate('/studentdashboard')} // Mengarah kembali ke daftar mapel di dashboard
                    >
                        Mata pelajaran saya
                    </span>

                    <div style={navItemStyle}>Jurusan <span>⌄</span></div>

                    {/* Dashboard - Bold jika aktif */}
                    <span 
                        style={isDashboardActive ? navItemActive : navItemStyle}
                        onClick={() => navigate('/studentdashboard')}
                    >
                        Dashboard
                    </span>
                </div>
                <div style={profileSection} onClick={() => setShowDropdown(!showDropdown)}>
                    <div style={profileCircle}>👤</div>
                </div>
            </nav>

            <div style={mainLayout}>
                <main className="no-scrollbar" style={leftColumnStyle}>
                    <div style={{ ...bannerCard, backgroundImage: `url(${BG_MAP[id?.toLowerCase() || ''] || BgMatematika})` }}>
                        <h1 style={heroTitle}>{displayTitle}</h1>
                        <div style={teacherAvatar}>{kodeGuru}</div>
                        <p style={teacherName}>Guru Pengampu</p>
                        <p style={academicYear}>Kelas: {kelasSiswa || 'Tidak Terdaftar'} | TA: 25/26</p>
                    </div>

                    <div style={tabContainer}>
                        <button style={activeTab}>Materi</button>
                        <button style={activeTab}>Nilai</button>
                    </div>

                    <div ref={(el) => { sectionRefs.current['deskripsi'] = el; }} style={sectionWrapper}>
                        <h3 style={sectionWrapperTitle}>DESKRIPSI MATA PELAJARAN</h3>
                        <div style={innerDescriptionBox}>
                            <p style={infoText}><strong>Status :</strong> Aktif</p>
                            <p style={infoText}><strong>Silahkan akses materi yang telah disediakan oleh guru.</strong></p>
                        </div>
                    </div>

                    {loading ? (
                        <p style={{ textAlign: 'center', padding: '20px' }}>Memuat data materi kelas {kelasSiswa}...</p>
                    ) : materiDinamis.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px', backgroundColor: 'white', borderRadius: '15px', border: '1px solid #E2E8F0' }}>
                            <p style={{ color: '#64748B', fontSize: '16px' }}>
                                Belum ada materi untuk mata pelajaran <strong>{displayTitle}</strong> di kelas <strong>{kelasSiswa}</strong>.
                            </p>
                            <p style={{ fontSize: '12px', color: '#94A3B8', marginTop: '10px' }}>
                                Pastikan Guru Pengampu sudah mengunggah materi untuk kelas ini.
                            </p>
                        </div>
                    ) : (
                        materiDinamis.map((m: any) => (
                            <div key={m.id} ref={(el) => { sectionRefs.current[m.id.toString()] = el; }} style={sectionWrapper}>
                                <h2 style={sectionWrapperTitle}>{m.id}. {m.nama}</h2>
                                <div style={itemsContainer}>
                                    {m.items.map((item: any, idx: number) => (
                                        <div key={idx}
                                            style={{ ...itemBorderBox, cursor: 'pointer' }}
                                            onClick={() => item.fileUrl && window.open(`http://localhost:5000/uploads/${item.fileUrl}`)}
                                        >
                                            <div style={itemHeaderRow}>
                                                <div style={iconBoxSquare}>
                                                    {item.type === 'Tugas' ? '⬆️' : '📄'}
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <div style={typeLabelSmall}>{item.type}</div>
                                                    <div style={itemTitleCoral}>{item.title}</div>
                                                </div>
                                                <div style={statusBadgeOutline}>{item.status}</div>
                                            </div>
                                            {item.info && <div style={infoDetailGrayBox}>{item.info}</div>}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))
                    )}
                    <div style={{ height: '100px' }} />
                </main>

                <aside className="custom-sidebar-scroll" style={rightColumnStyle}>
                    <div style={sidebarTitleRow}>
                        <span>Materi Pembelajaran</span>
                        <span style={{ cursor: 'pointer' }} onClick={() => navigate(-1)}>✕</span>
                    </div>

                    <div style={sidebarAccordionList}>
                        <div style={sidebarAccordionItem} onClick={() => scrollToSection('deskripsi')}>
                            <div style={accordionHeaderPurple}>DESKRIPSI MATA PELAJARAN <span>▲</span></div>
                            <div style={accordionBodyWhite}><div style={bulletItem}>○ Informasi Umum</div></div>
                        </div>

                        {materiDinamis.map((m: any) => (
                            <div key={m.id} style={sidebarAccordionItem} onClick={() => scrollToSection(m.id.toString())}>
                                <div style={accordionHeaderPurple}>{m.id}. {m.nama} <span>▲</span></div>
                                <div style={accordionBodyWhite}>
                                    {m.items.map((it: any, i: number) => (
                                        <div key={i} style={bulletItem}>○ {it.type}: {it.title}</div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </aside>
            </div>
        </div>
    );
};

// --- STYLES (Tetap Sama) ---
const containerStyle: React.CSSProperties = { height: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#F1F5F9' };
const navbarStyle: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'white', padding: '0 20px', height: '80px', borderBottom: '1px solid #E2E8F0' };
const navLeftSection: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: '20px' };
const navLogoStyle: React.CSSProperties = { height: '60px' };
const navItemStyle: React.CSSProperties = { color: '#64748B', fontSize: '18px', cursor: 'pointer' };
const navItemActive: React.CSSProperties = { color: 'black', fontWeight: 'bold', fontSize: '18px', cursor: 'pointer' };
const profileSection: React.CSSProperties = { display: 'flex', alignItems: 'center', cursor: 'pointer' };
const profileCircle: React.CSSProperties = { width: '35px', height: '35px', backgroundColor: '#E2E8F0', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center' };
const mainLayout: React.CSSProperties = { display: 'grid', gridTemplateColumns: '1fr 380px', flex: 1, overflow: 'hidden' };
const leftColumnStyle: React.CSSProperties = { padding: '25px', overflowY: 'auto' };
const bannerCard: React.CSSProperties = { height: '240px', borderRadius: '20px', backgroundSize: 'cover', backgroundPosition: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'white', position: 'relative', marginBottom: '20px', boxShadow: 'inset 0 0 0 1000px rgba(0,0,0,0.3)' };
const heroTitle: React.CSSProperties = { fontSize: '32px', fontWeight: 'bold' };
const teacherAvatar: React.CSSProperties = { width: '50px', height: '50px', backgroundColor: '#CBD5E1', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1E293B', fontWeight: 'bold', margin: '10px 0' };
const teacherName: React.CSSProperties = { fontSize: '16px', fontWeight: 'bold' };
const academicYear: React.CSSProperties = { fontSize: '12px', opacity: 0.9 };
const tabContainer: React.CSSProperties = { display: 'flex', gap: '10px', marginBottom: '25px' };
const activeTab: React.CSSProperties = { padding: '10px 30px', borderRadius: '10px', backgroundColor: 'white', border: '1px solid #E2E8F0', fontWeight: 'bold' };
const sectionWrapper: React.CSSProperties = { backgroundColor: 'white', borderRadius: '15px', padding: '25px', border: '1px solid #E2E8F0', marginBottom: '30px' };
const sectionWrapperTitle: React.CSSProperties = { fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' };
const innerDescriptionBox: React.CSSProperties = { border: '1px solid #F1F5F9', borderRadius: '12px', padding: '20px' };
const itemsContainer: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '15px' };
const itemBorderBox: React.CSSProperties = { border: '1px solid #E2E8F0', borderRadius: '12px', padding: '15px' };
const itemHeaderRow: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: '15px' };
const iconBoxSquare: React.CSSProperties = { width: '48px', height: '48px', backgroundColor: '#5B4382', borderRadius: '10px', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white', fontSize: '20px' };
const typeLabelSmall: React.CSSProperties = { fontSize: '12px', color: '#94A3B8' };
const itemTitleCoral: React.CSSProperties = { fontSize: '16px', fontWeight: 'bold', color: '#F87171' };
const statusBadgeOutline: React.CSSProperties = { fontSize: '10px', padding: '4px 8px', border: '1px solid #E2E8F0', borderRadius: '6px', color: '#94A3B8' };
const infoDetailGrayBox: React.CSSProperties = { backgroundColor: '#F1F5F9', padding: '12px', borderRadius: '8px', marginTop: '12px', fontSize: '12px', color: '#64748B' };
const infoText: React.CSSProperties = { fontSize: '14px', margin: '5px 0' };
const rightColumnStyle: React.CSSProperties = { backgroundColor: 'white', borderLeft: '1px solid #E2E8F0', padding: '25px', overflowY: 'auto' };
const sidebarTitleRow: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', marginBottom: '25px' };
const sidebarAccordionList: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '15px' };
const sidebarAccordionItem: React.CSSProperties = { border: '1px solid #E2E8F0', borderRadius: '12px', overflow: 'hidden', cursor: 'pointer' };
const accordionHeaderPurple: React.CSSProperties = { backgroundColor: '#7C5DA3', color: 'white', padding: '12px 15px', fontSize: '12px', fontWeight: 'bold', display: 'flex', justifyContent: 'space-between' };
const accordionBodyWhite: React.CSSProperties = { padding: '10px 15px', backgroundColor: 'white' };
const bulletItem: React.CSSProperties = { fontSize: '13px', color: '#64748B', margin: '8px 0' };

export default MataPelajaranPage;