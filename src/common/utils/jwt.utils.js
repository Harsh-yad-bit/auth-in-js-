import crypto from "crypto"
import jwt from "jsonwebtoken"
import { privateJwk, publicJwk } from "../../../publick.key.js";

const privateKey = crypto.createPrivateKey({
  key: privateJwk,
  format: "jwk"
});

const publicKey = crypto.createPublicKey({
  key: publicJwk,
  format: "jwk"
});


const genrateResetToken=()=>{
const rawtoken =crypto.randomBytes(32).toString("hex")
const hashedToken=crypto.createHash("sha256").update(rawtoken).digest("hex")
return {rawtoken,hashedToken}
}
const hashed=(data)=>{
  return crypto.createHash("sha256").update(data).digest("hex")
}
const GenrateAccessToken=(payload)=>{
return jwt.sign(payload,privateKey,{
     algorithm: "RS256",
  expiresIn:process.env.ACCESS_TOKEN_EXPIRE_IN||"15m"
})
}
const GenrateRefreshToken=(payload)=>{
return jwt.sign(payload,process.env.REFRESH_TOKEN_SCERET,{
  expiresIn:process.env.REFRESH_TOKEN_EXPIRE_IN||"7d"
})
}
const VerifyAccessToken=(token)=>{
return jwt.verify(token,publicKey,{
     algorithm: "RS256",
})
}
const VerfiyRefreshToken=(token)=>{
return jwt.verify(token,process.env.REFRESH_TOKEN_SCERET)
}
const rawtoken=()=>{
return crypto.randomBytes(32).toString("hex")

}
const OTP=()=>{
  return crypto.randomInt(100000,1000000).toString()
}
const CreateHash=(token)=>{
  return crypto.createHash("sha256").update(token).digest("hex")
}






export {genrateResetToken,hashed,
  GenrateAccessToken,GenrateRefreshToken,VerfiyRefreshToken,VerifyAccessToken,rawtoken,OTP,CreateHash,publicKey
}
