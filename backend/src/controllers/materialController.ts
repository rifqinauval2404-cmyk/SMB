import { Request, Response } from 'express';
import db from '../config/database';

export const materialController = {
    uploadMaterial: async (req: Request, res: Response) => {
        try {
            // 1. Ambil data dari body
            const {
                class_id,
                assignment_id, // Pastikan ini dikirim dari frontend
                title,
                type,
                description,
                deadline,
                kode_guru
            } = req.body;

            // 2. Cek file
            const file_path = req.file ? req.file.filename : null;

            // 3. Query INSERT (Sesuaikan dengan kolom di gambar DB kamu)
            const query = `
                INSERT INTO materials (
                    class_id, 
                    assignment_id, 
                    title, 
                    type, 
                    description, 
                    file_path, 
                    created_at
                ) 
                VALUES (?, ?, ?, ?, ?, ?, NOW())
            `;

            // 4. Eksekusi
            const [result]: any = await db.execute(query, [
                class_id,
                assignment_id || null, // Jika kosong, set NULL
                title,
                type || 'File',
                description || null,
                file_path
            ]);

            res.status(201).json({
                message: "Materi berhasil disimpan!",
                materialId: result.insertId
            });

        } catch (error: any) {
            // Lihat pesan error spesifik di terminal backend kamu!
            console.error("DETAIL ERROR DATABASE:", error);
            res.status(500).json({
                message: "Gagal menyimpan ke database",
                error: error.message
            });
        }
    },

    // 2. GURU/SISWA: Ambil Materi berdasarkan Kelas
    getMaterialsByClass: async (req: Request, res: Response) => {
        try {
            const { classId } = req.params;

            // Mengambil materi berdasarkan slug/ID kelas
            const [rows] = await db.execute(
                'SELECT * FROM materials WHERE class_id = ? ORDER BY created_at DESC',
                [classId]
            );

            res.json(rows);
        } catch (error: any) {
            console.error("Error getMaterialsByClass:", error);
            res.status(500).json({ message: "Gagal mengambil data materi", error: error.message });
        }
    },

    // 3. UMUM: Hapus Materi
    deleteMaterial: async (req: Request, res: Response) => {
        try {
            const { id } = req.params;

            // Logika hapus dari database
            await db.execute('DELETE FROM materials WHERE id = ?', [id]);

            res.json({ message: "Materi berhasil dihapus" });
        } catch (error: any) {
            res.status(500).json({ message: "Gagal menghapus materi", error: error.message });
        }
    }
};