import mongoose from "mongoose";
import bcrypt from 'bcryptjs'



const userSchema = new mongoose.Schema({
  name:String,
  email:String,
  password:String,
  role:{
    type:String,
    enum:["citizen","staff","admin"],
    default:"citizen"
  },
  trust_score:{type:Number,default:0},
  total_issue_submitted:{type:Number,default:0}
 
},{timestamps:true})


// 🔐 Hash password
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  this.password = await bcrypt.hash(this.password, 10);
});

// 🔑 Compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model("User", userSchema);





