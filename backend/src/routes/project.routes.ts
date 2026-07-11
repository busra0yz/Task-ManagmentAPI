import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';
import * as projectController from '../controllers/project.controller';

const router = Router();

// Only authenticated users can access project routes
router.use(authenticate);

const createProjectSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    key: z.string().min(2).max(10).toUpperCase(),
    description: z.string().optional(),
    methodology: z.enum(['SCRUM', 'KANBAN', 'WATERFALL', 'CUSTOM']).optional()
  })
});

const updateProjectSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    description: z.string().optional(),
    status: z.enum(['ACTIVE', 'ARCHIVED', 'COMPLETED']).optional()
  })
});

router.post('/', authorize(['ADMIN', 'MANAGER']), validate(createProjectSchema), projectController.createProject);
router.get('/', projectController.getProjects);
router.get('/:id', projectController.getProjectById);
router.put('/:id', authorize(['ADMIN', 'MANAGER', 'TEAM_LEAD']), validate(updateProjectSchema), projectController.updateProject);

export default router;
