import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Medical } from '../models/types';

export const addMedicalRecord = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { type, title, description, date, attachments } = req.body;

    const medicalRecord = await Medical.create({
      userId,
      type,
      title,
      description,
      date: new Date(date),
      attachments,
    });

    res.status(201).json({
      message: 'Medical record added',
      data: medicalRecord,
    });
  } catch (error) {
    console.error('Error adding medical record:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getMedicalRecords = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { type } = req.query;

    const query: any = { userId };
    if (type) {
      query.type = type;
    }

    const records = await Medical.find(query).sort({ date: -1 });

    res.json({ data: records });
  } catch (error) {
    console.error('Error getting medical records:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateMedicalRecord = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { id } = req.params;
    const { type, title, description, date, attachments } = req.body;

    const record = await Medical.findOne({ _id: id, userId });

    if (!record) {
      res.status(404).json({ error: 'Medical record not found' });
      return;
    }

    const updateData: any = {};
    if (type !== undefined) updateData.type = type;
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (date !== undefined) updateData.date = new Date(date);
    if (attachments !== undefined) updateData.attachments = attachments;

    const updatedRecord = await Medical.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    res.json({ message: 'Medical record updated', data: updatedRecord });
  } catch (error) {
    console.error('Error updating medical record:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteMedicalRecord = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { id } = req.params;

    const record = await Medical.findOneAndDelete({ _id: id, userId });

    if (!record) {
      res.status(404).json({ error: 'Medical record not found' });
      return;
    }

    res.json({ message: 'Medical record deleted' });
  } catch (error) {
    console.error('Error deleting medical record:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
