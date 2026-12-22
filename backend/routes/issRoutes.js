import express from 'express'
import {createIss,deleteIss,listIss,GetIss,updateIss,getNearbyIssues,editMyIss} from '../controller/issueController.js'
import protect, { requireRole } from '../middleware/authmiddleware.js';
import upload from '../middleware/uploadMiddleware.js';
const router = express.Router();


router.get("/" , listIss)
router.get("/nearby",getNearbyIssues)
router.get("/:id",GetIss)
router.put('/:id',protect,requireRole('admin'),updateIss);
router.delete('/:id',protect,deleteIss)
router.post("/post",protect,upload.single("image"),createIss)
router.put('/:id/edit',protect,editMyIss)
export default router