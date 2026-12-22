import { createContext,useContext,useState } from "react";


const AuthContext = createContext();



export const AuthProvider = ({children})=>{
  
  const savedUser  = localStorage.getItem("user");
  const savedToken  = localStorage.getItem("token");
  
  const [user,setUser] = useState(savedUser && savedUser !== "undefined"?JSON.parse(savedUser):null) 
  const [token,setToken] = useState(savedToken && savedUser !== "undefined" ||null)
  
  
  const login = (userData,jwtToken)=>{

    localStorage.setItem("user",JSON.stringify(userData))
    setUser(userData)

    localStorage.setItem("token",jwtToken)
    setToken(jwtToken)


  }
  const logout= ()=>{
    localStorage.removeItem("user")
    localStorage.removeItem("token")
    setUser(null)
    setToken(null)

  }
  
  return <AuthContext.Provider value={{ user, token, login, logout }}>{children}</AuthContext.Provider>
}


export const useAuth = ()=>useContext(AuthContext);










