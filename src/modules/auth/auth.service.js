import ApiError from "../../common/utils/Api.Error.js"
import { CreateHash, GenrateAccessToken, GenrateRefreshToken, OTP } from "../../common/utils/jwt.utils.js"
import USER from "./auth.model.js"
import {sendMail} from "../../common/utils/mail.js"
import USERCLIENT from "./clientuser.model.js"


const register=async({firstName,lastName,email,password})=>{
const userExist=await USER.findOne({email})
if(userExist) throw ApiError.badrequest("user Already Exist please login ")
  const user=await USER.create({
firstName,
lastName,
email,
password
})
const userobj=user.toObject()
delete userobj.rseetPasswordToken
delete userobj.verficationToken
delete userobj.refreshToken
return userobj
}

const login=async({email,password,ci})=>{
const userExist=await USER.findOne({email}).select("+password")

if(!userExist) throw ApiError.badrequest("user not exist Please Singup  ")
  //password check 
 const isPasswordValid = await userExist.comparePassword(password);
if(!isPasswordValid) throw ApiError.badrequest("Invalid user Email or Password ")
  

if(!userExist.isVerified){
  const verficationToken=OTP()
  await sendMail({
  email: userExist.email,
  data: verficationToken
  
});
const hashVerficationToken=CreateHash(verficationToken)
userExist.verficationToken=hashVerficationToken
userExist.verificationTokenExpiresIn=new Date(Date.now() + 10 * 60 * 1000);
await userExist.save({
  validateBeforeSave:false
})
return {
  message:"Otp is sent at your email "}
}



const accessToken =GenrateAccessToken({id:userExist.id})
const refreshToken =GenrateRefreshToken({id:userExist.id})
userExist.refreshToken=refreshToken
userExist.isVerified=true
await userExist.save({
  validateBeforeSave:false
})
// short code 

const userclient = await USERCLIENT.create({
  email,
  clientId:ci,
  userId:userExist._id,

shortcode:accessToken
})

return {
accessToken,refreshToken,message:"user is verified"
}




}

const verfiyEmail=async ({email,otp})=>{
  const hashOtp=CreateHash(otp)
const userExist=await USER.findOne({email})
if(!userExist) throw ApiError.badrequest("user not exist Please Singup  ")
if(userExist.isVerified){
  throw ApiError.badrequest("user email is already verified  ")
}
if(userExist.verificationTokenExpiresIn.getTime()<Date.now()){
throw ApiError.badrequest("OTP exireped ")


}
if(userExist.verficationToken!==hashOtp){
  throw ApiError.badrequest(" Wrong OTP")
}
const accessToken =GenrateAccessToken({id:userExist.id})
const refreshToken =GenrateRefreshToken({id:userExist.id})
userExist.refreshToken=refreshToken
userExist.isVerified=true
await userExist.save({
  validateBeforeSave:false
})
const userobj =userExist.toObject()

return {
accessToken,refreshToken,message:"user is verified"
}

}
const resendOtp=async({email})=>{
  const userExist=await USER.findOne({email})
if(!userExist) throw ApiError.badrequest("user not exist Please Singup  ")
if(userExist.isVerified){
return {
  message:"user is already verified"
}
}
const verficationToken=OTP()
  await sendMail({
  email: userExist.email,
  data: verficationToken
  
});
const hashVerficationToken=CreateHash(verficationToken)


userExist.verficationToken=hashVerficationToken
userExist.verificationTokenExpiresIn=new Date(Date.now() + 10 * 60 * 1000);
await userExist.save({
  validateBeforeSave:false
})
return {
  message:"otp resend at your email"
}
}

const getMe=async({id})=>{
  const user=await USER.findById(id)
if(!user) throw ApiError.badrequest("user not exist Please Singup  ")
 const userobj=user.toObject()

return userobj
}
export {
  register,login,verfiyEmail,getMe,resendOtp
}