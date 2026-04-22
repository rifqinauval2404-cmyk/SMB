import db from '../config/database';

export const materialModel = {
    // Menambahkan data materi baru
    create: async (data: any) => {
        const { 
            class_id, 
            assignment_id, 
            title, 
            type, 
            description, 
            deadline, 
            file_path,
            kode_guru 
        } = data;

        const [result]: any = await db.execute(
            `INSERT INTO materials (class_id, assignment_id, title, type, description, deadline, file_path, kode_guru) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                class_id, 
                assignment_id || null, 
                title, 
                type, 
                description || null, 
                deadline || null, 
                file_path,
                kode_guru
            ]
        );
        return result.insertId;
    },

    // Mengambil semua materi berdasarkan ID Kelas (Urutan terbaru di atas)
    getByClass: async (classId: string) => {
        const [rows] = await db.execute(
            'SELECT * FROM materials WHERE class_id = ? ORDER BY created_at DESC',
            [classId]
        );
        return rows;
    },

    // Mengambil materi berdasarkan assignment_id (jika masih diperlukan)
    getByAssignment: async (assignmentId: number) => {
        const [rows] = await db.execute(
            'SELECT * FROM materials WHERE assignment_id = ? ORDER BY created_at DESC',
            [assignmentId]
        );
        return rows;
    },

    // Fungsi untuk menghapus materi
    delete: async (id: number) => {
        const [result]: any = await db.execute(
            'DELETE FROM materials WHERE id = ?',
            [id]
        );
        return result.affectedRows > 0;
    }
};