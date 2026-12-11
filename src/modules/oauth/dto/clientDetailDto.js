import Joi from "joi";
import baseDto from "../../../common/Dto/Base.dto.js";

class ClientDto extends baseDto{
  static schema= Joi.object({
    Name:Joi.string().required().min(2).max(45),
    RedirctUrl:Joi.string(),
    email:Joi.string().email().max(322).required(),  //.pattern(/@gmail\.com$/)
password:Joi.string().min(6).max(66).required(),
    
  })


}
export default ClientDto