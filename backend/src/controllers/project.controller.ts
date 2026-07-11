import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { ApiError } from '../utils/ApiError';
import { ApiResponse } from '../utils/ApiResponse';
import { emitToProject } from '../config/socket';

export const createProject = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, key, description, methodology } = req.body;
    const orgId = (req as any).user.orgId;
    const userId = (req as any).user.id;

    // Check if key already exists in org
    const existing = await prisma.project.findFirst({
      where: { key, orgId }
    });
    
    if (existing) {
      throw new ApiError(400, `Project key ${key} is already in use`);
    }

    const project = await prisma.project.create({
      data: {
        name,
        key,
        description,
        methodology: methodology || 'KANBAN',
        orgId,
        leadId: userId,
        // Create a default board for the project automatically
        boards: {
          create: {
            name: `${key} Board`,
            type: methodology?.toLowerCase() || 'kanban',
            columns: {
              create: [
                { name: 'To Do', order: 0, color: '#6B778C' },
                { name: 'In Progress', order: 1, color: '#0052CC' },
                { name: 'Done', order: 2, color: '#00875A' }
              ]
            }
          }
        }
      },
      include: {
        boards: true
      }
    });

    ApiResponse.success(res, project, 201);
  } catch (error) {
    next(error);
  }
};

export const getProjects = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orgId = (req as any).user.orgId;

    const projects = await prisma.project.findMany({
      where: { orgId },
      include: {
        _count: {
          select: { tasks: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    ApiResponse.success(res, projects);
  } catch (error) {
    next(error);
  }
};

export const getProjectById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const orgId = (req as any).user.orgId;

    const project = await prisma.project.findFirst({
      where: { id, orgId },
      include: {
        boards: {
          include: {
            columns: {
              orderBy: { order: 'asc' }
            }
          }
        }
      }
    });

    if (!project) {
      throw new ApiError(404, 'Project not found');
    }

    ApiResponse.success(res, project);
  } catch (error) {
    next(error);
  }
};

export const updateProject = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const orgId = (req as any).user.orgId;
    const updateData = req.body;

    const project = await prisma.project.findFirst({ where: { id, orgId } });
    if (!project) throw new ApiError(404, 'Project not found');

    const updated = await prisma.project.update({
      where: { id },
      data: updateData
    });

    emitToProject(id, 'project:updated', updated);

    ApiResponse.success(res, updated);
  } catch (error) {
    next(error);
  }
};
