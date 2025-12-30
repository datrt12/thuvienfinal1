import { registerUser, loginUser, getAllUsers, getUserById, updateUser, deleteUser, toggleUserStatus } from '../controller/userController.js';
import { requireAuth, requireRole } from '../error/auth.js';

export default async function userRoutes(fastify, options) {
    fastify.post('/register', registerUser);
    fastify.post('/login', loginUser);
    fastify.get('/', getAllUsers);
    fastify.get('/:id', getUserById);
    fastify.patch('/:id', { preHandler: [requireAuth, requireRole('admin')] }, updateUser);
    fastify.patch('/:id/toggle-status', { preHandler: [requireAuth, requireRole('admin')] }, toggleUserStatus);
    fastify.delete('/:id', { preHandler: [requireAuth, requireRole('admin')] }, deleteUser);
}
