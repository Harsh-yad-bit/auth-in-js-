
import ApiError from "../../common/utils/Api.Error.js"
import { VerifyAccessToken } from "../../common/utils/jwt.utils.js"
import USER from "./auth.model.js"

const authentication=async(req,res,next)=>{
  const  accesstoken = req.cookies?.accesToken

  const decoded=VerifyAccessToken(accesstoken)
  if(!decoded.id){
     throw ApiError.badrequest("user is not login ")
  }

const user=await USER.findById(decoded.id)
if(!user) throw ApiError.badrequest("user is not login ")
if(!user.isVerified){
   throw ApiError.badrequest("user is not verifed ")
}
req.user={
   id:user._id,
   email:user.email,
   firstName:user.firstName
}
next()
}
export default authentication