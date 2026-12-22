const express = require('express');
const createError = require('http-errors');
const { Op } = require('sequelize');
const { Book } = require('../models');
const h = require('../lib/helpers');

const router = express.Router();
const FIELDS = ['title', 'author', 'genre', 'first_published'];

// Finds a book or forwards a 404 to the global error handler
async function findBook(id, next) {
  const book = await Book.findByPk(id);
  if (!book) next(createError(404, "Sorry! We couldn't find that book."));
  return book;
}

// GET /books - list with search and pagination
router.get('/', h.asyncHandler(async (req, res) => {
  const { page, search } = h.readListQuery(req);
  const where = search
    ? { [Op.or]: h.searchConditions(['title', 'author', 'genre', 'first_published'], search) }
    : {};

  const count = await Book.count({ where });
  const pager = h.paginate(count, page);
  const books = await Book.findAll({
    where,
    order: [['title', 'ASC']],
    limit: h.PAGE_SIZE,
    offset: pager.offset
  });

  res.render('books/all_books', { title: 'Books', books, search, pager });
}));

// GET /books/new - empty form
router.get('/new', (req, res) => {
  res.render('books/new_book', { title: 'New Book', book: {}, errors: [] });
});

// POST /books/new - create a book
router.post('/new', h.asyncHandler(async (req, res) => {
  const data = h.pick(req.body, FIELDS);
  try {
    await Book.create(data);
    res.redirect('/books');
  } catch (err) {
    if (!h.isFormError(err)) throw err;
    // Re-render with the submitted values so nothing is lost
    res.render('books/new_book', {
      title: 'New Book', book: req.body, errors: h.errorMessages(err)
    });
  }
}));

// GET /books/:id - detail/edit form
router.get('/:id', h.asyncHandler(async (req, res, next) => {
  const book = await findBook(req.params.id, next);
  if (book) res.render('books/update_book', { title: book.title, book, errors: [] });
}));

// PUT /books/:id - update a book
router.put('/:id', h.asyncHandler(async (req, res, next) => {
  const book = await findBook(req.params.id, next);
  if (!book) return;
  const heading = book.title; // capture before a failed update changes the instance
  try {
    await book.update(h.pick(req.body, FIELDS));
    res.redirect('/books');
  } catch (err) {
    if (!h.isFormError(err)) throw err;
    res.render('books/update_book', {
      title: heading,
      book: { id: book.id, ...req.body },
      heading,
      errors: h.errorMessages(err)
    });
  }
}));

module.exports = router;
