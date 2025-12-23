import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  addMedicalRecord,
  getMedicalRecords,
  updateMedicalRecord,
  deleteMedicalRecord,
} from '../controllers/medicalController';

const router = Router();

router.post('/', authenticate, addMedicalRecord);
router.get('/', authenticate, getMedicalRecords);
router.put('/:id', authenticate, updateMedicalRecord);
router.delete('/:id', authenticate, deleteMedicalRecord);

export default router;
