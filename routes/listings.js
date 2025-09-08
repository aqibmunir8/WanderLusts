const express = require("express");
const router = express.Router();
const listings = require("../models/listing");
const { listingSchemaJoi } = require("../validationSchemas");
const asyncWrap = require("../utils/WrapAsync");
const ExpressError = require("../utils/ExpressError");


// Middleware for validation
const validateListing = (req, res, next) => {
  const { error } = listingSchemaJoi.validate(req.body);
  if (error) throw new ExpressError(400, error);
  next();
};

// Home (all listings)
router.get("/", asyncWrap(async (req, res) => {
  let allListings = await listings.find({});
  res.render("home.ejs", { allListings });
}));

// New form
router.get("/new", (req, res) => {
  res.render("new.ejs");
});

// Create
router.post("/", validateListing, asyncWrap(async (req, res) => {
  const data = req.body.listing;
  const newListing = new listings(data);
  await newListing.save();
  req.flash("success", "New Listing Created")
  res.redirect("/listings");
}));

// Show single
router.get("/:id", asyncWrap(async (req, res) => {
  let { id } = req.params;
  let Listings = await listings.findById(id).populate("reviews");
  if (!Listings) throw new ExpressError(404, "Listing not found");
  res.render("show.ejs", { Listings });
}));

// Edit form
router.get("/:id/edit", asyncWrap(async (req, res) => {
  let { id } = req.params;
  let listing = await listings.findById(id);
  if (!listing) throw new ExpressError(404, "Listing not found");
  res.render("edit.ejs", { listing });
}));

// Update
router.put("/:id", validateListing, asyncWrap(async (req, res) => {
  let { id } = req.params;
  await listings.findByIdAndUpdate(id, { ...req.body.listing });
  req.flash("success", "Listing Updated!")
  res.redirect(`/listings/${id}`);
}));

// Delete
router.delete("/:id", asyncWrap(async (req, res) => {
  let { id } = req.params;
  await listings.findByIdAndDelete(id);
  req.flash("success", "Listing Deleted")
  res.redirect("/listings");
}));

module.exports = router;
