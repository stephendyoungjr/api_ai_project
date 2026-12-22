const express = require('express');
const createError = require('http-errors');
const { Op } = require('sequelize');
const { Loan, Book, Patron } = require('../models');
const h = require('../lib/helpers');

const router = express.Router();
const WITH_DETAILS = [Book, Patron];
const NEWEST_FIRST = [['loaned_on', 'DESC'], ['id', 'DESC']];

// Books that are not currently checked out, alphabetical
async function availableBooks() {
  const out = await Loan.findAll({ where: { returned_on: null }, attributes: ['book_id'] });
  return Book.findAll({
    where: { id: { [Op.notIn]: out.map((l) => l.book_id) } },
    order: [['title', 'ASC']]
  });
}

// Data for the new loan form's select menus
async function loanFormData() {
  return {
    books: await availableBooks(),
    patrons: await Patron.findAll({ order: [['library_id', 'ASC']] })
  };
}

// GET /loans - list with search (book title, patron names) and pagination
router.get('/', h.asyncHandler(async (req, res) => {
  const { page, search } = h.readListQuery(req);
  const like = { [Op.like]: `%${search}%` };
  const where = search
    ? { [Op.or]: [
        { '$Book.title$': like },
        { '$Patron.first_name$': like },
        { '$Patron.last_name$': like }
      ] }
    : {};

  const count = await Loan.count({ where, include: WITH_DETAILS });
  const pager = h.paginate(count, page);
  const loans = await Loan.findAll({
    where,
    include: WITH_DETAILS,
    order: NEWEST_FIRST,
    limit: h.PAGE_SIZE,
    offset: pager.offset
  });

  res.render('loans/all_loans', { title: 'Loans', loans, search, pager });
}));

// GET /loans/active - loans not yet returned
router.get('/active', h.asyncHandler(async (req, res) => {
  const loans = await Loan.findAll({
    where: { returned_on: null }, include: WITH_DETAILS, order: NEWEST_FIRST
  });
  res.render('loans/active_loans', { title: 'Active Loans', loans });
}));

// GET /loans/overdue - not returned and past the return_by date
router.get('/overdue', h.asyncHandler(async (req, res) => {
  const loans = await Loan.findAll({
    where: { returned_on: null, return_by: { [Op.lt]: h.today() } },
    include: WITH_DETAILS,
    order: [['return_by', 'ASC']]
  });
  res.render('loans/overdue_loans', { title: 'Overdue Loans', loans });
}));

// GET /loans/new - new loan form
router.get('/new', h.asyncHandler(async (req, res) => {
  res.render('loans/new_loan', {
    title: 'New Loan', loan: {}, errors: [], ...(await loanFormData())
  });
}));

// POST /loans/new - create a loan; dates are set automatically
router.post('/new', h.asyncHandler(async (req, res) => {
  const book_id = req.body.book_id || null;
  const patron_id = req.body.patron_id || null;
  const errors = [];

  // Manual checks: select menus have defaults, so model validation can miss these
  const book = book_id && (await Book.findByPk(book_id));
  const patron = patron_id && (await Patron.findByPk(patron_id));
  if (!book) {
    errors.push('Please select a valid book');
  } else if ((await availableBooks()).every((b) => b.id !== book.id)) {
    errors.push('That book is already checked out');
  }
  if (!patron) errors.push('Please select a valid patron');

  if (!errors.length) {
    try {
      await Loan.create({
        book_id: book.id,
        patron_id: patron.id,
        loaned_on: h.today(),
        return_by: h.daysFromToday(7)
      });
      return res.redirect('/loans');
    } catch (err) {
      if (!h.isFormError(err)) throw err;
      errors.push(...h.errorMessages(err));
    }
  }

  res.render('loans/new_loan', {
    title: 'New Loan', loan: { book_id, patron_id }, errors, ...(await loanFormData())
  });
}));

// Finds a loan (with book and patron) or forwards a 404
async function findLoan(id, next) {
  const loan = await Loan.findByPk(id, { include: WITH_DETAILS });
  if (!loan) next(createError(404, "Sorry! We couldn't find that loan."));
  return loan;
}

// GET /loans/:id/return - return book form
router.get('/:id/return', h.asyncHandler(async (req, res, next) => {
  const loan = await findLoan(req.params.id, next);
  if (!loan) return;
  if (loan.returned_on) return res.redirect('/loans'); // already returned
  res.render('loans/return_book', { title: 'Return Book', loan, today: h.today() });
}));

// POST /loans/:id/return - mark the loan as returned today
router.post('/:id/return', h.asyncHandler(async (req, res, next) => {
  const loan = await findLoan(req.params.id, next);
  if (!loan) return;
  if (!loan.returned_on) await loan.update({ returned_on: h.today() });
  res.redirect('/loans');
}));

module.exports = router;
