import express from 'express'
import { listDept ,createDept} from '../controller/departmentController.js'
import protect, { requireRole } from '../middleware/authmiddleware.js'


const router = express.Router()

router.get("/",listDept)
router.post("/post",protect,requireRole("admin"),createDept)



export default router