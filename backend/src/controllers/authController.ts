// D:\LMSDUPE\backend\src\controllers\authController.ts
import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { userModel } from '../models/userModel';

// --- LOGIKA REGISTRASI (Siswa & Guru) ---
export const register = async (req: Request, res: Response) => {
    try {
        // Ambil data dari body, berikan nilai default jika kosong
        const { 
            username, 
            email, 
            password, 
            role = 'student', // Default ke student jika tidak dikirim
            kodeGuru = null, 
            className = null 
        } = req.body;

        // Validasi wajib
        if (!username || !email || !password) {
            return res.status(400).json({ message: 'Username, Email, dan Password wajib diisi' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Pastikan variabel dikirim sebagai null jika tidak ada isinya
        const result = await userModel.create({
            username,
            email,
            password: hashedPassword,
            role, 
            kode_guru: kodeGuru || null,  // Gunakan || null untuk mencegah undefined
            class_name: className || null  // Gunakan || null untuk mencegah undefined
        });

        res.status(201).json({ message: 'Registrasi Berhasil', userId: result.insertId });
    } catch (error: any) {
        console.error("Error Detail:", error);
        res.status(500).json({ message: 'Gagal registrasi: ' + error.message });
    }
};
// --- LOGIKA LOGIN SISWA (Email + Password) ---
export const loginStudent = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        const user = await userModel.findByEmail(email);
        if (!user || (user.role !== 'student' && user.role !== 'siswa')) {
            return res.status(404).json({ message: 'Akun siswa tidak ditemukan' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Password salah' });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET || 'secret',
            { expiresIn: '1d' }
        );

        res.json({
            message: 'Login Siswa Berhasil',
            token,
            user: { id: user.id, username: user.username, role: user.role, className: user.class_name }
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// --- LOGIKA LOGIN GURU (Kode Guru + Password) ---
export const loginGuru = async (req: Request, res: Response) => {
    try {
        const { kode_guru, password } = req.body;

        const user = await userModel.findByKodeGuru(kode_guru);
        // PENTING: Cek apakah user ada dan rolenya benar
        if (!user || user.role !== 'guru') {
            return res.status(404).json({ message: 'Kode Guru tidak ditemukan' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Password salah' });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET || 'secret',
            { expiresIn: '1d' }
        );

        res.json({
            message: 'Login Guru Berhasil',
            token,
            // PERBAIKAN: Gunakan nama kolom asli dari database (snake_case)
            id: user.id, 
            username: user.username, 
            role: user.role, 
            kode_guru: user.kode_guru // Tadinya user.kodeGuru (undefined)
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};