import express from 'express'
import protect from '../middleware/authmiddleware.js'
import {CreateCorroboration,deleteCorroboration,getYourCorroborations,toggleCorroboration}from '../controller/corroborationController.js'

const router = express.Router();


router.get("/",protect,getYourCorroborations)
router.post("/toggle",protect,toggleCorroboration)
router.post("/corroborate",protect,CreateCorroboration)
router.delete("/delete",protect,deleteCorroboration)
export default router;


