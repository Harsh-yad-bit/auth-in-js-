import {Router} from "express"
import { validate } from "../../common/middleware/validate.js"
import RegisterDto from "./dto/Register.dto.js"
import * as authController from "./auth.controller.js"
import LoginDto from "./dto/Logindto.js"
import verifyEmailDto from "./dto/verfiyEmail.dto.js"
import authentication from "./auth.middleware.js"
const router=Router()
//routes
router.post("/register",validate(RegisterDto),authController.register)
router.post("/login",validate(LoginDto),authController.login)
router.post("/verfiyemail",validate(verifyEmailDto),authController.verifyEmail)
router.post("/resendotp",authController.resend)
router.get("/getme",authentication,authController.getMe)
export default router