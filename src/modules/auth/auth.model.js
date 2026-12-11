
import bcrypt from "bcrypt"
import mongoose from "mongoose";
import CLIENT from "../oauth/model.js";
import crypto from "crypto"

const userSchema = new mongoose.Schema({
  firstName:{
    type:String,
required:[true,"Name is required"],
minLength:2,
maxLength:45
  },
  lastName:{
     type:String,

minLength:2,
maxLength:45
  },
  email:{
 type:String,
required:[true,"Email is required"],
unique:true
  },
  password:{
     type:String,
     select:false,
required:[true,"password is required"],
minLength:6,
maxLength:66
  },
  refreshToken:{
 type:String,
      select:false
  },
    rseetPasswordToken:{
 type:String,
      select:false
  },
  isVerified:{
    type:Boolean,
    default:false

  },
  verficationToken:{
    type:String
  },
  verificationTokenExpiresIn: {
  type: Date
},
resetPasswordTokenExpiresIn:{
    type: Date
}

},{timestamps:true})
userSchema.pre("save",async function (){
   if (!this.isModified("password")) return
const hashPassword=(await bcrypt.hash(this.password,10))
this.password=hashPassword

})
userSchema.methods.comparePassword=async function(pass){
return await bcrypt.compare(pass,this.password)
}

const USER = mongoose.model("user",userSchema)
export default USER