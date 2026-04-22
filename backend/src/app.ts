import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';

// Import Routes
import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import materialRoutes from './routes/materialRoutes';


dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// Membuat folder 'uploads' bisa diakses secara publik (untuk download materi)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Daftarkan API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/guru-pengampu', dashboardRoutes);
app.use('/api/materials', materialRoutes);
app.use('/api/dashboard', dashboardRoutes);
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
});