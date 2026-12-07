import Book from "../models/book.model.js";

const getBooks = async (req, res) => {
  try {
    const books = await Book.find();
    if (books?.length > 0) {
      res.status(200).json({
        data: books,
        success: true,
        message: "Books fetched successfully",
      })
    } else {
      res.status(404).json({
        success: false,
        message: "No books found",
      })
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching books, please try again",
      error: error.message
    })
  }
};

const getBookByID = async (req, res) => {
   try {
    const bookID = req.params.id;
    const book = await Book.findById(bookID);
    if (!book) {
      res.status(404).json({
        success: false,
        message: "Book with ID " + bookID + " not found"
      })
    } else {
      res.status(200).json({
        success: true,
        data: book,
        message: "Book fetched successfully"
      })
    }
   } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching book, please try again"
    })
   }
  };

  const createBook = async (req, res) => {
    try {
      const title = req.body.title;
      const author = req.body.author;
      const year = req.body.year;

      const book = await Book.create({
        title: title,
        author: author,
        year: year
      });

      res.status(201).json({
        success: true,
        data: book,
        message: "New book created successfully"
      });
    } catch (error) {
      res.status(500).json({
        message: "Error creating book, please try again"
      });
    }
  };

const updateBook = async (req, res) => {
  try {
    const bookID = req.params.id;
    const title = req.body.title;
    const year = req.body.year;

    const book = await Book.findByIdAndUpdate(
      bookID,
      {
        title: title,
        year: year
      },
      { new: true }
    );

    res.status(200).json({
      success: true,
      data: book,
      message: "Book updated successfully"
    });
      
  } catch (error) {
        res.status(500).json({
          success: false,
          message: "Error updating book, please try again"
        });
      }
    };

const deleteBook = async (req, res) => {
  try {
    const bookID = req.params.id;
    const book = await Book.findByIdAndDelete(bookID);
    if (!book) {
      res.status(404).json({
        success: false,
        message: "Book with not found"
      });
    } else {
      res.status(204);
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting book, please try again"
    });
  }
};

export {
    getBooks,
    getBookByID,
    createBook,
    updateBook,
    deleteBook,
}