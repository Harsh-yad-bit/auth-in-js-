
import CLIENT from './model.js';
import ApiError from '../../common/utils/Api.Error.js';
import { OTP, rawtoken } from '../../common/utils/jwt.utils.js';
import { sendOAuthCredentials } from '../../common/utils/mail.js';
import { publicJwk } from '../../../publick.key.js';
const publickey=async()=>{
const pk=publicJwk
return pk
} 
const devConsoleLogin=async({email,password})=>{
const client =await CLIENT.findOne({email})
if(!client) throw ApiError.badrequest(" Client is not Registed")
const isMatch =await client.comparePassword(password)
if(!isMatch)
{
  throw ApiError.badrequest(" Client email and password not match ")
}


await sendOAuthCredentials({email,clientId:client.clientId,clientSecret:client.clientSceret,clientName:client.Name})
return {
  message :" mail sent with clientid and client screet"
} }
const devConsoleSignup=async({Name,email,password,RedirectUrl})=>{
const client =await CLIENT.findOne({email})
if(client) throw ApiError.badrequest(" Client alrady exist so login ")

const user=await CLIENT.create({
  Name,
  email,
  password,clientId:rawtoken(),
  clientSceret:OTP(),
  RedirectUrl
})


await sendOAuthCredentials({email,clientId:user.clientId,clientSecret:user.clientSceret,clientName:Name})
await user.save({
validateBeforeSave:false
}
) 
return {
  message :" mail sent with clientid and client screet"
}}
export{
  publickey,devConsoleLogin,devConsoleSignup
}