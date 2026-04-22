import db from '../config/database';

export const classModel = {
    getAll: async () => {
        const [rows] = await db.execute('SELECT * FROM classes ORDER BY name ASC');
        return rows;
    },

    getStudentsInClass: async (classId: number) => {
        const [rows] = await db.execute(
            `SELECT u.id, u.full_name 
             FROM users u
             JOIN class_students cs ON u.id = cs.student_id
             WHERE cs.class_id = ?`, 
            [classId]
        );
        return rows;
    }
};