import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { ApiResponse } from '../utils/ApiResponse';
import { sendEmail } from '../config/email';
import { emitToUser } from '../config/socket';

export const triggerNotification = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId, type, title, content, entityId, entityType, sendEmailAlso } = req.body;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return ApiResponse.error(res, 'User not found', 404);
    }

    // Save in-app notification
    const notification = await prisma.notification.create({
      data: {
        userId,
        type,
        title,
        content,
        entityId,
        entityType
      }
    });

    // Send real-time ping
    emitToUser(userId, 'notification:new', notification);

    // Send SMTP email if requested and user has email
    if (sendEmailAlso && user.email) {
      const emailHtml = `
        <div style="font-family: Arial, sans-serif; padding: 20px; background: #FAFBFC;">
          <div style="background: #FFF; padding: 20px; border-radius: 8px; border: 1px solid #DFE1E6;">
            <h2 style="color: #0052CC; margin-top: 0;">${title}</h2>
            <p style="color: #1A1C20; font-size: 16px;">${content}</p>
            <hr style="border: 0; border-top: 1px solid #DFE1E6; margin: 20px 0;" />
            <p style="color: #6B778C; font-size: 12px;">This is an automated notification from Task Management API.</p>
          </div>
        </div>
      `;
      
      // Fire and forget email (don't await to avoid blocking response)
      sendEmail(user.email, title, emailHtml).catch(console.error);
    }

    ApiResponse.success(res, notification, 201);
  } catch (error) {
    next(error);
  }
};
