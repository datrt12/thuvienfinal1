import { getAllStudents, getStudentById, createStudent, updateStudent, toggleStudentStatus, deleteStudent, getClasses } from "../controller/studentController.js";
import { requireAuth, requireRole } from '../error/auth.js';

export default async function studentRoutes(fastify, options) {
    fastify.get('/', getAllStudents);
    fastify.get('/filter/classes', getClasses);
    fastify.get('/:id', getStudentById);
    fastify.post('/', { preHandler: [requireAuth, requireRole('admin')] }, createStudent);
    fastify.patch('/:id', { preHandler: [requireAuth, requireRole('admin')] }, updateStudent);
    fastify.patch('/:id/toggle-status', { preHandler: [requireAuth, requireRole('admin')] }, toggleStudentStatus);
    fastify.delete('/:id', { preHandler: [requireAuth, requireRole('admin')] }, deleteStudent);
}
