import React, { createContext, useState, useEffect } from 'react';

interface AuthContextType {
    user: any;
    login: (token: string, userData: any) => void;
    logout: () => void;
    loading: boolean;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // PERBAIKAN: Nama key harus sama dengan yang di Login (lmsToken)
        const token = localStorage.getItem('lmsToken');
        const savedUser = localStorage.getItem('user');

        if (token && savedUser) {
            try {
                setUser(JSON.parse(savedUser));
            } catch (e) {
                console.error("Gagal parsing user data", e);
                logout();
            }
        }
        setLoading(false);
    }, []);

    const login = (token: string, userData: any) => {
        // PERBAIKAN: Konsisten menggunakan lmsToken
        localStorage.setItem('lmsToken', token);
        localStorage.setItem('lmsRole', userData.role);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData); // Mengisi state user secara global
    };

    const logout = () => {
        localStorage.removeItem('lmsToken');
        localStorage.removeItem('lmsRole');
        localStorage.removeItem('user');
        localStorage.removeItem('lmsUsername');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};