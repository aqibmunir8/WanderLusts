const express = require("express");
const router = express.Router();
const passport = require("passport")
const listings = require("../models/listing");
const { listingSchemaJoi } = require("../validationSchemas");
const asyncWrap = require("../utils/WrapAsync");
const ExpressError = require("../utils/ExpressError");
const mongoose = require("mongoose");

const {isLoggedIn} = require("../middleware");

// Middleware for validation
const validateListing = (req, res, next) => {
  const { error } = listingSchemaJoi.validate(req.body);
  if (error) throw new ExpressError(400, error);
  next();
};

// Home (all listings)
router.get("/", asyncWrap(async (req, res) => {
  let allListings = await listings.find({});
  res.render("./listings/home.ejs", { allListings });
}));

// New form
router.get("/new", isLoggedIn ,(req, res) => {
  console.log(req.user);
  res.render("./listings/new.ejs");
});

// Create
router.post("/", validateListing, isLoggedIn , asyncWrap(async (req, res) => {
  const data = req.body.listing;
  const newListing = new listings(data);
  await newListing.save();
  req.flash("success", "New Listing Created")
  res.redirect("/listings");
}));

router.get("/:id", asyncWrap(async (req, res) => {
  let { id } = req.params;

  // ✅ Validate ID first
  if (!mongoose.isValidObjectId(id)) {
    console.log("Hello123");
    req.flash("error", "Invalid Listing ID");
    return res.redirect("/listings");
  }
  let Listings = await listings.findById(id).populate("reviews");
  if (!Listings) {
    console.log("Hello123");
    req.flash("error", "This Listing does not exist");
    return res.redirect("/listings");
  }
  res.render("./listings/show.ejs", { Listings });
}));

// Edit form
router.get("/:id/edit",  isLoggedIn ,asyncWrap(async (req, res) => {
  let { id } = req.params;

  // ✅ Validate ID first
  if (!mongoose.isValidObjectId(id)) {
    console.log("Hello123");
    req.flash("error", "Invalid Listing ID");
    return res.redirect("/listings");
  }

  let listing = await listings.findById(id);
  if (!listing) {
  console.log("Hello123");
  req.flash("error", "This Listing does not exist");
  return res.redirect("/listings");
}
  res.render("./listings/edit.ejs", { listing });
}));

// Update
router.put("/:id",  isLoggedIn , validateListing, asyncWrap(async (req, res) => {
  let { id } = req.params;
  await listings.findByIdAndUpdate(id, { ...req.body.listing });
  req.flash("success", "Listing Updated!")
  res.redirect(`/listings/${id}`);
}));

// Delete
router.delete("/:id", isLoggedIn , asyncWrap(async (req, res) => {
  let { id } = req.params;
  await listings.findByIdAndDelete(id);
  req.flash("success", "Listing Deleted")
  res.redirect("/listings");
}));

module.exports = router;
