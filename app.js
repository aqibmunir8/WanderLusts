const express = require("express");
const app = express();

const port = 3000;

const mongoose = require("mongoose");
const path = require("path");
const listings = require("./models/listing.js");

const methodOverride = require("method-override");
app.use(methodOverride("_method"));

const { listingSchemaJoi } = require("./validationSchemas");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "/views"));

const asyncWrap = require("./utils/WrapAsync.js")
const ExpressError = require("./utils/ExpressError.js")


app.use(express.static(path.join(__dirname, "public")))



app.use(express.urlencoded({ extended: true}));
app.use(express.json());



main()
.then( () => {
    console.log("Connect Succesfully! :)");
    app.listen(port, () => {
            console.log(`App is listening on Port ${port}`);
        })
})
.catch(err => console.log(err));


async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/wanderlust');
}



// -------- REST ------------------------------------------------------------------

app.get("/", (req, res) => {
    res.redirect("/listings");
 })

// c R ud  -> Read
 app.get("/listings", asyncWrap( async (req, res) => {
    let allListings = await listings.find({});
    res.render("home.ejs", {allListings})
    // res.send(allListings);
 }));

 // Create
app.get("/listings/new", (req, res) => {
    // console.log("Hello")
    res.render("new.ejs")
 })

// Create
app.post("/listings", asyncWrap(async (req, res) => {
  // Validate request body
  const { result } = listingSchemaJoi.validate(req.body);
  if (result) {
    throw new ExpressError(400, error.details.map(el => el.message).join(", "));
  }

  const data = req.body.listing; // safe now
  const newListing = new listings(data);

  await newListing.save();
  res.redirect("/listings");
}));

// Show Single
app.get("/listings/:id", asyncWrap(async (req, res) => {
    let {id} = req.params;
    let Listings = await listings.findById(id);
    res.render("show.ejs", {Listings})
 }))

 // Edit Route-----
app.get("/listings/:id/edit", asyncWrap(async (req, res) => {
    let {id} = req.params;
    let listing = await listings.findById(id);
    res.render("edit.ejs", {listing})
 }))

// Update Route

app.put("/listings/:id",  asyncWrap( async (req, res) => {
    const { result } = listingSchemaJoi.validate(req.body);
    if (result) {
      throw new ExpressError(400, error.details.map(el => el.message).join(", "));
    }

    let {id} = req.params;
    await listings.findByIdAndUpdate(id, { ...req.body.listing});
    res.redirect(`/listings/${id}`);
    
 }))

// Delete Route
app.delete("/listings/:id", asyncWrap( async (req, res) => {
    let {id} = req.params;
    let deletedListing = await listings.findByIdAndDelete(id);
    console.log("-----Deleted-----")
    console.log(deletedListing);
    res.redirect("/listings");
 }))




// Error handling middleware (must be after all routes)
app.use((err, req, res, next) => {
  let{ statusCode=500, message="Something Went Wrong!"} = err;
  res.status(statusCode).render("notFound.ejs", { errorMessages: [message] });
});


// 404 fallback 
app.use((req, res) => {
  res.status(404).render("notFound.ejs", { errorMessages: ["Page Not Found"] });
});