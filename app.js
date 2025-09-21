if (process.env.NODE_ENV != "production") {
  require("dotenv").config();
}


const express = require("express");
const app = express();
const path = require("path");
const mongoose = require("mongoose");
const methodOverride = require("method-override");
const session = require("express-session");
const MongoStore = require('connect-mongo');
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");

const User = require("./models/user.js")

const userRouter = require("./routes/user.js")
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

const dbUrl = process.env.ATLASDB_URL;

async function main() {
  await mongoose.connect(dbUrl);
}
main()
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log(err));

  // ---------------------- Session Config ----------------------

const store = MongoStore.create({
  mongoUrl: dbUrl,
  crypto: {
    secret: process.env.SECRET,
  },
  touchAfter: 24 * 3600, // time period in seconds
})

store.on("error", ()=>{
  console.log("Error in Mongo Session Store", err);
})

const sessionConfig = {
  store,   // -->  store : store,
  secret: process.env.SECRET,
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


// Session middleware
app.use(session(sessionConfig));
app.use(flash());

// Initialize passport
app.use(passport.initialize());
app.use(passport.session());

// Telling passport to use local strategy with User model
passport.use(new LocalStrategy(User.authenticate()));

// Serialize & deserialize users
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// Middleware to make flash messages available in views
app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  next();
});


// ---------------------- Routes ----------------------
app.get("/", (req, res) => res.redirect("/listings"));


app.use("/", userRouter);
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

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
});
