import jwt from 'jsonwebtoken'
import User from '../models/User.js';


export const requireRole =(...roles) => (req,res,next)=>{
  try {
    const foundRole= req.user.role;

    if (!roles.includes(foundRole)) {
      return res.status(403).send("Role does not have permission")
    }    

    next();

  } catch (error) {
    return res.status(400).send("Error at Roles")
  }
}














const protect = async (req, res, next) => {
  try {
    const auth = req.headers.authorization;
    
    if (!auth) { 
      return res.status(401).json({ msg: "authorization not found" });
    }

    const parts = auth.split(" ");
    if (parts[0] !== 'Bearer' || !parts[1]) { 
      return res.status(401).json({ msg: "Problem with auth token format" });
    }

    const token = parts[1];

    // FIX 1: Use jwt.verify instead of jwt.decode to check signature & expiration
    const dtoken = jwt.verify(token, process.env.JWT_SECRET);

    // FIX 2: Check if user exists and add return to stop execution if missing
    const user = await User.findById(dtoken.id);
    if (!user) { 
      return res.status(401).json({ msg: "invalid access, user no longer exists" });
    }

    // Optional: attach user to req so controllers can use it later
    req.user = user;

    next();
  } catch (error) {
    return res.status(401).json({ msg: "Not authorized, token failed", error: error.message });
  }
}

export default protect;