import db from '../config/database';

export const assignmentModel = {
    // Ambil semua jadwal mengajar seorang guru
    getTeacherAssignments: async (teacherId: number) => {
        const [rows] = await db.execute(
            `SELECT ta.id as assignment_id, s.name as subject_name, c.name as class_name
             FROM teacher_assignments ta
             JOIN subjects s ON ta.subject_id = s.id
             JOIN classes c ON ta.class_id = c.id
             WHERE ta.teacher_id = ?`,
            [teacherId]
        );
        return rows;
    }
};