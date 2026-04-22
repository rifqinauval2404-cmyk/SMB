import multer from 'multer';
import path from 'path';

// 1. Atur lokasi penyimpanan dan nama file
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); // Simpan di folder uploads/
    },
    filename: (req, file, cb) => {
        // Format: tanggal-namaasli.ext
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

// 2. Filter tipe file (Optional: hanya izinkan dokumen dan video)
const fileFilter = (req: any, file: any, cb: any) => {
    const allowedTypes = ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.mp4', '.jpg', '.png'];
    const ext = path.extname(file.originalname).toLowerCase();
    
    if (allowedTypes.includes(ext)) {
        cb(null, true);
    } else {
        cb(new Error('Format file tidak didukung!'), false);
    }
};

export const upload = multer({ 
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 50 * 1024 * 1024 } // Batas maksimal 50MB
});