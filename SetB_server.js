const express = require("express");
const mongoose = require("mongoose");

const app = express();
const PORT = 3000;
const MONGO_URL = "mongodb://127.0.0.1:27017/libraryDB";

app.use(express.json());

// Schema and model (stored in the "books" collection)
const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    genre: { type: String, required: true, trim: true },
    publishedYear: { type: Number, required: true }
  },
  { versionKey: false }
);

const Book = mongoose.model("Book", bookSchema, "books");

// CREATE
app.post("/books", async (req, res) => {
  try {
    const book = new Book(req.body);
    await book.save();
    res.status(201).json(book);
  } catch (error) {
    const status = error.name === "ValidationError" ? 400 : 500;
    res.status(status).json({ message: error.message });
  }
});

// READ
app.get("/books", async (req, res) => {
  try {
    const books = await Book.find();
    res.status(200).json(books);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// UPDATE
app.put("/books/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Book not found" });
    }

    const book = await Book.findByIdAndUpdate(
      id,
      { $set: req.body || {} },
      { new: true, runValidators: true }
    );

    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    res.status(200).json(book);
  } catch (error) {
    const bad = error.name === "ValidationError" || error.name === "CastError";
    res.status(bad ? 400 : 500).json({ message: error.message });
  }
});

// DELETE
app.delete("/books/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Book not found" });
    }

    const book = await Book.findByIdAndDelete(id);

    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    res.status(200).json({ message: "Book deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Badly formed JSON in the request body
app.use((error, req, res, next) => {
  res.status(error.status || 500).json({ message: error.message });
});

// Connect first, then start the server
mongoose
  .connect(MONGO_URL)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
