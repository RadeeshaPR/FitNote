import { Router } from 'express';
import { verifyToken } from '../middleware/auth';
import {
  addMedicalRecord,
  getMedicalRecords,
  updateMedicalRecord,
  deleteMedicalRecord,
} from '../controllers/medicalController';

const router = Router();

router.post('/', verifyToken, addMedicalRecord);
router.get('/', verifyToken, getMedicalRecords);
router.put('/:id', verifyToken, updateMedicalRecord);
router.delete('/:id', verifyToken, deleteMedicalRecord);

export default router;
