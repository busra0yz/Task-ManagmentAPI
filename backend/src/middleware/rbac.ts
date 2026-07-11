import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import { ApiError } from '../utils/ApiError';
import { Role } from '@prisma/client';

export const authorize = (allowedRoles: Role[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new ApiError(401, 'Unauthorized: User not authenticated'));
    }

    if (!allowedRoles.includes(req.user.role as Role) && req.user.role !== 'ADMIN') {
      return next(new ApiError(403, 'Forbidden: You do not have permission to perform this action'));
    }

    next();
  };
};
