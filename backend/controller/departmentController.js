import department from "../models/Department.js";

export const createDept = async (req, res) => {
  try {

    const created_department = await department.create(req.body);

    return res.json({"deparment":created_department})

  } catch (error) {
    return res.status(400).send("error at Creation of dept");
  }
};


export const listDept = async (req,res)=>{
  
  try {
    const list = await department.find()
    
    if(list.length == 0){
      return res.status(404).json("list empty")
    }
    return res.json({"list of department":list})

  } catch (error) {
     return res.status(500).send("error at Listing of dept");
  
  }

}