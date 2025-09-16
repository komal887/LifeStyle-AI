const express = require("express");
const mongoose = require("mongoose");
const port = 3000;
const cors = require("cors");
const app = express();
const path = require("path");
const bodyParser = require("body-parser");
const methodOverride = require("method-override");
const session = require("express-session");
const flash = require("connect-flash");

// Import Routes
const profileRoutes = require("./routes/routes");

// Middleware
app.use(express.static(path.join(__dirname, "public")));
app.use(cors());
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(methodOverride("_method"));

// EJS setup
app.set("view engine", "ejs");
app.set("views", "views");

//  Session middleware (needed for flash)
app.use(session({
  secret: "mySecretKey", // change this to something secure
  resave: false,
  saveUninitialized: true
}));

//  Flash middleware
app.use(flash());

//  Make flash messages available in all views
app.use((req, res, next) => {
  res.locals.success_msg = req.flash("success_msg");
  res.locals.error_msg = req.flash("error_msg");
  res.locals.errors = req.flash("errors")[0] || {};
  res.locals.formData = req.flash("formData")[0] || {};
  next();
});


// MongoDB connection
main()
  .then(() => {
    console.log("MongoDB Connected");
  })
  .catch((err) => console.log(" DB error:", err));

async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/LifeStyle");
}

// Routes
app.use("/", profileRoutes);

// Default route
app.get("/", (req, res) => {
  res.render("UserProfile", { 
    formData: req.flash("formData")[0] || {}, 
    errors: req.flash("errors")[0] || {},
    success_msg: req.flash("success_msg") || [],
    error_msg: req.flash("error_msg") || []
  });
});




// Start Server
app.listen(port, () => {
  console.log(` Listening on http://localhost:${port}`);
});
