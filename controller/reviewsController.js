const listings = require("../models/listing");
const reviews = require("../models/reviews");
const ExpressError = require("../utils/ExpressError");


module.exports.createReview = async (req, res) => {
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
}


module.exports.destroyReview = async (req, res) => {
  let { id, reviewId } = req.params;

  await listings.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
  await reviews.findByIdAndDelete(reviewId);

  req.flash("success", "Review Deleted")

  res.redirect(`/listings/${id}`);
}

