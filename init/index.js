const mongoose = require("mongoose");
require("dotenv").config({ path: "../.env" });

const data = require("./data.js");
const Listing = require("../models/listing.js");

const DBURL = process.env.ATLASDB_URL;

async function main() {
    await mongoose.connect(DBURL);
}

main()
.then(async () => {
    await Listing.deleteMany({});
    await Listing.insertMany(data.data);

    console.log("Data added successfully");
    mongoose.connection.close();
})
.catch((err) => console.log(err));