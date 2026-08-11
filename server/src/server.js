const dotenv = require("dotenv");
dotenv.config();
const app = require("./app");
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
const connectDB = require("./config/db");
connectDB();

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});