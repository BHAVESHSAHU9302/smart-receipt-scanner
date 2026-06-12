const mongoose = require("mongoose");

const receiptSchema = new mongoose.Schema({
  storeName: String,
  amount: String,
  rawText: String,
  imagePath: String
}, { timestamps: true });

module.exports = mongoose.model("Receipt", receiptSchema);