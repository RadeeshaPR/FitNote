import { Router } from 'express';
import { verifyToken } from '../middleware/auth';
import {
  getUserProfile,
  updateUserProfile,
  createUserProfile,
} from '../controllers/userController';

const router = Router();

router.post('/profile', verifyToken, createUserProfile);
router.get('/profile', verifyToken, getUserProfile);
router.put('/profile', verifyToken, updateUserProfile);

export default router;
