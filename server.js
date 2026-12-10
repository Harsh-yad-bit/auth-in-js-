
import http from "node:http";
import app from "./src/app.js";
import dotenv from "dotenv";
import connectdb from "./src/common/db/db.config.js";

dotenv.config();

async function main() {
  try {
    const port = process.env.PORT || 8080;

    // Connect database first
    await connectdb();
    console.log("Database connected successfully");

    // Create HTTP server
    const server = http.createServer(app);

    // Start server only after DB connection
    server.listen(port, () => {
      console.log("Server is listening at", port);
    });

  } catch (err) {
    console.error("Error at server:", err.message);
    process.exit(1);
  }
}

main();
