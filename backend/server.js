import express from 'express'
import dotenv from 'dotenv'
import connectDB from './config/connectDB.js'
dotenv.config();
import authRoutes from "./routes/authRoutes.js"
import issRoutes from './routes/issRoutes.js'
import corrobationRoutes from './routes/corroborationRoutes.js'
import deptRoutes from './routes/deptRoutes.js'
import NotificationRoutes from './routes/notificationRoutes.js'
import cors from 'cors'
const app = express()


app.use(cors({
  origin: true,
  credentials: true
}));
app.use(express.json())
app.use("/api/auth", authRoutes);
app.use("/api/iss",issRoutes); 
app.use("/api/corr",corrobationRoutes);
app.use("/uploads",express.static("uploads"));
app.use("/api/dept",deptRoutes);
app.use("/api/notifications",NotificationRoutes)







app.get("/",(req,res)=>{console.log("HELLOW WEBSTIE");
  res.json({msg:"Its Working"})
})
connectDB().then(()=>{
  app.listen(process.env.PORT,()=>console.log(`Server Running at http://localhost:${process.env.PORT}`)
  )
})






