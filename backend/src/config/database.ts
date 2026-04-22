import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

// Mengambil konfigurasi dari file .env
dotenv.config();

// Membuat koneksi pool agar performa lebih stabil dan efisien
const db = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'lms_sekolah',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Verifikasi koneksi saat server dijalankan
db.getConnection()
    .then(connection => {
        console.log('✅ Database terhubung dengan sukses (lms_sekolah)');
        connection.release();
    })
    .catch(err => {
        console.error('❌ Koneksi database gagal:', err.message);
    });

export default db;