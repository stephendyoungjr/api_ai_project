const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const methodOverride = require('method-override');

// Sequelize instance created by the Sequelize CLI in models/index.js
const { sequelize } = require('./models');

const indexRouter = require('./routes/index');
const booksRouter = require('./routes/books');
const patronsRouter = require('./routes/patrons');
const loansRouter = require('./routes/loans');

const app = express();

// Sync the models and verify the database connection on startup
(async () => {
  try {
    await sequelize.sync();
    await sequelize.authenticate();
    console.log('Connection to the database has been established successfully.');
  } catch (error) {
    console.error('Unable to connect to the database:', error);
  }
})();

// View engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
// Lets HTML forms send PUT requests via ?_method=PUT
app.use(methodOverride('_method', { methods: ['POST'] }));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/books', booksRouter);
app.use('/patrons', patronsRouter);
app.use('/loans', loansRouter);

// 404 handler: create a friendly error and pass it to the global handler
app.use((req, res, next) => {
  const err = new Error("Sorry! We couldn't find the page you were looking for.");
  err.status = 404;
  next(err);
});

// Global error handler
app.use((err, req, res, next) => {
  // Fall back to defaults when the error has no status or message
  if (!err.status) err.status = 500;
  if (!err.message) err.message = 'Sorry! There was an unexpected error on the server.';
  // Don't leak internals of server errors to the user
  if (err.status >= 500) err.message = 'Sorry! There was an unexpected error on the server.';

  console.error(`Error ${err.status}: ${err.message}`);
  res.status(err.status);
  res.render('error', { err });
});

module.exports = app;
