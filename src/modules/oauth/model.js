
import bcrypt from "bcrypt"
import mongoose from "mongoose";

const ClientSchema = new mongoose.Schema({
  Name:{
    type:String,
required:[true,"Name is required"],
minLength:2,
maxLength:45
  },
  RedirectUrl:{
     type:String
  },
  email:{
 type:String,
required:[true,"Email is required"],
unique:true
  },
  password:{
     type:String,
  
required:[true,"password is required"],
minLength:6,
maxLength:66
  },
  clientId:{
 type:String
  },
    clientSceret:{
 type:String
  }


},{timestamps:true})

ClientSchema.pre("save",async function (){
   if (!this.isModified("password")) return
const hashPassword=(await bcrypt.hash(this.password,10))
this.password=hashPassword

})
ClientSchema.methods.comparePassword=async function(pass){
return await bcrypt.compare(pass,this.password)
}
const CLIENT = mongoose.model("client",ClientSchema)
export default CLIENT