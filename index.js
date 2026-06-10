require("dotenv").config();

const express = require("express");
const expressLayouts = require("express-ejs-layouts");
const connectDB = require("./config/db");
const session = require("express-session");

const app = express();
const PORT = 3000;

connectDB();

app.use(expressLayouts);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));
app.set("view engine", "ejs");
app.set("layout", "./layouts/main");
app.use("/uploads", express.static("uploads"));

app.use(
  session({
    secret: process.env.SECRET_KEY,
    resave: false,
    saveUninitialized: false,
  }),
);

app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

app.use("/", require("./routes/main"));

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
