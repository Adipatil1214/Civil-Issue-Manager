import User from '../models/User.js'
import jwt from 'jsonwebtoken'
const generateToken = (id,role)=>{
  return jwt.sign({id:id,role:role},process.env.JWT_SECRET,{expiresIn:"7d"});
}

export const signup = async (req,res)=>{
  const {name,email,password,role} =req.body

  const userFound  = await User.findOne({email})
  if (userFound) return res.json({"message":"User already exists"})
   
  const user = await User.create({name,email,password,role})  
  
  res.json({
    token:generateToken(user._id,user.role),
    name:user.name,
    email:user.email,
    role:user.role,
    
  })
}



export const login = async (req,res)=>{
  const {email,password} = req.body

  const user = await User.findOne({email})

  if (!user) return res.status(404).json({msg:"user not found"})

  if (!(await user.matchPassword(password))) return res.status(400).json({msg:"password incorrect"})
    
  const token = generateToken(user._id,user.role);
  res.json({token,
    user: {
      id: user._id,
      name:user.name,
      email: user.email,
      role: user.role
    }
  });

}




