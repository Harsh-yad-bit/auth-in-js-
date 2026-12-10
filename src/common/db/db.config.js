import mongoose from "mongoose";
async function connectdb(){
 await mongoose.connect(process.env.DATABASE_URI)
}
export default connectdb