import mongoose from "mongoose"

const userClientSchema=new mongoose.Schema({
  Clientid:{
    type:String
  },
    userId:{
    type:String
  },
  email:{
 type:String,
required:[true,"Email is required"],
unique:true
  },
  shortCode:{
     type:String
  }
},{timestamps:true})
userClientSchema.pre("save",async function (){
   if (!this.isModified("shortcode")) return
  const user = await CLIENT.findOne({email:this.email})
  if(!user) return 
const hashPassword=await crypto.createHmac("sha256",user.clientSceret).update(this.shortCode).digest("hex")
this.shortCode=hashPassword

})
const USERCLIENT=mongoose.model("userclient",userClientSchema)
export default USERCLIENT