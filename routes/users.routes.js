import express from 'express';
import * as AuthController from '../controllers/auth.controller.js';
import * as UsersController from '../controllers/users.controller.js';
import { requireRole, requireAdmin } from '../middlewares/auth.middlewares.js';
import { verifyToken } from '../controllers/auth.controller.js';

const router = express.Router();

router.route('/')
    .get(verifyToken, requireAdmin, UsersController.getUserList);

router.route('/register')
    .post(UsersController.register)

router.route('/login')
    .post(UsersController.login);

router.route('/:userId')
    .patch(verifyToken, requireAdmin, UsersController.updateUser)
    .delete(verifyToken, requireAdmin, UsersController.deleteUser);

export default router;