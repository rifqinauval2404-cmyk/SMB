import db from '../config/database';

export const subjectModel = {
    getAll: async () => {
        const [rows] = await db.execute('SELECT * FROM subjects');
        return rows;
    },

    // TAMBAHKAN FUNGSI INI
    getTeacherSubjects: async (teacherId: number) => {
        const query = `
            SELECT 
                s.id as subject_id,
                s.name as subject_name,
                c.id as class_id,
                c.name as class_name,
                (SELECT COUNT(*) FROM class_students cs WHERE cs.class_id = c.id) as student_count
            FROM teacher_subjects ts
            JOIN subjects s ON ts.subject_id = s.id
            JOIN classes c ON ts.class_id = c.id
            WHERE ts.teacher_id = ?
        `;
        const [rows] = await db.execute(query, [teacherId]);
        return rows;
    }
};