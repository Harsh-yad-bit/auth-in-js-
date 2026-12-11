import ApiResponse from "../../common/utils/Api.Response.js"
import * as authService from "./services.js"
const publickey=async(req,res)=>{
const key=await authService.publickey()
res.status(200).json(key)

}
const oidc=async(req,res)=>{
  const servicesDiscovery={
    issuer:"http://localhost:8080/auth",
    authorization_endpoint:"http://localhost:8080/auth/login",
    userinfo_endpoints:"http://localhost:8080/auth/getme",
    jwks_uri:"http://localhost:8080/Oauth/publickey"

  }
 res.status(200).json(servicesDiscovery)
}
const devConsoleSignup=async(req,res)=>{
const user=await authService.devConsoleSignup(req.body)
ApiResponse.ok(res,user.message)
}
const devConsoleLogin=async(req,res)=>{
const user=await authService.devConsoleLogin(req.body)
ApiResponse.ok(res,user.message)
}
export { publickey,oidc,devConsoleSignup,devConsoleLogin}