"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const problemController_1 = require("../controllers/problemController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Apply auth protection middleware to all endpoints in this router
router.use(auth_1.protect);
router.get('/stats', problemController_1.getDashboardStats);
router.get('/', problemController_1.getProblems);
router.post('/', problemController_1.createProblem);
router.put('/:id', problemController_1.updateProblem);
router.delete('/:id', problemController_1.deleteProblem);
exports.default = router;
