require("dotenv").config();
const express = require("express");
const app = express();
const path = require("path");
const PORT = process.env.PORT || 3500;
const connectDB = require("./config/dbConn");
const mongoose = require("mongoose");

connectDB();

app.use(express.json());

// Routes
app.use("/", express.static(path.join(__dirname, "/public")));
app.use("/", require("./routes/root"));
app.use("/users", require("./routes/userRoutes"));
app.use("/rolls", require("./routes/rollRoutes"))
app.use("/stocks", require("./routes/filmStockRoutes"))
app.use("/cameras", require("./routes/cameraRoutes"))
app.use("/lenses", require("./routes/lensRoutes"))


// DB Connection
mongoose.connection.once("open", () => {
  console.log("Connected to MongoDB");
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});

mongoose.connection.on("error", (err) => {
  console.log(err);
});
