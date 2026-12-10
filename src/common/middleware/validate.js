import ApiError from "../utils/Api.Error.js"

export function validate(dtoclass){
return (req,res,next)=>{
const {error,value}= dtoclass.validate(req.body)
if(error ) throw ApiError.badrequest("Send required fields")
  req.user=value
next()
}
}
