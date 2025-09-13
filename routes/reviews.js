const express = require("express");
const router = express.Router({ mergeParams: true }); // mergeParams needed for :id from parent route
const listings = require("../models/listing");
const reviews = require("../models/reviews");
const asyncWrap = require("../utils/WrapAsync");
const ExpressError = require("../utils/ExpressError");
const {validateReview, isLoggedIn, isReviewAuthor} = require("../middleware");

// Create review
router.post("/", isLoggedIn, validateReview, asyncWrap(async (req, res) => {
  let listing = await listings.findById(req.params.id);
  if (!listing) throw new ExpressError(404, "Listing not found");

  let newReview = new reviews(req.body.review);
  newReview.author = req.user._id;
  console.log(newReview)  // and we can print out review
  listing.reviews.push(newReview);

  await listing.save();
  await newReview.save();
  req.flash("success", "New Review Created")
  res.redirect(`/listings/${listing._id}`);
}));

// Delete review
router.delete("/:reviewId", isLoggedIn, isReviewAuthor,asyncWrap(async (req, res) => {
  let { id, reviewId } = req.params;

  await listings.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
  await reviews.findByIdAndDelete(reviewId);

  req.flash("success", "Review Deleted")

  res.redirect(`/listings/${id}`);
}));

module.exports = router;
