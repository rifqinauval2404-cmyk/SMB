// D:\LMSDUPE\backend\src\models\userModel.ts
import db from '../config/database'; // Pastikan path ke koneksi database mysql2 kamu benar

export const userModel = {
    // 1. Menangani registrasi (create) - Digunakan di Line 23 Controller
    create: async (data: any) => {
        const { username, email, password, role, kode_guru, class_name } = data;
        const query = `
            INSERT INTO users (username, email, password, role, kode_guru, class_name) 
            VALUES (?, ?, ?, ?, ?, ?)
        `;
        const [result]: any = await db.execute(query, [
            username, 
            email, 
            password, 
            role, 
            kode_guru, 
            class_name
        ]);
        return result;
    },

    // 2. Menangani login siswa (email) - Digunakan di Line 47 Controller
    findByEmail: async (email: string) => {
        const query = 'SELECT * FROM users WHERE email = ? LIMIT 1';
        const [rows]: any = await db.execute(query, [email]);
        return rows[0]; // Mengembalikan data user pertama yang ditemukan
    },

    // 3. Menangani login guru (kode guru) - Digunakan di Line 78 Controller
    findByKodeGuru: async (kodeGuru: string) => {
        const query = 'SELECT * FROM users WHERE kode_guru = ? LIMIT 1';
        const [rows]: any = await db.execute(query, [kodeGuru]);
        return rows[0];
    },

    // Tambahan jika diperlukan untuk pencarian username
    findByUsername: async (username: string) => {
        const query = 'SELECT * FROM users WHERE username = ? LIMIT 1';
        const [rows]: any = await db.execute(query, [username]);
        return rows[0];
    },

    findById: async (id: number | string) => {
        const query = 'SELECT * FROM users WHERE id = ? LIMIT 1';
        const [rows]: any = await db.execute(query, [id]);
        return rows[0]; // Mengembalikan satu objek user atau undefined
    }
};