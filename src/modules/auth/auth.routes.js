import {Router} from "express"
import { validate } from "../../common/middleware/validate.js"
import RegisterDto from "./dto/Register.dto.js"
import * as authController from "./auth.controller.js"
import LoginDto from "./dto/Logindto.js"
import verifyEmailDto from "./dto/verfiyEmail.dto.js"
import * as middle from "./auth.middleware.js"
const router=Router()
console.log("AUTH ROUTER LOADED");
//routes
router.post("/register",validate(RegisterDto),authController.register)
router.post("/login",middle.clientVerify,authController.login)
router.post("/verfiyemail",validate(verifyEmailDto),authController.verifyEmail)
router.post("/resendotp",authController.resend)
router.get("/getme",middle.authentication,authController.getMe)
export default router