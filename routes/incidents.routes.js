import express from 'express';
import * as IncidentsController from '../controllers/incidents.controller.js';
import { verifyToken } from '../controllers/auth.controller.js';
import { requireRole, requireAdmin } from '../middlewares/auth.middlewares.js';
import { canModifyIncident, validateIncident} from '../middlewares/incidents.middlewares.js';
import { requireStatus } from '../middlewares/users.middleware.js';

const router = express.Router();

router.route('/')
    .get(verifyToken, requireStatus("suspended", "active"), requireRole("student", "staff", "admin"), IncidentsController.getIncidentList)
    .post(verifyToken, requireStatus("active"), requireRole("student", "staff"), validateIncident, IncidentsController.createIncident);
    
router.route('/:incidentId')
    .get(verifyToken, requireStatus("suspended", "active"), requireRole("student", "staff", "admin"), IncidentsController.getIncident)
    .patch(verifyToken, requireStatus("active"), canModifyIncident, IncidentsController.updateIncident)
    .delete(verifyToken, requireStatus("active"), canModifyIncident, IncidentsController.deleteIncident);

router.route('/:incidentId/comments')
    .get(verifyToken, requireStatus("active"), requireRole("student", "staff", "admin"), IncidentsController.getComments)
    .post(verifyToken, requireStatus("active"), requireRole("student", "staff"), IncidentsController.createComment)

router.route('/:incidentId/comments/:commentId')
    .delete(verifyToken, requireStatus("active"), canModifyIncident, IncidentsController.deleteComment)
    .patch(verifyToken, requireStatus("active"), requireRole("student", "staff"), IncidentsController.flagComment);

export default router;