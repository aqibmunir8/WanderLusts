const express = require("express");
const app = express();
const path = require("path");
const mongoose = require("mongoose");
const methodOverride = require("method-override");
const session = require("express-session");
const flash = require("connect-flash");

const listingsRouter = require("./routes/listings");
const reviewsRouter = require("./routes/reviews");
const ExpressError = require("./utils/ExpressError");

// ---------------------- Middleware ----------------------
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));


app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ---------------------- DB Connection ----------------------
async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");
}
main()
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log(err));

// ---------------------- Session Config ----------------------
const sessionConfig = {
  secret: "SuperSecretSessionKey", // change in production
  resave: false,
  saveUninitialized: true,
  cookie: {
    httpOnly: true,         // protects against XSS
    expires: Date.now() + 60 * 60 * 1000,
    maxAge: 1000 * 60 * 60, // 1 hour
    // secure: true,        // uncomment if using HTTPS
  },
  name: "wanderlust.sid"    // custom session cookie name (instead of connect.sid)
};

app.use(session(sessionConfig));
app.use(flash());

// Middleware to make flash messages available in views
app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  next();
});

// ---------------------- Routes ----------------------
app.get("/", (req, res) => res.redirect("/listings"));

app.use("/listings", listingsRouter);
app.use("/listings/:id/reviews", reviewsRouter);

// ---------------------- Error Handler ----------------------
app.use((err, req, res, next) => {
  let { statusCode = 500, message = "Something went wrong!" } = err;
  res.status(statusCode).render("notFound.ejs", { errorMessages: [message] });
});

// ---------------------- 404 ----------------------
app.use((req, res) => {
  res.status(404).render("notFound.ejs", { errorMessages: ["Page Not Found"] });
});

app.listen(3000, () => {
  console.log("🚀 Server running on port 3000");
});
