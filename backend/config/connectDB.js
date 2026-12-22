import mongoose  from "mongoose";

const connectDB = async()=>{
  try {
    mongoose.connect(process.env.MONGO_URL)
    console.log("Database Connected")
  } catch (error) {
    console.log("Some err at Connect DB:",error);
    process.exit(1);
    
  }
}


export default connectDB;