import React, { useState, useEffect } from 'react';
import {
  Plus, Search, FileText, Video,
  Users, Clock, Calendar, ChevronRight,
  BookOpen, Edit3, Trash2, LayoutDashboard,
  ChevronDown, LogOut, User, X, AlertCircle
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import SmandaLogo from '../../assets/logosma2.png';

const MapelPageGuru: React.FC = () => {
  const navigate = useNavigate();
  const { mapelId, kelasId } = useParams();
  const [activeTab, setActiveTab] = useState('materi');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // --- STATE DATA ---
  const [subjects, setSubjects] = useState<any[]>([]);
  const [materi, setMateri] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMateri, setLoadingMateri] = useState(true);

  // --- STATE MODAL & FORM TAMBAH ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formMateri, setFormMateri] = useState({
    title: '',
    type: 'dokumen', // internal state: dokumen, video, tugas
    description: '',
    deadline: '',
    file: null as File | null
  });

  // --- LOGIKA USER ---
  const userData = localStorage.getItem('user');
  const user = userData ? JSON.parse(userData) : null;
  const username = user?.username || user?.full_name || 'Guru';
  const kodeGuru = user?.kode_guru || user?.kodeGuru || 'YBD';

  // --- FETCH DATA ---
  const fetchMateri = async () => {
    if (!kelasId || subjects.length === 0) return; // Tunggu sampai subjects terisi

    try {
      setLoadingMateri(true);
      const token = localStorage.getItem('lmsToken');

      // 1. CARI ID ASLI (ANGKA) DARI DAFTAR SUBJECTS
      const currentClass = subjects.find(
        (s) => s.class_name.toLowerCase().replace(/\s+/g, '-') === kelasId
      );

      // 2. JIKA KETEMU, GUNAKAN ID-NYA. JIKA TIDAK, GUNAKAN KELASID DARI URL
      const targetId = currentClass ? currentClass.class_id : kelasId;

      console.log("Fetching materi untuk ID:", targetId); // Debugging

      const res = await axios.get(`http://localhost:5000/api/materials/class/${targetId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setMateri(res.data);
    } catch (error) {
      console.error("Gagal mengambil materi:", error);
      setMateri([]);
    } finally {
      setLoadingMateri(false);
    }
  };

  useEffect(() => {
    const fetchKelasGuru = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('lmsToken');
        const res = await axios.get(`http://localhost:5000/api/guru-pengampu/guru/${kodeGuru}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSubjects(res.data);
      } catch (error) {
        console.error("Gagal sinkronisasi daftar kelas:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchKelasGuru();
  }, [kodeGuru]);

  useEffect(() => {
    if (kelasId && subjects.length > 0)
      fetchMateri();
  }, [kelasId, subjects]);

  // --- HANDLE SIMPAN (VERSI PERBAIKAN) ---
  const handleSaveMateri = async () => {
    if (!formMateri.title) return alert("Judul wajib diisi!");

    // PERBAIKAN 1: Ambil 'lmsToken', bukan 'token'
    const token = localStorage.getItem('lmsToken');

    // Debugging: Pastikan ini muncul kode acak panjang di Console browser
    console.log("Token check:", token);

    if (!token) {
      alert("Sesi habis (Token tidak ditemukan). Silakan Login ulang.");
      // Opsional: Hapus lmsToken lama biar bersih
      localStorage.removeItem('lmsToken');
      return navigate('/login');
    }

    try {
      // ... (Bagian validasi currentAssignment biarkan sama) ...
      const currentAssignment = subjects.find(
        (s) => s.class_name.toLowerCase().replace(/\s+/g, '-') === kelasId
      );

      if (!currentAssignment) return alert("Data kelas tidak valid.");

      const formData = new FormData();
      formData.append('title', formMateri.title);
      formData.append('type', formMateri.type === 'dokumen' ? 'File' : formMateri.type === 'video' ? 'Video' : 'Tugas');
      formData.append('description', formMateri.description);
      formData.append('class_id', currentAssignment.class_id);
      formData.append('assignment_id', currentAssignment.id); // Pastikan ID ini integer
      formData.append('subject_name', mapelId?.replace(/-/g, ' ') || '');
      formData.append('kode_guru', kodeGuru);

      // Tambahkan deadline jika tipe tugas
      if (formMateri.deadline) {
        formData.append('deadline', formMateri.deadline);
      }

      if (formMateri.file) formData.append('file', formMateri.file);

      // PERBAIKAN 2: Header Authorization menggunakan token yang benar
      const response = await axios.post(`http://localhost:5000/api/materials/upload`, formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.status === 200 || response.status === 201) {
        alert("Berhasil simpan!");
        setIsModalOpen(false);
        fetchMateri(); // Refresh data

        // Reset form
        setFormMateri({
          title: '', type: 'dokumen', description: '', deadline: '', file: null
        });
      }
    } catch (error: any) {
      console.error("Full Error:", error);
      if (error.response?.status === 401) {
        alert("Sesi kedaluwarsa. Silakan login ulang.");
        navigate('/login');
      } else {
        alert(error.response?.data?.message || "Gagal menyimpan data.");
      }
    }
  };


  // --- HANDLE DELETE ---
  const handleDeleteMateri = async (id: number) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus materi ini?")) {
      try {
        // PERBAIKAN: Gunakan 'lmsToken' (sesuai dengan fungsi lain)
        const token = localStorage.getItem('lmsToken');

        if (!token) {
          alert("Sesi habis (Token tidak ditemukan). Silakan Login ulang.");
          localStorage.removeItem('lmsToken');
          return navigate('/login');
        }

        await axios.delete(`http://localhost:5000/api/materials/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        alert("Materi berhasil dihapus");
        fetchMateri(); // Refresh data setelah dihapus
      } catch (error: any) {
        console.error("Gagal menghapus:", error);
        if (error.response?.status === 401) {
          alert("Sesi kedaluwarsa. Silakan login ulang.");
          navigate('/login');
        } else {
          alert("Gagal menghapus materi.");
        }
      }
    }
  };

  const currentActiveClass = subjects.find(
    (item) => item.class_name.toLowerCase().replace(/\s+/g, '-') === kelasId
  );

  const handleLogout = () => {
    localStorage.clear();
    navigate('/homepage');
  };

  const handleKelasClick = (subjectName: string, className: string) => {
    if (!subjectName || !className) return;

   
    const sName = subjectName.toLowerCase().replace(/\s+/g, '-');
    const kName = className.toLowerCase().replace(/\s+/g, '-');

    navigate(`/guru/mapel/${sName}/${kName}`);
    setIsDropdownOpen(false); // Tutup dropdown jika klik dari sidebar/nav
  };

  return (
    <div style={styles.pageContainer}>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
          @keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
          .nav-item-hover:hover { background: #f8f9fa; border-radius: 12px; color: #432774 !important; }
        `}
      </style>


      {/* --- NAVBAR --- */}
      <header style={styles.fixedNavbar}>
        <div style={styles.navbarContainer}>
          {/* Logo Section */}
          <div style={{ cursor: 'pointer' }} onClick={() => navigate('/guru/dashboard')}>
            <img src={SmandaLogo} alt="Logo" style={{ height: '50px', objectFit: 'contain' }} />
          </div>

          {/* Navigation Links */}
          <nav style={styles.navLinks}>
            <div
              style={activeTab === 'dashboard' ? styles.navActive : styles.navItem}
              className="nav-item-hover"
              onClick={() => navigate('/guru/dashboard')}
            >
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </div>

            <div style={styles.navActive}>
              <BookOpen size={18} />
              <span>Mata Pelajaran</span>
            </div>

            <div
              style={styles.navItem}
              className="nav-item-hover"
              onClick={() => navigate('/guru/jadwal')}
            >
              <Calendar size={18} />
              <span>Jadwal Mengajar</span>
            </div>
          </nav>

          {/* User Profile Section */}
          <div style={{ position: 'relative', marginLeft: 'auto' }}>
            <div
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              style={styles.profileArea}
            >
              <div style={styles.avatarMini}>
                {username ? username[0].toUpperCase() : 'G'}
              </div>

              <div style={{ textAlign: 'left', lineHeight: '1.2', display: 'block' }}>
                <div style={styles.profileName}>{username}</div>
                <div style={styles.profileNip}>ID: {kodeGuru}</div>
              </div>

              <ChevronDown
                size={16}
                color="#A0AEC0"
                style={{
                  transform: isDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease'
                }}
              />
            </div>

            {/* Dropdown Menu */}
            {isDropdownOpen && (
              <div style={styles.dropdownStyle}>
                <div style={{ width: '100%', textAlign: 'center', paddingBottom: '15px', borderBottom: '1px solid #F7FAFC', marginBottom: '10px' }}>
                  <div style={{ ...styles.avatarMini, width: '45px', height: '45px', margin: '0 auto 10px' }}>
                    <User size={20} />
                  </div>
                  <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#2D3748' }}>{username}</h3>
                  <p style={{ margin: 0, fontSize: '11px', color: '#718096' }}>{user?.email || 'Pengajar'}</p>
                </div>

                <button
                  onClick={handleLogout}
                  style={styles.logoutBtnSmall}
                >
                  <LogOut size={14} /> Keluar Aplikasi
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* --- MAIN CONTENT --- */}
      <div style={styles.mainLayout}>
        <div style={styles.contentArea}>
          <div style={styles.heroCard}>
            <div style={styles.heroContent}>
              <div style={styles.heroBadge}>TA. 2025/2026</div>
              <h1 style={styles.heroTitle}>{mapelId ? mapelId.toUpperCase().replace(/-/g, ' ') : 'Mata Pelajaran'}</h1>
              <p style={styles.heroSubtitle}>Kelas {kelasId?.toUpperCase().replace(/-/g, ' ')} • Manajemen Materi & Tugas</p>
              <div style={styles.heroStatsRow}>
                <div style={styles.statPill}><Users size={14} /> {currentActiveClass?.jumlah_siswa || 0} Siswa</div>
                <div style={styles.statPill}><BookOpen size={14} /> {materi.length} Materi</div>
                <div style={styles.statPill}><Clock size={14} /> Sem. Genap</div>
              </div>
            </div>
            <div style={styles.heroIconDecoration}><BookOpen size={120} color="white" style={{ opacity: 0.1 }} /></div>
          </div>

          <div style={styles.actionBar}>
            <div style={styles.tabGroup}>
              {['materi', 'tugas', 'nilai'].map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab)} style={activeTab === tab ? styles.tabActive : styles.tabInactive}>
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
            <div style={styles.actionRight}>
              <div style={styles.searchBox}>
                <Search size={16} color="#A0AEC0" /><input type="text" placeholder="Cari materi..." style={styles.searchInput} />
              </div>
              <button onClick={() => setIsModalOpen(true)} style={styles.btnAdd}><Plus size={18} /> Tambah Materi</button>
            </div>
          </div>

          <div style={styles.listContainer}>
            <h3 style={styles.sectionTitle}>Daftar Materi Pembelajaran</h3>
            {loadingMateri ? (
              <div style={{ textAlign: 'center', padding: '40px' }}><div className="animate-pulse" style={{ color: '#A0AEC0' }}>Memuat materi...</div></div>
            ) : materi.length === 0 ? (
              <div style={styles.emptyContainer}>
                <div style={styles.emptyIconCircle}><BookOpen size={40} color="#CBD5E0" /></div>
                <h4 style={{ margin: '0 0 8px 0', color: '#4A5568', fontWeight: 700 }}>Belum Ada Materi</h4>
                <p style={{ margin: 0, color: '#718096', fontSize: '14px', textAlign: 'center', maxWidth: '300px', lineHeight: '1.5' }}>Belum ada materi atau tugas. Klik tombol "Tambah Materi" untuk mulai mengisi.</p>
              </div>
            ) : (
              materi.map((item) => (
                <div key={item.id} style={styles.materialCard}>
                  <div style={styles.iconBox(item.type)}>
                    {item.type?.toLowerCase() === 'video' ? <Video size={20} color="white" /> :
                      item.type?.toLowerCase() === 'tugas' ? <Edit3 size={20} color="white" /> :
                        <FileText size={20} color="white" />}
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={styles.cardTopRow}>
                      <span style={styles.categoryTag}>{item.type?.toUpperCase()}</span>
                      <span style={styles.statusPublished}>Published</span>
                    </div>
                    <h4 style={styles.materialTitle}>{item.title}</h4>

                    <div style={styles.materialMeta}>
                      <Calendar size={12} />
                      {new Date(item.created_at || item.date_published).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}

                      {item.type?.toLowerCase() === 'tugas' && item.deadline && (
                        <span style={{ color: '#E53E3E', display: 'flex', alignItems: 'center', gap: '4px', marginLeft: '12px', fontWeight: 600 }}>
                          <Clock size={12} /> Deadline: {new Date(item.deadline).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={styles.cardActions}>
                    <button style={styles.iconBtn}><Edit3 size={16} /></button>
                    <button style={styles.iconBtn} onClick={() => handleDeleteMateri(item.id)}>
                      <Trash2 size={16} color="#E53E3E" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <aside style={styles.sidebar}>
          <div style={styles.sidebarCard}>
            <h3 style={styles.sidebarTitle}>Kelas Lainnya</h3>
            <p style={styles.sidebarSubtitle}>Klik untuk berpindah kelas</p>
            <div style={styles.classList}>
              {loading ? (
                <p style={{ fontSize: '12px', color: '#A0AEC0' }}>Memuat kelas...</p>
              ) : subjects.length > 0 ? (
                subjects.map((item, idx) => (
                  <div key={idx} style={styles.classItem} onClick={() => handleKelasClick(item.subject_name, item.class_name)}>
                    <div style={styles.classIcon}><Users size={16} color="#432774" /></div>
                    <div>
                      <div style={styles.className}>{item.subject_name?.toUpperCase()}</div>
                      <div style={styles.classMeta}>
                        {item.class_name} • {item.jumlah_siswa || 0} Siswa
                      </div>
                    </div>
                    <ChevronRight size={16} color="#CBD5E0" style={{ marginLeft: 'auto' }} />
                  </div>
                ))
              ) : (
                <p style={{ fontSize: '12px', color: '#A0AEC0' }}>Tidak ada kelas terdaftar.</p>
              )}
            </div>
          </div>

          <div style={styles.sidebarCard}>
            <h3 style={styles.sidebarTitle}>Aktivitas Terbaru</h3>
            <div style={styles.activityItem}>
              <div style={styles.dotIndicator}></div>
              <div>
                <div style={styles.actText}>Belum ada aktivitas baru</div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* --- MODAL TAMBAH MATERI --- */}
      {isModalOpen && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <div>
                <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: '#2D3748' }}>Buat Materi Baru</h3>
                <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#718096' }}>Isi detail materi atau tugas untuk kelas ini.</p>
              </div>
              <div onClick={() => setIsModalOpen(false)} style={styles.closeBtn}>
                <X size={20} color="#4A5568" />
              </div>
            </div>

            <div style={styles.modalBody}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Judul Materi / Tugas <span style={{ color: '#E53E3E' }}>*</span></label>
                <div style={styles.inputWrapper}>
                  <input
                    type="text"
                    placeholder="Contoh: Bab 1 - Pengenalan Sel"
                    style={styles.input}
                    value={formMateri.title}
                    onChange={(e) => setFormMateri({ ...formMateri, title: e.target.value })}
                  />
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Kategori</label>
                <div style={styles.selectWrapper}>
                  <select
                    style={styles.selectInput}
                    value={formMateri.type}
                    onChange={(e) => setFormMateri({ ...formMateri, type: e.target.value })}
                  >
                    <option value="dokumen">📄 Dokumen / PDF</option>
                    <option value="video">🎥 Video Pembelajaran</option>
                    <option value="tugas">📝 Tugas (Assignment)</option>
                  </select>
                  <ChevronDown size={14} color="#718096" style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                </div>
              </div>

              {formMateri.type === 'tugas' && (
                <div style={{ ...styles.formGroup, ...styles.fadeInAnim }}>
                  <label style={{ ...styles.label, color: '#C53030' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <AlertCircle size={14} /> Batas Pengumpulan (Deadline)
                    </div>
                  </label>
                  <input
                    type="datetime-local"
                    style={{ ...styles.input, borderColor: '#FC8181', backgroundColor: '#FFF5F5' }}
                    onChange={(e) => setFormMateri({ ...formMateri, deadline: e.target.value })}
                  />
                </div>
              )}

              <div style={styles.formGroup}>
                <label style={styles.label}>Instruksi / Deskripsi / Link Video</label>
                <textarea
                  placeholder="Berikan instruksi detail kepada siswa..."
                  style={{ ...styles.input, height: '100px', resize: 'vertical', lineHeight: '1.5' }}
                  onChange={(e) => setFormMateri({ ...formMateri, description: e.target.value })}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Lampiran File</label>
                <div style={styles.uploadBox}>
                  <input
                    type="file"
                    id="file-upload"
                    style={{ display: 'none' }}
                    onChange={(e) => setFormMateri({ ...formMateri, file: e.target.files ? e.target.files[0] : null })}
                  />
                  <label htmlFor="file-upload" style={styles.uploadLabel}>
                    <div style={styles.uploadIconCircle}>
                      <FileText size={24} color="#432774" />
                    </div>
                    {formMateri.file ? (
                      <div style={{ textAlign: 'center' }}>
                        <span style={{ display: 'block', fontWeight: 600, color: '#432774' }}>{formMateri.file.name}</span>
                        <span style={{ fontSize: '12px', color: '#718096' }}>Klik untuk ganti file</span>
                      </div>
                    ) : (
                      <div style={{ textAlign: 'center' }}>
                        <span style={{ color: '#4A5568', fontWeight: 600 }}>Klik untuk unggah file</span>
                        <span style={{ display: 'block', fontSize: '12px', color: '#A0AEC0', marginTop: '4px' }}>PDF, DOCX, PPTX, atau MP4 (Maks. 10MB)</span>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              <div style={styles.modalFooter}>
                <button onClick={() => setIsModalOpen(false)} style={styles.btnCancel}>Batal</button>
                <button onClick={handleSaveMateri} style={styles.btnSave}>
                  <Plus size={16} /> Simpan Materi
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- STYLES ---
const styles: { [key: string]: React.CSSProperties | any } = {
  pageContainer: { fontFamily: "'Plus Jakarta Sans', sans-serif", backgroundColor: '#F0F2F5', minHeight: '100vh', display: 'flex', flexDirection: 'column' },
  fixedNavbar: { height: '75px', backgroundColor: 'white', borderBottom: '1px solid #E2E8F0', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'sticky', top: 0 },
  navbarContainer: { width: '100%', maxWidth: '1400px', padding: '0 20px', display: 'flex', alignItems: 'center', gap: '40px' },
  navLinks: { display: 'flex', gap: '8px' },
  navItem: { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 15px', cursor: 'pointer', fontSize: '14px', color: '#666', fontWeight: 600 },
  navActive: { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 15px', fontSize: '14px', fontWeight: 600, background: '#F3EFFF', color: '#432774', borderRadius: '12px' },
  profileArea: { display: 'flex', alignItems: 'center', gap: '14px', cursor: 'pointer', userSelect: 'none' },
  profileName: { fontSize: '14px', fontWeight: 700, color: '#2D3748' },
  profileNip: { fontSize: '11px', color: '#A0AEC0' },
  avatarMini: { width: '38px', height: '38px', background: '#432774', color: 'white', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 },
  dropdownStyle: { position: 'absolute', top: '60px', right: 0, width: '200px', padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1100, background: 'white', borderRadius: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' },
  avatarLargeDropdown: { width: '60px', height: '60px', background: '#432774', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  logoutBtnSmall: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', background: '#FFF5F5', border: 'none', color: '#E53E3E', padding: '8px 20px', borderRadius: '10px', cursor: 'pointer', fontWeight: 600, width: '100%', marginTop: '10px' },
  mainLayout: { display: 'flex', maxWidth: '1400px', margin: '30px auto', width: '100%', padding: '0 20px', gap: '30px' },
  contentArea: { flex: 3, display: 'flex', flexDirection: 'column', gap: '20px' },
  sidebar: { flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' },
  heroCard: { background: 'linear-gradient(135deg, #432774 0%, #6B46C1 100%)', borderRadius: '24px', padding: '30px', color: 'white', position: 'relative', overflow: 'hidden' },
  heroContent: { position: 'relative', zIndex: 2 },
  heroBadge: { background: 'rgba(255,255,255,0.2)', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 600, width: 'fit-content', marginBottom: '10px' },
  heroTitle: { fontSize: '32px', fontWeight: 800, margin: '0' },
  heroSubtitle: { fontSize: '16px', opacity: 0.9, marginBottom: '20px' },
  heroStatsRow: { display: 'flex', gap: '10px' },
  statPill: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', background: 'rgba(255,255,255,0.15)', padding: '6px 12px', borderRadius: '8px' },
  heroIconDecoration: { position: 'absolute', right: '-20px', bottom: '-20px', transform: 'rotate(-15deg)', zIndex: 1 },
  actionBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  tabGroup: { display: 'flex', gap: '5px', background: '#E2E8F0', padding: '4px', borderRadius: '12px' },
  tabActive: { background: 'white', border: 'none', padding: '8px 20px', borderRadius: '10px', fontWeight: 600, color: '#432774', cursor: 'pointer' },
  tabInactive: { background: 'transparent', border: 'none', padding: '8px 20px', color: '#718096', cursor: 'pointer' },
  actionRight: { display: 'flex', gap: '12px' },
  searchBox: { display: 'flex', alignItems: 'center', gap: '10px', background: 'white', padding: '10px 16px', borderRadius: '12px', border: '1px solid #E2E8F0', width: '220px' },
  searchInput: { border: 'none', outline: 'none', fontSize: '14px', width: '100%' },
  btnAdd: { display: 'flex', alignItems: 'center', gap: '8px', background: '#432774', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '12px', fontWeight: 600, cursor: 'pointer' },
  listContainer: { backgroundColor: 'white', borderRadius: '24px', padding: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' },
  sectionTitle: { fontSize: '18px', fontWeight: 700, marginBottom: '20px' },
  materialCard: { display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', borderRadius: '16px', border: '1px solid #EDF2F7', marginBottom: '12px', backgroundColor: 'white' },
  iconBox: (type: string) => ({ width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: type?.toLowerCase() === 'video' ? '#E53E3E' : '#432774' }),
  cardTopRow: { display: 'flex', gap: '8px', marginBottom: '4px' },
  categoryTag: { fontSize: '10px', fontWeight: 700, color: '#A0AEC0' },
  statusPublished: { fontSize: '10px', fontWeight: 700, color: '#38A169', background: '#F0FFF4', padding: '2px 6px', borderRadius: '4px' },
  statusDraft: { fontSize: '10px', fontWeight: 700, color: '#718096', background: '#EDF2F7', padding: '2px 6px', borderRadius: '4px' },
  materialTitle: { fontSize: '16px', fontWeight: 600, color: '#2D3748', margin: 0 },
  materialMeta: { fontSize: '12px', color: '#718096', display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' },
  cardActions: { display: 'flex', gap: '8px' },
  iconBtn: { width: '32px', height: '32px', borderRadius: '8px', border: 'none', background: '#F7FAFC', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  sidebarCard: { backgroundColor: 'white', borderRadius: '24px', padding: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', border: '1px solid #F7FAFC' },
  sidebarTitle: { fontSize: '16px', fontWeight: 700, margin: '0 0 4px 0' },
  sidebarSubtitle: { fontSize: '12px', color: '#A0AEC0', marginBottom: '20px' },
  classList: { display: 'flex', flexDirection: 'column', gap: '10px' },
  classItem: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '12px', background: '#F8FAFC', cursor: 'pointer', transition: '0.2s' },
  classIcon: { width: '36px', height: '36px', background: 'white', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #E2E8F0' },
  className: { fontSize: '14px', fontWeight: 700, color: '#2D3748' },
  classMeta: { fontSize: '11px', color: '#718096' },
  activityItem: { display: 'flex', gap: '12px', paddingBottom: '12px', borderBottom: '1px solid #F7FAFC', marginBottom: '12px' },
  dotIndicator: { width: '8px', height: '8px', background: '#48BB78', borderRadius: '50%', marginTop: '6px' },
  actText: { fontSize: '13px', fontWeight: 600, color: '#4A5568', lineHeight: '1.4' },
  emptyContainer: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 20px', background: '#F8FAFC', borderRadius: '20px', border: '2px dashed #E2E8F0' },
  emptyIconCircle: { background: 'white', padding: '20px', borderRadius: '50%', marginBottom: '15px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' },
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(23, 25, 35, 0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 2000, backdropFilter: 'blur(5px)' },
  modalContent: { backgroundColor: 'white', borderRadius: '16px', width: '95%', maxWidth: '550px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', overflow: 'hidden', animation: 'fadeIn 0.2s ease-out' },
  modalHeader: { padding: '24px 24px 20px', borderBottom: '1px solid #EDF2F7', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', backgroundColor: '#fff' },
  closeBtn: { padding: '8px', borderRadius: '8px', cursor: 'pointer', backgroundColor: '#F7FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: '0.2s' },
  modalBody: { padding: '24px', maxHeight: '75vh', overflowY: 'auto' },
  formGroup: { marginBottom: '20px' },
  label: { display: 'block', fontSize: '13px', fontWeight: 600, color: '#4A5568', marginBottom: '8px', letterSpacing: '0.01em' },
  inputWrapper: { position: 'relative' },
  input: { width: '100%', padding: '12px 16px', borderRadius: '10px', border: '1px solid #E2E8F0', fontSize: '14px', outline: 'none', transition: 'border-color 0.2s', backgroundColor: '#fff', color: '#2D3748' },
  selectWrapper: { position: 'relative' },
  selectInput: { width: '100%', padding: '12px 16px', paddingRight: '35px', borderRadius: '10px', border: '1px solid #E2E8F0', fontSize: '14px', outline: 'none', appearance: 'none', backgroundColor: 'white', cursor: 'pointer' },
  uploadBox: { position: 'relative', width: '100%' },
  uploadLabel: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '30px 20px', border: '2px dashed #CBD5E0', borderRadius: '12px', backgroundColor: '#F8FAFC', cursor: 'pointer', transition: 'all 0.2s', gap: '12px' },
  uploadIconCircle: { width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#E9D8FD', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  modalFooter: { display: 'flex', gap: '12px', marginTop: '10px', paddingTop: '20px', borderTop: '1px solid #EDF2F7' },
  btnCancel: { flex: 1, padding: '12px', borderRadius: '10px', backgroundColor: 'white', color: '#4A5568', fontWeight: 600, cursor: 'pointer', border: '1px solid #E2E8F0', transition: '0.2s' },
  btnSave: { flex: 2, padding: '12px', borderRadius: '10px', border: 'none', backgroundColor: '#432774', color: 'white', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', boxShadow: '0 4px 6px rgba(67, 39, 116, 0.2)' },
  fadeInAnim: { animation: 'fadeIn 0.3s ease-in-out' }
};

export default MapelPageGuru;