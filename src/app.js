import express from "express"
import cookie from "cookie-parser"
import authRouter from "./modules/auth/auth.routes.js"
import OauthRouter from "./modules/oauth/routes.js"
const app=express()
//middleware
app.use(express.json())
app.use(cookie())

app.use("/auth",authRouter)
app.use("/Oauth",OauthRouter)
export default app