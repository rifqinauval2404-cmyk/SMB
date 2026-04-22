import express from 'express';
import { materialController } from '../controllers/materialController';
import { protect, authorize } from '../middleware/authMiddleware';
import { upload } from '../middleware/uploadMiddleware';

const router = express.Router();

/**
 * @route   POST /api/materials/upload
 * @desc    GURU: Upload materi atau tugas baru
 * @access  Private (Guru only)
 */
router.post(
    '/upload', 
    protect, 
    authorize('guru'), 
    upload.single('file'), // Nama field di frontend harus 'file'
    materialController.uploadMaterial
);

/**
 * @route   GET /api/materials/class/:classId
 * @desc    SISWA/GURU: Lihat materi berdasarkan ID/Slug Kelas
 * @access  Private
 */
router.get(
    '/class/:classId', 
    protect, 
    materialController.getMaterialsByClass
);

/**
 * @route   DELETE /api/materials/:id
 * @desc    GURU: Hapus materi berdasarkan ID
 * @access  Private (Guru only)
 */
router.delete(
    '/:id', 
    protect, 
    authorize('guru'), 
    materialController.deleteMaterial
);

export default router;