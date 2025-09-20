import express from "express";
import Limiter from "./Limiter.js";
const app = express();
const limiter = Limiter({
  max: 10,
  windowsMs: 1000 * 60,
  message: "Too many request from this IP Address. Please try after some time",
});
app.use((req, res, next) => {
  console.log(`${req.method} ${req.originalUrl}`);
  next();
});
app.use("/user", limiter);

app.get("/", (req, res) => {
  return res.send("Hello");
});

app.get("/user", (req, res) => {
  return res.send("Hello Users");
});
app.listen(2000, () => console.log("Server Started"));
