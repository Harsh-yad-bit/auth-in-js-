import Joi from "joi";
import baseDto from "../../../common/Dto/Base.dto.js";

class verifyEmailDto extends baseDto{
  static schema= Joi.object({

    email:Joi.string().email().max(322).required(),  //.pattern(/@gmail\.com$/)
otp:Joi.number()
  })


}
export default verifyEmailDto