import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  LayoutDashboard, BookOpen, Calendar, Layers, Search,
  ChevronDown, ClipboardCheck, LogOut, User, GraduationCap, Clock
} from 'lucide-react';
import SmandaLogo from '../../assets/logosma2.png';

const StudentDashboard: React.FC = () => {
  const [courses, setCourses] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]); 
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const token = localStorage.getItem('lmsToken');
  const username = user.username || 'Siswa';

  const kelasSiswa = user.role === 'siswa' ? user.class_name || user.kelas : '';

  useEffect(() => {
    if (user.id && token) {
      fetchMyCourses();
      fetchMaterials(); 
    }
  }, []);

  // PERBAIKAN: Menyesuaikan path API jika di backend kamu tidak menggunakan prefix /dashboard
  // Dilihat dari screenshot, pastikan endpoint ini sesuai dengan yang terdaftar di backend (port 5000)
  const fetchMyCourses = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/dashboard/siswa/my-courses`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourses(response.data);
    } catch (error) {
      console.error("Error fetching courses:", error);
    }
  };

  const fetchMaterials = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/dashboard/siswa/materials`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAssignments(response.data);
    } catch (error) {
      console.error("Error fetching materials:", error);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/homepage');
  };

  return (
    <div style={pageContainer}>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
          body { font-family: 'Plus Jakarta Sans', sans-serif; background-color: #F0F2F5; margin: 0; overflow: hidden; }
          
          .bento-card { 
            background: white; 
            border-radius: 24px; 
            padding: 24px; 
            box-shadow: 0 4px 20px rgba(0,0,0,0.03); 
            border: 1px solid rgba(0,0,0,0.02);
            transition: transform 0.2s ease;
          }
          .bento-card:hover { transform: translateY(-2px); }

          .nav-item:hover { 
            background: #f8f9fa; 
            border-radius: 12px; 
            color: #432774 !important; 
          }

          .custom-scroll::-webkit-scrollbar { width: 6px; }
          .custom-scroll::-webkit-scrollbar-track { background: transparent; }
          .custom-scroll::-webkit-scrollbar-thumb { background: #E2E8F0; border-radius: 10px; }

          @media (max-width: 1024px) {
            .nav-links { display: none !important; }
            .sidebar-right { display: none !important; }
          }
          
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}
      </style>

      <header style={fixedNavbar}>
        <div style={navbarContainer} className="navbar-container">
          <img 
            src={SmandaLogo} 
            alt="Logo" 
            style={{ height: '60px', cursor: 'pointer' }} 
            onClick={() => navigate('/student-dashboard')}
          />

          <nav style={navLinks} className="nav-links">
            <div 
              style={navActive} 
              className="nav-item"
              onClick={() => navigate('/student-dashboard')}
            >
              <LayoutDashboard size={18} /> Dashboard
            </div>
            
            {/* PERBAIKAN: Agar tidak 404, arahkan ke mata pelajaran pertama yang ada di list */}
            <div 
              style={navItem} 
              className="nav-item" 
              onClick={() => {
                if (courses.length > 0) {
                  navigate(`/mata-pelajaran/${courses[0].subject_name.toLowerCase()}`);
                } else {
                  // Jika data belum load, tetap di dashboard agar tidak muncul halaman 404 putih
                  alert("Data mata pelajaran sedang dimuat...");
                }
              }}
            >
              <BookOpen size={18} /> Mata Pelajaran
            </div>

            <div style={navItem} className="nav-item" onClick={() => navigate('/jadwal')}>
              <Calendar size={18} /> Jadwal
            </div>
            <div style={navItem} className="nav-item" onClick={() => navigate('/jurusan')}>
              <Layers size={18} /> Jurusan
            </div>
          </nav>

          <div style={{ position: 'relative', marginLeft: 'auto' }}>
            <div
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              style={{ display: 'flex', alignItems: 'center', gap: '14px', cursor: 'pointer', userSelect: 'none' }}
            >
              <div style={avatarMini}>{username[0].toUpperCase()}</div>
              <div style={{ textAlign: 'left', lineHeight: '1.2' }}>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#2D3748' }}>{username}</div>
                <div style={{ fontSize: '11px', color: '#A0AEC0' }}>{kelasSiswa}</div>
              </div>
              <ChevronDown
                size={14}
                color="#A0AEC0"
                style={{ transform: isDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: '0.2s' }}
              />
            </div>

            {isDropdownOpen && (
              <div className="bento-card" style={dropdownStyle}>
                <div style={avatarLargeDropdown}>
                  <User size={30} color="white" />
                </div>
                <h3 style={{ margin: '10px 0 2px', fontSize: '16px', fontWeight: 700 }}>{username}</h3>
                <p style={{ color: '#A0AEC0', fontSize: '12px', margin: '0 0 15px' }}>{kelasSiswa}</p>
                <button onClick={handleLogout} style={logoutBtnSmall}>
                  <LogOut size={14} /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div style={mainWrapper}>
        <div style={leftContentArea} className="custom-scroll">
          <div style={leftStack}>
            <div className="bento-card" style={welcomeCard}>
              <div>
                <h1 style={titleStyle}>Dashboard Siswa</h1>
                <p style={subtitleStyle}>Selamat datang kembali, <strong>{username}</strong>! Cek aktivitasmu hari ini.</p>
              </div>
              <GraduationCap size={60} style={{ opacity: 0.2 }} />
            </div>

            <div className="bento-card" style={filterCard}>
              <div style={searchBarContainer}>
                <Search size={18} color="#A0AEC0" />
                <input type="text" placeholder="Cari tugas..." style={inputInvisible} />
              </div>
              <div style={filterGroup}>
                <div style={tagMini}>7 Hari Kedepan <ChevronDown size={14} /></div>
                <div style={tagMini}>Urut: Terdekat <ChevronDown size={14} /></div>
              </div>
            </div>

            <div className="bento-card" style={taskSection}>
              <h3 style={sectionTitle}>Daftar Tugas 🔥</h3>
              <div style={taskList}>
                {assignments.length > 0 ? assignments.map((task, i) => (
                  <div key={i} style={taskItem}>
                    <div style={taskIcon}><ClipboardCheck size={24} color="#432774" /></div>
                    <div style={{ flex: 1 }}>
                      <div style={taskCategory}>{task.mapel?.toUpperCase() || 'MAPEL'}</div>
                      <div style={taskName}>{task.judul}</div>
                      <div style={taskMeta}>
                        <User size={12} /> {task.guru} • <Clock size={12} /> {task.deadline ? new Date(task.deadline).toLocaleDateString('id-ID') : 'Tanpa Deadline'}
                      </div>
                    </div>
                    <div style={statusTag}>{task.type || 'Materi'}</div>
                  </div>
                )) : (
                  <div style={{ textAlign: 'center', padding: '40px 0' }}>
                    <ClipboardCheck size={40} color="#E2E8F0" style={{ marginBottom: '10px' }} />
                    <p style={{ fontSize: '14px', color: '#A0AEC0' }}>Belum ada tugas atau materi untuk kelasmu.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* SIDEBAR KANAN: Ini yang ada di gambar kedua kamu */}
        <aside style={rightSidebar} className="sidebar-right">
          <div style={{ padding: '0 0 20px 0' }}>
            <h3 style={{ ...sectionTitle, marginBottom: '5px' }}>Mata Pelajaran</h3>
            <p style={{ fontSize: '12px', color: '#A0AEC0' }}>Klik untuk melihat detail materi</p>
          </div>

          <div style={sidebarCourseList} className="custom-scroll">
            {courses.length > 0 ? courses.map((c, idx) => (
              <div 
                key={idx} 
                style={courseItemRowSidebar}
                onClick={() => navigate(`/mata-pelajaran/${c.subject_name.toLowerCase()}`)}
              >
                <div style={courseIcon}><BookOpen size={18} color="#432774" /></div>
                <div>
                  <div style={courseNameText}>{c.subject_name?.toUpperCase()}</div>
                  <div style={courseMetaText}>{c.teacher_name} ({c.kode_guru})</div>
                </div>
              </div>
            )) : (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <p style={{ fontSize: '12px', color: '#A0AEC0' }}>Memuat mata pelajaran...</p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

// --- STYLING (Tetap Sama) ---
const pageContainer: React.CSSProperties = { height: '100vh', display: 'flex', flexDirection: 'column' };
const fixedNavbar: React.CSSProperties = { height: '75px', backgroundColor: 'white', borderBottom: '1px solid #E2E8F0', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center', flexShrink: 0 };
const navbarContainer: React.CSSProperties = { width: '100%', maxWidth: '1400px', padding: '0 1px', display: 'flex', justifyContent: 'flex-start', alignItems: 'center', gap: '40px' };
const mainWrapper: React.CSSProperties = { display: 'flex', flex: 1, overflow: 'hidden' };
const leftContentArea: React.CSSProperties = { flex: 1, overflowY: 'auto', padding: '30px', paddingLeft: '8px' };
const leftStack: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '25px', maxWidth: '1000px', margin: '0 auto' };
const rightSidebar: React.CSSProperties = { width: '350px', backgroundColor: 'white', borderLeft: '1px solid #E2E8F0', padding: '30px', display: 'flex', flexDirection: 'column', height: '100%' };
const sidebarCourseList: React.CSSProperties = { flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' };
const courseItemRowSidebar: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: '15px', padding: '14px', borderRadius: '18px', background: '#F8FAFC', border: '1px solid transparent', cursor: 'pointer', transition: '0.2s' };
const navLinks: React.CSSProperties = { display: 'flex', gap: '10px' };
const navItem: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 15px', cursor: 'pointer', fontSize: '14px', color: '#666', fontWeight: 600 };
const navActive: React.CSSProperties = { ...navItem, background: '#F3EFFF', color: '#432774', borderRadius: '12px' };
const welcomeCard: React.CSSProperties = { background: 'linear-gradient(135deg, #432774 0%, #7451B0 100%)', padding: '30px', borderRadius: '24px', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' };
const titleStyle: React.CSSProperties = { fontSize: '28px', margin: 0, fontWeight: 700 };
const subtitleStyle: React.CSSProperties = { opacity: 0.8, marginTop: '10px' };
const filterCard: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center' };
const searchBarContainer: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: '10px', background: '#F5F7FA', padding: '12px 20px', borderRadius: '15px', width: '250px' };
const inputInvisible: React.CSSProperties = { border: 'none', background: 'transparent', outline: 'none', fontSize: '14px', width: '100%' };
const filterGroup: React.CSSProperties = { display: 'flex', gap: '10px' };
const tagMini: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: '6px', border: '1px solid #E2E8F0', padding: '8px 15px', borderRadius: '12px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' };
const taskSection: React.CSSProperties = { flex: 1 };
const sectionTitle: React.CSSProperties = { fontSize: '18px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px' };
const taskList: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '5px' };
const taskItem: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: '20px', padding: '15px 0', borderBottom: '1px solid #F1F5F9' };
const taskIcon: React.CSSProperties = { width: '50px', height: '50px', background: '#F3EFFF', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const taskCategory: React.CSSProperties = { fontSize: '11px', fontWeight: 700, color: '#432774' };
const taskName: React.CSSProperties = { fontSize: '16px', fontWeight: 600, color: '#2D3748' };
const taskMeta: React.CSSProperties = { fontSize: '12px', color: '#A0AEC0', display: 'flex', alignItems: 'center', gap: '5px', marginTop: '4px' };
const statusTag: React.CSSProperties = { background: '#FFF5F5', color: '#E53E3E', padding: '6px 14px', borderRadius: '10px', fontSize: '11px', fontWeight: 700 };
const avatarMini: React.CSSProperties = { width: '38px', height: '38px', background: '#432774', color: 'white', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 700 };
const courseIcon: React.CSSProperties = { width: '40px', height: '40px', background: 'white', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.03)' };
const courseNameText: React.CSSProperties = { fontSize: '14px', fontWeight: 700, color: '#2D3748' };
const courseMetaText: React.CSSProperties = { fontSize: '11px', color: '#A0AEC0' };
const dropdownStyle: React.CSSProperties = { position: 'absolute', top: '60px', right: 0, width: '200px', padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1100, animation: 'fadeIn 0.2s ease-out' };
const avatarLargeDropdown: React.CSSProperties = { width: '60px', height: '60px', background: '#432774', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const logoutBtnSmall: React.CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', background: '#FFF5F5', border: 'none', color: '#E53E3E', padding: '8px 20px', borderRadius: '10px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, width: '100%' };

export default StudentDashboard;