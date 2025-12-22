import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { db } from '../config/firebase';
import { MedicalRecord } from '../models/types';

export const addMedicalRecord = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.uid;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { type, title, description, date, attachments } = req.body;

    const medicalRecord: Omit<MedicalRecord, 'id'> = {
      userId,
      type,
      title,
      description,
      date: new Date(date),
      attachments,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const docRef = await db.collection('medicalRecords').add(medicalRecord);

    res.status(201).json({
      message: 'Medical record added',
      data: { id: docRef.id, ...medicalRecord },
    });
  } catch (error) {
    console.error('Error adding medical record:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getMedicalRecords = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.uid;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { type } = req.query;

    let query = db
      .collection('medicalRecords')
      .where('userId', '==', userId)
      .orderBy('date', 'desc');

    if (type) {
      query = query.where('type', '==', type);
    }

    const snapshot = await query.get();
    const records = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json({ data: records });
  } catch (error) {
    console.error('Error getting medical records:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateMedicalRecord = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.uid;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { id } = req.params;
    const { type, title, description, date, attachments } = req.body;

    const recordRef = db.collection('medicalRecords').doc(id);
    const recordDoc = await recordRef.get();

    if (!recordDoc.exists) {
      res.status(404).json({ error: 'Medical record not found' });
      return;
    }

    const recordData = recordDoc.data();
    if (recordData?.userId !== userId) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    const updateData: Partial<MedicalRecord> = {
      updatedAt: new Date(),
    };

    if (type !== undefined) updateData.type = type;
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (date !== undefined) updateData.date = new Date(date);
    if (attachments !== undefined) updateData.attachments = attachments;

    await recordRef.update(updateData);

    res.json({ message: 'Medical record updated', data: updateData });
  } catch (error) {
    console.error('Error updating medical record:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteMedicalRecord = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.uid;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { id } = req.params;

    const recordRef = db.collection('medicalRecords').doc(id);
    const recordDoc = await recordRef.get();

    if (!recordDoc.exists) {
      res.status(404).json({ error: 'Medical record not found' });
      return;
    }

    const recordData = recordDoc.data();
    if (recordData?.userId !== userId) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    await recordRef.delete();

    res.json({ message: 'Medical record deleted' });
  } catch (error) {
    console.error('Error deleting medical record:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
