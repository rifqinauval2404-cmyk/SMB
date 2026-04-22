// D:\LMSDUPE\backend\src\routes\authRoutes.ts
import express from 'express';
// Ganti 'login' menjadi 'loginStudent' dan 'loginGuru'
import { register, loginStudent, loginGuru } from '../controllers/authController';

const router = express.Router();

router.post('/register', register);
router.post('/login-student', loginStudent); // Pastikan nama fungsinya sama
router.post('/login-guru', loginGuru);

export default router;