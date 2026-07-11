import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { ApiError } from '../utils/ApiError';
import { ApiResponse } from '../utils/ApiResponse';

export const uploadAttachment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const file = req.file;
    const { taskId } = req.body;
    const userId = (req as any).user.id;

    if (!file) {
      throw new ApiError(400, 'No file uploaded');
    }

    if (!taskId) {
      throw new ApiError(400, 'taskId is required');
    }

    // Verify task exists
    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) {
      throw new ApiError(404, 'Task not found');
    }

    const fileUrl = `${process.env.CLIENT_URL || 'http://localhost:4000'}/uploads/${file.filename}`;

    const attachment = await prisma.attachment.create({
      data: {
        filename: file.filename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        url: fileUrl,
        taskId,
        uploadedBy: userId
      }
    });

    // Optionally record history
    await prisma.taskHistory.create({
      data: {
        taskId,
        field: 'attachment',
        newValue: file.originalname,
        changedBy: userId
      }
    });

    ApiResponse.success(res, attachment, 201);
  } catch (error) {
    next(error);
  }
};

export const getTaskAttachments = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { taskId } = req.params;

    const attachments = await prisma.attachment.findMany({
      where: { taskId },
      orderBy: { createdAt: 'desc' }
    });

    ApiResponse.success(res, attachments);
  } catch (error) {
    next(error);
  }
};
