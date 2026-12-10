import Joi from "joi"

class baseDto {
  static schema=Joi.object({})
  static  validate(data){
    const {error,value}=this.schema.validate(data,{
      abortEarly:false,
      stripUnknown:true

   })
  if(error) {
    const errors = error.details.map((e)=>e.message)
    return {error:errors,value:null}
  }

  return {error:null,value}
  }
}
export default baseDto
// abortEarly :true means stop at first error,
//              :false means Collects all validation errors.
// stripUnknown : Removes unknown properties from the validated value.
// allowUnkwon : true toh extra aa sakte h accept karta hai
// convert :rtue "20"==> 20 
