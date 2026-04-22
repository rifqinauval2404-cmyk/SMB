import { Request, Response } from 'express';
import db from '../config/database'; // Kita langsung panggil db untuk query sederhana

export const getAllClasses = async (req: Request, res: Response) => {
    try {
        // Mengambil semua daftar kelas dari tabel classes
        const [rows] = await db.execute('SELECT * FROM classes ORDER BY name ASC');
        res.json(rows);
    } catch (error: any) {
        res.status(500).json({ message: "Gagal mengambil data kelas", error: error.message });
    }
};

export const getClassDetails = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        // 1. Ambil info kelas
        const [classInfo]: any = await db.execute('SELECT * FROM classes WHERE id = ?', [id]);
        
        if (classInfo.length === 0) {
            return res.status(404).json({ message: "Kelas tidak ditemukan" });
        }

        // 2. Ambil daftar siswa di kelas tersebut (JOIN dengan tabel users)
        const [students] = await db.execute(
            `SELECT u.id, u.username, u.full_name 
             FROM users u
             JOIN class_students cs ON u.id = cs.student_id
             WHERE cs.class_id = ?`, 
            [id]
        );

        res.json({
            ...classInfo[0],
            students
        });
    } catch (error: any) {
        res.status(500).json({ message: "Gagal mengambil detail kelas", error: error.message });
    }
};