const express = require("express");
const app = express();
const path = require("path");
const mongoose = require("mongoose");
const methodOverride = require("method-override");
const listingsRouter = require("./routes/listings");
const reviewsRouter = require("./routes/reviews");
const ExpressError = require("./utils/ExpressError");

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// DB connection
async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");
}
main().then(() => console.log("✅ MongoDB Connected"))
     .catch(err => console.log(err));

// Routes
app.get("/", (req, res) => res.redirect("/listings"));
app.use("/listings", listingsRouter);
app.use("/listings/:id/reviews", reviewsRouter);

// Error handler
app.use((err, req, res, next) => {
  let { statusCode = 500, message = "Something went wrong!" } = err;
  res.status(statusCode).render("notFound.ejs", { errorMessages: [message] });
});

// 404
app.use((req, res) => {
  res.status(404).render("notFound.ejs", { errorMessages: ["Page Not Found"] });
});

app.listen(3000, () => {
  console.log("🚀 Server running on port 3000");
});
