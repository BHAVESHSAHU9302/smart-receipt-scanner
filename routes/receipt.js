const express = require("express");
const router = express.Router();
const multer = require("multer");
const Tesseract = require("tesseract.js");
const Receipt = require("../models/Receipt");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },

  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });

router.post("/upload", upload.single("image"), async (req, res) => {
  try {
    const imagePath = req.file.path;

    const result = await Tesseract.recognize(imagePath, "eng");

    const text = result.data.text;

    // Basic extraction
    const lines = text.split("\n").filter(line => line.trim() !== "");

    const storeName = lines[0] || "Unknown Store";

    const amountMatch = text.match(/\d+\.\d{2}/g);
    const amount = amountMatch
      ? amountMatch[amountMatch.length - 1]
      : "0";

    const receipt = new Receipt({
      storeName,
      amount,
      rawText: text,
      imagePath
    });

    await receipt.save();

    res.json({
      message: "Receipt scanned successfully",
      data: receipt
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Scan failed" });
  }
});
router.get("/all", async (req, res) => {
  try {
    const receipts = await Receipt.find().sort({ createdAt: -1 });

    res.json(receipts);

  } catch (error) {
    res.status(500).json({ message: "Failed to fetch receipts" });
  }
});


router.delete("/delete/:id", async (req, res) => {
  try {
    await Receipt.findByIdAndDelete(req.params.id);

    res.json({ message: "Receipt deleted" });

  } catch (error) {
    res.status(500).json({ message: "Delete failed" });
  }
});
module.exports = router;