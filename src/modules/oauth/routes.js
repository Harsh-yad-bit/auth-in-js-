import { Router } from "express";
import * as authController from "./controller.js"
import { validate } from "../../common/middleware/validate.js";
import ClientDto from "./dto/clientDetailDto.js";
import ClientLoginDto from "./dto/loginClientdto.js";
const router=Router()
router.get("/publickey",authController.publickey)
router.get("/.well-known/openid-configuration",authController.oidc)
router.post("/devloperConsole/signup",validate(ClientDto),authController.devConsoleSignup)
router.post("/devloperConsole/login",validate(ClientLoginDto),authController.devConsoleLogin)

export default router
// 