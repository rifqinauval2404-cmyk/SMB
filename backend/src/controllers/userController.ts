// D:\LMSDUPE\backend\src\controllers\userController.ts
import { Request, Response } from 'express';
import { userModel } from '../models/userModel';

export const getProfile = async (req: Request, res: Response) => {
    try {
        // ID diambil dari middleware auth (verifyToken)
        const userId = (req as any).user.id;
        const user = await userModel.findById(userId);

        if (!user) {
            return res.status(404).json({ message: 'User tidak ditemukan' });
        }

        // Keamanan: Hapus password agar tidak terkirim ke frontend
        const { password, ...userWithoutPassword } = user;

        res.json(userWithoutPassword);
    } catch (error: any) {
        res.status(500).json({ message: 'Gagal mengambil profil: ' + error.message });
    }
};