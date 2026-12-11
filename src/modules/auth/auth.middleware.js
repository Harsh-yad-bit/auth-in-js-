
import ApiError from "../../common/utils/Api.Error.js"
import { VerifyAccessToken } from "../../common/utils/jwt.utils.js"
import CLIENT from "../oauth/model.js"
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
// for login site 
const clientVerify =async(req,res,next)=>{
   try{
   const clientId=req.query.clientId
if(!clientId) throw ApiError.badrequest("client is not authorized")
   const user=await CLIENT.findOne({clientId})
if(!user) throw ApiError.unauthorized("client is not authorized")
   next()
} catch (error) {
        next(error);
    }
   }
export {clientVerify, authentication}