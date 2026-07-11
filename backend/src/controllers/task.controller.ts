import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { ApiError } from '../utils/ApiError';
import { ApiResponse } from '../utils/ApiResponse';
import { emitToProject } from '../config/socket';

export const createTask = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, description, priority, projectId, columnId, assigneeId, storyPoints, labels } = req.body;
    const reporterId = (req as any).user.id;
    const orgId = (req as any).user.orgId;

    // Verify project belongs to user's org
    const project = await prisma.project.findFirst({ where: { id: projectId, orgId } });
    if (!project) throw new ApiError(404, 'Project not found');

    // Get highest order in the column
    const highestOrderTask = await prisma.task.findFirst({
      where: { columnId },
      orderBy: { order: 'desc' }
    });
    const nextOrder = highestOrderTask ? highestOrderTask.order + 1 : 0;

    const task = await prisma.task.create({
      data: {
        title,
        description,
        priority: priority || 'MEDIUM',
        projectId,
        columnId,
        assigneeId,
        reporterId,
        storyPoints,
        labels: labels || [],
        order: nextOrder,
      },
      include: {
        assignee: { select: { id: true, firstName: true, lastName: true, avatar: true } },
        reporter: { select: { id: true, firstName: true, lastName: true, avatar: true } }
      }
    });

    // Emit real-time event to all clients viewing this project
    emitToProject(projectId, 'task:created', task);

    ApiResponse.success(res, task, 201);
  } catch (error) {
    next(error);
  }
};

export const getTasks = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { projectId } = req.query;
    if (!projectId) throw new ApiError(400, 'projectId is required');

    const tasks = await prisma.task.findMany({
      where: { projectId: String(projectId) },
      include: {
        assignee: { select: { id: true, firstName: true, lastName: true, avatar: true } },
        reporter: { select: { id: true, firstName: true, lastName: true, avatar: true } },
        comments: { select: { id: true } },
        attachments: { select: { id: true } }
      },
      orderBy: { order: 'asc' }
    });

    ApiResponse.success(res, tasks);
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const userId = (req as any).user.id;

    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) throw new ApiError(404, 'Task not found');

    const updatedTask = await prisma.task.update({
      where: { id },
      data: updateData,
      include: {
        assignee: { select: { id: true, firstName: true, lastName: true, avatar: true } },
        reporter: { select: { id: true, firstName: true, lastName: true, avatar: true } }
      }
    });

    // Record history
    await prisma.taskHistory.create({
      data: {
        taskId: id,
        field: 'general_update',
        changedBy: userId
      }
    });

    emitToProject(updatedTask.projectId, 'task:updated', updatedTask);

    ApiResponse.success(res, updatedTask);
  } catch (error) {
    next(error);
  }
};

export const moveTask = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { sourceColumnId, destinationColumnId, sourceIndex, destinationIndex } = req.body;
    const userId = (req as any).user.id;

    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) throw new ApiError(404, 'Task not found');

    // Run order logic in a transaction
    await prisma.$transaction(async (tx) => {
      if (sourceColumnId === destinationColumnId) {
        // Same column reorder
        if (sourceIndex < destinationIndex) {
          // Moved down: shift everything between source and dest UP by 1
          await tx.task.updateMany({
            where: {
              columnId: sourceColumnId,
              order: { gt: sourceIndex, lte: destinationIndex }
            },
            data: { order: { decrement: 1 } }
          });
        } else {
          // Moved up: shift everything between dest and source DOWN by 1
          await tx.task.updateMany({
            where: {
              columnId: sourceColumnId,
              order: { gte: destinationIndex, lt: sourceIndex }
            },
            data: { order: { increment: 1 } }
          });
        }
        
        await tx.task.update({
          where: { id },
          data: { order: destinationIndex }
        });
      } else {
        // Moving to a different column
        // 1. Shift tasks in source column UP
        await tx.task.updateMany({
          where: { columnId: sourceColumnId, order: { gt: sourceIndex } },
          data: { order: { decrement: 1 } }
        });
        
        // 2. Shift tasks in destination column DOWN
        await tx.task.updateMany({
          where: { columnId: destinationColumnId, order: { gte: destinationIndex } },
          data: { order: { increment: 1 } }
        });

        // 3. Update the task itself
        await tx.task.update({
          where: { id },
          data: { columnId: destinationColumnId, order: destinationIndex }
        });

        // Record column change in history
        await tx.taskHistory.create({
          data: {
            taskId: id,
            field: 'columnId',
            oldValue: sourceColumnId,
            newValue: destinationColumnId,
            changedBy: userId
          }
        });
      }
    });

    const updatedTask = await prisma.task.findUnique({ 
      where: { id },
      include: {
        assignee: { select: { id: true, firstName: true, lastName: true, avatar: true } },
        reporter: { select: { id: true, firstName: true, lastName: true, avatar: true } }
      }
    });

    // Emit the complex move event to clients so they can sync UI
    emitToProject(task.projectId, 'task:moved', {
      task: updatedTask,
      sourceColumnId,
      destinationColumnId,
      sourceIndex,
      destinationIndex
    });

    ApiResponse.success(res, updatedTask);
  } catch (error) {
    next(error);
  }
};
