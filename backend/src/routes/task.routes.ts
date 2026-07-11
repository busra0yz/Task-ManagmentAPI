import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import * as taskController from '../controllers/task.controller';

const router = Router();

router.use(authenticate);

const createTaskSchema = z.object({
  body: z.object({
    title: z.string().min(1),
    description: z.string().optional(),
    priority: z.enum(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']).optional(),
    projectId: z.string().uuid(),
    columnId: z.string().uuid(),
    assigneeId: z.string().uuid().optional().nullable(),
    storyPoints: z.number().optional().nullable(),
    labels: z.array(z.string()).optional()
  })
});

const updateTaskSchema = z.object({
  body: z.object({
    title: z.string().min(1).optional(),
    description: z.string().optional(),
    priority: z.enum(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']).optional(),
    status: z.string().optional(),
    assigneeId: z.string().uuid().optional().nullable(),
    storyPoints: z.number().optional().nullable(),
    labels: z.array(z.string()).optional()
  })
});

const moveTaskSchema = z.object({
  body: z.object({
    sourceColumnId: z.string().uuid(),
    destinationColumnId: z.string().uuid(),
    sourceIndex: z.number().min(0),
    destinationIndex: z.number().min(0),
  })
});

router.post('/', validate(createTaskSchema), taskController.createTask);
router.get('/', taskController.getTasks);
router.put('/:id', validate(updateTaskSchema), taskController.updateTask);
router.post('/:id/move', validate(moveTaskSchema), taskController.moveTask);

export default router;
