import ApiResponse from "../../common/utils/Api.Response.js"

import * as authService from "./auth.service.js"
const register=async(req,res)=>{
  const user=await authService.register(req.body)
  ApiResponse.create(res,"user is created",user)
}
const login=async(req,res)=>{
  const user=await authService.login(req.body)
if(user.accessToken){
  res.cookie("accesToken", user.accessToken,{
  httpOnly:true,
  secure:true
})
res.cookie("refreshToken", user.refreshToken,{
  httpOnly:true,
  secure:true
})


return res.status(200).json({
  message: user.message,
  a:"user have client id ",
  needsVerification: false
});
}
return res.status(200).json({
  message: user.message,
    a:"user have client id ",
  needsVerification: true
});
}
const verifyEmail=async(req,res)=>{
const user=await authService.verfiyEmail(req.body)
res.cookie("accesToken", user.accessToken,{
  httpOnly:true,
  secure:true
})
res.cookie("refreshToken", user.refreshToken,{
  httpOnly:true,
  secure:true
})
ApiResponse.accept(res,user.message,{accesToken:user.accessToken,refreshToken:user.refreshToken})
}
const getMe=async(req,res)=>{
  const user=await authService.getMe({id:req.user.id})
ApiResponse.ok(res,"user found ",user)
}
const resend=async(req,res)=>{
  const user=await authService.resendOtp(req.body)
ApiResponse.ok(res,user.message)
}
export{
  register,login,verifyEmail,getMe,resend
}