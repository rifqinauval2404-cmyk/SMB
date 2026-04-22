import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export const protect = (req: Request, res: Response, next: NextFunction) => {
    // 1. Ambil token dari header "Authorization"
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Akses ditolak, token tidak ada' });
    }

    try {
        // 2. Verifikasi token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'rahasia_smanda');
        
        // 3. Simpan data user yang login ke dalam objek request agar bisa dipakai di controller
        (req as any).user = decoded;
        
        next(); // Lanjut ke proses berikutnya (controller)
    } catch (error) {
        res.status(401).json({ message: 'Token tidak valid atau sudah kadaluwarsa' });
    }
};

// Middleware tambahan untuk mengecek Role (khusus Guru/Admin)
export const authorize = (...roles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const userRole = (req as any).user.role;
        
        if (!roles.includes(userRole)) {
            return res.status(403).json({ message: 'Anda tidak memiliki akses ke fitur ini' });
        }
        next();
    };
};