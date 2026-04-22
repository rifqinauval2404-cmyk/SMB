// backend/src/routes/dashboardRoutes.ts
import express from 'express';
import { 
    getDashboardStats, 
    getGuruAssignments, 
    getGuruMaterials,
    getSiswaAssignments,
    getSiswaMaterials,
    getGuruByKode // Pastikan ini diimport
} from '../controllers/dashboardController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

/** * BAGIAN 1: ROUTE TANPA MIDDLEWARE PROTECT (Untuk Sinkronisasi Awal)
 * Frontend kamu memanggil: http://localhost:5000/api/guru-pengampu/guru/YBD
 */
router.get('/guru/:kode_guru', getGuruByKode);

/** * BAGIAN 2: ROUTE DENGAN MIDDLEWARE PROTECT (Butuh Token)
 */
// Statistik (Total Kelas/Materi)
router.get('/stats', protect, getDashboardStats);

// List untuk Sidebar & Tabel
router.get('/guru/assignments', protect, getGuruAssignments);
router.get('/guru/materials', protect, getGuruMaterials);

// Route untuk Siswa
router.get('/siswa/my-courses', protect, getSiswaAssignments);
router.get('/siswa/materials', protect, getSiswaMaterials);

export default router;