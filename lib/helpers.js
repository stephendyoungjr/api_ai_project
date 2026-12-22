'use strict';
const { Op } = require('sequelize');

const PAGE_SIZE = 10;

// Wraps an async route handler so rejected promises reach the error handler
const asyncHandler = (cb) => async (req, res, next) => {
  try {
    await cb(req, res, next);
  } catch (err) {
    next(err);
  }
};

// Returns true when the error is something a form user can fix
const isFormError = (err) =>
  err.name === 'SequelizeValidationError' ||
  err.name === 'SequelizeUniqueConstraintError';

// Turns a Sequelize error into a list of friendly messages
const errorMessages = (err) => err.errors.map((e) => e.message);

// Copies only the whitelisted fields from a request body.
// Empty strings become null so optional integer fields store NULL.
const pick = (body, fields) => {
  const out = {};
  fields.forEach((field) => {
    let value = body[field];
    if (typeof value === 'string') value = value.trim();
    out[field] = value === '' || value === undefined ? null : value;
  });
  return out;
};

// Builds a case-insensitive, partial-match LIKE condition for each field.
// (SQLite's LIKE is case-insensitive for text.)
const searchConditions = (fields, term) =>
  fields.map((field) => ({ [field]: { [Op.like]: `%${term}%` } }));

// Reads ?page= and ?search= from the query string
const readListQuery = (req) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const search = (req.query.search || '').trim();
  return { page, search };
};

// Builds the pagination info the views need
const paginate = (count, page) => {
  const totalPages = Math.max(Math.ceil(count / PAGE_SIZE), 1);
  const current = Math.min(page, totalPages);
  return { current, totalPages, offset: (current - 1) * PAGE_SIZE };
};

// Formats a Date as YYYY-MM-DD in local time
const formatDate = (date) => date.toLocaleDateString('en-CA');
const today = () => formatDate(new Date());
const daysFromToday = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return formatDate(d);
};

module.exports = {
  PAGE_SIZE, asyncHandler, isFormError, errorMessages, pick,
  searchConditions, readListQuery, paginate, today, daysFromToday
};
