require("dotenv").config();


const express = require("express");
const app = express();
const mongoose = require("mongoose");
const ejs = require("ejs");
const Listing = require("./models/listing");
const path = require("path");
const methodOverride = require("method-override");
const engine = require("ejs-mate");
const review = require("./models/reviews");
const DBURL = process.env.ATLASDB_URL;

async function main() {
    mongoose.connect(DBURL);
}

app.set("view engine","ejs");
app.set("views", path.join(__dirname,"views"));
app.use(express.urlencoded({extended: true}));
app.use(methodOverride("_method"));
app.engine("ejs", engine);
app.use(express.static(path.join(__dirname,"/public")));

main()
.then(()=>{
    console.log("mongodb is connected");
})
.catch((err)=> console.log(err));

app.listen(8080,()=>{
    console.log("server is listing on port 200");
});

app.get("/",(req,res)=>{
    res.send(`<a href="/listings">go to listings</a>`);
});

app.get("/listings",async(req,res)=>{
    const allListing = await Listing.find({});
    res.render("listing/index.ejs",{allListing});
});

app.get("/listings/new",(req,res)=>{
    res.render("listing/new.ejs");
})

app.get("/listings/:id",async(req,res)=>{
    let {id} =  req.params;
    let listingData = await Listing.findById(id).populate("reviews");
    res.render("listing/show.ejs",{listingData});
});

app.get("/listings/:id/edit",async(req,res)=>{
    let {id} = req.params;
    let data = await Listing.findById(id);
    res.render("listing/edit.ejs",{ data });
});

app.post("/listings",async(req,res)=>{
    const newListing = new Listing(req.body.listing);
    await newListing.save();
    res.redirect("/listings");
});

app.put("/listings/:id",async(req,res)=>{
    let {id} = req.params;
    await Listing.findByIdAndUpdate(id,{...req.body.listing});
    res.redirect(`/listings/${id}`);
});

app.delete("/listings/:id",async(req,res)=>{
    let {id} = req.params;
    await Listing.findByIdAndDelete(id);
    res.redirect(`/listings`);
});

app.post("/listings/:id/reviews",async(req,res)=>{
    let listing = await Listing.findById(req.params.id);
    let newReview = new review(req.body.review);

    listing.reviews.push(newReview);

    await newReview.save();
    await listing.save();

    res.redirect(`/listings/${listing._id}`);
});

app.delete("/listings/:id/reviews/:reviewId", async (req, res) => {
    let { id, reviewId } = req.params;

    await Listing.findByIdAndUpdate(id, {
        $pull: { reviews: reviewId }
    });

    await review.findByIdAndDelete(reviewId);

    res.redirect(`/listings/${id}`);
});