import { loginUser, registerUser } from '../controller/userController.js';

export default async function authRoutes(fastify, options) {
  // Login route
  fastify.post('/login', loginUser);
  
  // Register route  
  fastify.post('/register', registerUser);
}
