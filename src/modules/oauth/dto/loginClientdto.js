import Joi from "joi";
import baseDto from "../../../common/Dto/Base.dto.js";

class ClientLoginDto extends baseDto{
  static schema= Joi.object({


    email:Joi.string().email().max(322).required(),  //.pattern(/@gmail\.com$/)
password:Joi.string().min(6).max(66).required(),
    
  })


}
export default ClientLoginDto