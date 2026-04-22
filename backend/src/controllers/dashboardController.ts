// backend/src/controllers/dashboardController.ts
import { Request, Response } from 'express';
import db from '../config/database';

export const getDashboardStats = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;
        const role = (req as any).user.role;

        if (role === 'guru') {
            const [stats]: any = await db.execute(
                `SELECT 
                    (SELECT COUNT(DISTINCT class_id) FROM teacher_assignments WHERE teacher_id = ?) as total_kelas,
                    (SELECT COUNT(*) FROM materials m 
                     JOIN teacher_assignments ta ON m.assignment_id = ta.id 
                     WHERE ta.teacher_id = ?) as total_materi`,
                [userId, userId]
            );

            return res.json({
                role: 'guru',
                statistics: stats[0]
            });

        } else if (role === 'siswa') {
            const [stats]: any = await db.execute(
                `SELECT 
                    (SELECT COUNT(*) FROM teacher_assignments ta 
                     JOIN class_students cs ON ta.class_id = cs.class_id 
                     WHERE cs.student_id = ?) as total_mapel,
                    (SELECT COUNT(*) FROM materials m
                     JOIN teacher_assignments ta ON m.assignment_id = ta.id
                     JOIN class_students cs ON ta.class_id = cs.class_id
                     WHERE cs.student_id = ?) as total_materi`,
                [userId, userId]
            );

            return res.json({
                role: 'siswa',
                statistics: stats[0]
            });
        }
        res.status(403).json({ message: "Role tidak dikenali" });
    } catch (error: any) {
        res.status(500).json({ message: "Gagal mengambil statistik", error: error.message });
    }
};

// --- TAMBAHAN FUNGSI BARU UNTUK LIST DATA ---

/**
 * Mengambil daftar kelas & mapel yang diampu oleh Guru
 */

export const getGuruByKode = async (req: Request, res: Response) => {
    try {
        const { kode_guru } = req.params; 

        const [rows] = await db.execute(
            `SELECT 
                ta.*, 
                s.name as subject_name, 
                c.name as class_name,
                -- LOGIKA DINAMIS: Menghitung siswa yang terdaftar di kelas ini
                (SELECT COUNT(*) FROM users u 
                 WHERE TRIM(LOWER(u.class_name)) = TRIM(LOWER(c.name)) 
                 AND u.role = 'siswa') as jumlah_siswa
             FROM teacher_assignments ta
             JOIN subjects s ON ta.subject_id = s.id
             JOIN classes c ON ta.class_id = c.id
             WHERE ta.kode_guru = ?`,
            [kode_guru]
        );

        if ((rows as any).length > 0) {
            return res.json(rows);
        }

        res.status(404).json({ message: "Data pengampu tidak ditemukan di database." });
    } catch (error) {
        console.error("Error di getGuruByKode:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

export const getGuruAssignments = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;
        const kodeGuru = (req as any).user.kode_guru;

        const [rows]: any = await db.execute(
            `SELECT 
                ta.id as assignment_id,
                c.name as nama_kelas,
                s.name as mata_pelajaran,
                -- LOGIKA DINAMIS: Menghitung siswa secara real-time
                (SELECT COUNT(*) FROM users u 
                 WHERE TRIM(LOWER(u.class_name)) = TRIM(LOWER(c.name)) 
                 AND u.role = 'siswa') as jumlah_siswa
             FROM teacher_assignments ta
             JOIN classes c ON ta.class_id = c.id
             JOIN subjects s ON ta.subject_id = s.id
             WHERE ta.teacher_id = ? OR ta.kode_guru = ?`,
            [userId, kodeGuru]
        );

        res.json(rows);
    } catch (error: any) {
        res.status(500).json({ message: "Gagal memuat kelas", error: error.message });
    }
};

export const getGuruMaterials = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;

        const [rows]: any = await db.execute(
            `SELECT 
                m.id, m.title, m.type, m.created_at,
                c.name as nama_kelas,
                s.name as mata_pelajaran
             FROM materials m
             JOIN teacher_assignments ta ON m.assignment_id = ta.id
             JOIN classes c ON ta.class_id = c.id
             JOIN subjects s ON ta.subject_id = s.id
             WHERE ta.teacher_id = ?`,
            [userId]
        );

        res.json(rows);
    } catch (error: any) {
        res.status(500).json({ message: "Gagal memuat materi", error: error.message });
    }
};

export const getSiswaAssignments = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;

        const [rows]: any = await db.execute(
            `SELECT 
                s.name as subject_name, 
                u_guru.full_name as teacher_name, 
                u_guru.kode_guru,
                u_siswa.class_name
             FROM users u_siswa
             -- Siswa join ke tabel classes berdasarkan nama kelas (string)
             JOIN classes c ON TRIM(LOWER(u_siswa.class_name)) = TRIM(LOWER(c.name))
             -- Classes join ke penugasan guru
             JOIN teacher_assignments ta ON c.id = ta.class_id
             -- Ambil nama mapel
             JOIN subjects s ON ta.subject_id = s.id
             -- Ambil nama lengkap guru
             JOIN users u_guru ON ta.teacher_id = u_guru.id
             WHERE u_siswa.id = ?`,
            [userId]
        );

        res.json(rows);
    } catch (error: any) {
        res.status(500).json({ message: "Gagal memuat data", error: error.message });
    }
};

export const getSiswaMaterials = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;

        const [rows]: any = await db.execute(
            `SELECT 
                m.id,
                m.judul, 
                m.deskripsi,
                m.file_path,
                m.type,
                m.deadline,
                s.name as mapel, 
                u_guru.full_name as guru
             FROM users u_siswa
             -- Sambungkan siswa ke kelasnya
             JOIN classes c ON TRIM(LOWER(u_siswa.class_name)) = TRIM(LOWER(c.name))
             -- Sambungkan kelas ke penugasan guru
             JOIN teacher_assignments ta ON c.id = ta.class_id
             -- Ambil materi yang dibuat oleh guru tersebut untuk mapel & kelas tersebut
             JOIN materials m ON ta.id = m.teacher_assignment_id
             -- Ambil nama mapel dan nama guru untuk tampilan UI
             JOIN subjects s ON ta.subject_id = s.id
             JOIN users u_guru ON ta.teacher_id = u_guru.id
             WHERE u_siswa.id = ?
             ORDER BY m.created_at DESC`,
            [userId]
        );

        res.json(rows);
    } catch (error: any) {
        res.status(500).json({ message: "Gagal memuat materi", error: error.message });
    }
};