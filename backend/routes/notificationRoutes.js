import {getMyNotification,MarkasRead} from '../controller/notificationController.js'
import express from 'express'
import protect from '../middleware/authmiddleware.js'

const router = express.Router()


router.get("/",protect,getMyNotification)
router.put("/:id",protect,MarkasRead)


export default router;
