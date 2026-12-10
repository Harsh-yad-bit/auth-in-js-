import Joi from "joi";
import baseDto from "../../../common/Dto/Base.dto.js";

class RegisterDto extends baseDto{
  static schema= Joi.object({
    firstName:Joi.string().required().min(2).max(45),
    lastName:Joi.string().min(2).max(45),
    email:Joi.string().email().max(322).required(),  //.pattern(/@gmail\.com$/)
password:Joi.string().min(6).max(66).required(),
 refreshToken:Joi.string().optional(),
  resetPasswordToken:Joi.string(),
  isVerified:Joi.boolean().default(false),
  verficationToken:Joi.string(),
    verificationTokenExpiresIn:Joi.date(),
    resetPasswordTokenExpiresIn:Joi.date()

    
  })


}
export default RegisterDto
// optional vs req
// optinal = user has a choice: provide a valid value or skip the field completely.
// - {} → Valid
// - { name: null } → Invalid
// - { name: "" } → Invalid
// - { name: "Harsh" } → Valid