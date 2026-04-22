import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Import Pages (Auth)
import HomePage from './pages/HomePage';
import LoginPageStudent from './pages/auth/LoginPageStudent';
import RegisterPageStudent from './pages/auth/RegisterPageStudent';
import LoginPageGuru from './pages/auth/LoginPageGuru';
import RegisterPageGuru from './pages/auth/RegisterPageGuru';

// Import Pages (Dashboard & Features)
import StudentDashboard from './pages/student/StudentDashboard';
import MataPelajaranPage from './pages/student/MataPelajaranPage';
import GuruDashboard from './pages/guru/GuruDashboard';
import MapelPageGuru from './pages/guru/MapelPageGuru';

// Import Security
import ProtectedRoute from './routes/ProtectedRoute';

const App: React.FC = () => {
    return (
        <Router>
            <Routes>
                {/* 1. Akses Awal */}
                <Route path="/" element={<Navigate to="/homepage" replace />} />
                <Route path="/homepage" element={<HomePage />} />

                {/* 2. Rute Publik (Login & Register) */}
                <Route path="/loginstudent" element={<LoginPageStudent />} />
                <Route path="/registerstudent" element={<RegisterPageStudent />} />
                <Route path="/login-guru" element={<LoginPageGuru />} />
                <Route path="/register-guru" element={<RegisterPageGuru />} />

                {/* 3. Rute Khusus Siswa (Dilindungi ProtectedRoute) */}
                <Route element={<ProtectedRoute allowedRoles={['siswa', 'student']} />}>
                    <Route path="/studentdashboard" element={<StudentDashboard />} />
                    <Route path="/mata-pelajaran/:id" element={<MataPelajaranPage />} />
                    <Route path="/mata-pelajaran/:id/:kelasId" element={<MataPelajaranPage />} />
                    <Route path="/mata-pelajaran/:mapelId/:kelasId" element={<MataPelajaranPage />} />
                </Route>

                {/* 4. Rute Khusus Guru (Dilindungi ProtectedRoute) */}
                <Route element={<ProtectedRoute allowedRoles={['guru']} />}>
                    <Route path="/gurudashboard" element={<GuruDashboard />} />
                    <Route path="/guru/mapel/:id" element={<MapelPageGuru />} />
                    <Route path="/guru/mapel/:id/:kelasId" element={<MapelPageGuru />} />
                    <Route path="/guru/mapel/:mapelId/:kelasId" element={<MapelPageGuru />} />
                </Route>

                {/* Rute 404 */}
                <Route path="*" element={
                    <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
                        <h2 className="text-center">404 | Halaman Tidak Ditemukan</h2>
                    </div>
                } />
            </Routes>
        </Router>
    );
};

export default App;