import { Navigate, Outlet } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = ({ allowedRoles }: { allowedRoles?: string[] }) => {
    const auth = useContext(AuthContext);

    if (!auth) {
        console.error("AuthContext tidak ditemukan! Pastikan App.tsx dibungkus <AuthProvider>");
        return null;
    }

    const { user, loading } = auth;

    if (loading) return <div>Loading...</div>;

    // DEBUG: Cek isi user di console browser
    console.log("Current User:", user);
    console.log("Allowed Roles:", allowedRoles);

    if (!user) {
        console.warn("Akses ditolak: User tidak login.");
        return <Navigate to="/homepage" replace />;
    }

    // Pengecekan Role
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        console.warn(`Akses ditolak: Role '${user.role}' tidak diizinkan untuk rute ini.`);
        return <Navigate to="/homepage" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;