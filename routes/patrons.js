const express = require('express');
const createError = require('http-errors');
const { Op } = require('sequelize');
const { Patron, Loan, Book } = require('../models');
const h = require('../lib/helpers');

const router = express.Router();
const FIELDS = ['first_name', 'last_name', 'address', 'email', 'zip_code'];
const FIRST_LIBRARY_ID = 1001;

// Finds a patron or forwards a 404 to the global error handler
async function findPatron(id, next) {
  const patron = await Patron.findByPk(id);
  if (!patron) next(createError(404, "Sorry! We couldn't find that patron."));
  return patron;
}

// Loads a patron's loans (newest first) with their books for the history table
const loanHistory = (patronId) => Loan.findAll({
  where: { patron_id: patronId },
  include: [Book, Patron],
  order: [['loaned_on', 'DESC'], ['id', 'DESC']]
});

// GET /patrons - list with search and pagination
router.get('/', h.asyncHandler(async (req, res) => {
  const { page, search } = h.readListQuery(req);
  let where = {};

  if (search) {
    const fields = ['first_name', 'last_name', 'address', 'email', 'library_id', 'zip_code'];
    const conditions = h.searchConditions(fields, search);
    // Library IDs display as "MCL1001", so also match without the prefix
    const stripped = search.replace(/^mcl/i, '');
    if (stripped !== search && stripped) {
      conditions.push({ library_id: { [Op.like]: `%${stripped}%` } });
    }
    where = { [Op.or]: conditions };
  }

  const count = await Patron.count({ where });
  const pager = h.paginate(count, page);
  const patrons = await Patron.findAll({
    where,
    order: [['last_name', 'ASC'], ['first_name', 'ASC']],
    limit: h.PAGE_SIZE,
    offset: pager.offset
  });

  res.render('patrons/all_patrons', { title: 'Patrons', patrons, search, pager });
}));

// GET /patrons/new - empty form
router.get('/new', (req, res) => {
  res.render('patrons/new_patron', { title: 'New Patron', patron: {}, errors: [] });
});

// POST /patrons/new - create a patron with an auto-assigned library_id
router.post('/new', h.asyncHandler(async (req, res) => {
  const data = h.pick(req.body, FIELDS);
  try {
    // Next library_id is one more than the current highest
    const lastId = await Patron.max('library_id');
    data.library_id = lastId ? lastId + 1 : FIRST_LIBRARY_ID;
    await Patron.create(data);
    res.redirect('/patrons');
  } catch (err) {
    if (!h.isFormError(err)) throw err;
    res.render('patrons/new_patron', {
      title: 'New Patron', patron: req.body, errors: h.errorMessages(err)
    });
  }
}));

// GET /patrons/:id - detail/edit form with loan history
router.get('/:id', h.asyncHandler(async (req, res, next) => {
  const patron = await findPatron(req.params.id, next);
  if (!patron) return;
  const loans = await loanHistory(patron.id);
  res.render('patrons/update_patron', {
    title: patron.fullName, patron, heading: patron.fullName, loans, errors: []
  });
}));

// PUT /patrons/:id - update a patron
router.put('/:id', h.asyncHandler(async (req, res, next) => {
  const patron = await findPatron(req.params.id, next);
  if (!patron) return;
  const heading = patron.fullName; // capture before a failed update changes the instance
  try {
    await patron.update(h.pick(req.body, FIELDS));
    res.redirect('/patrons');
  } catch (err) {
    if (!h.isFormError(err)) throw err;
    const loans = await loanHistory(patron.id);
    res.render('patrons/update_patron', {
      title: heading,
      patron: { id: patron.id, ...req.body },
      heading,
      loans,
      errors: h.errorMessages(err)
    });
  }
}));

module.exports = router;
