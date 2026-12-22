'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Book extends Model {
    static associate(models) {
      // A book can appear on many loans
      Book.hasMany(models.Loan, { foreignKey: 'book_id' });
    }
  }

  Book.init({
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: { msg: 'A book with this title already exists' },
      validate: {
        notNull: { msg: 'Title is required' },
        notEmpty: { msg: 'Title is required' }
      }
    },
    author: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'Author is required' },
        notEmpty: { msg: 'Author is required' }
      }
    },
    genre: DataTypes.STRING,
    first_published: {
      type: DataTypes.INTEGER,
      validate: { isInt: { msg: 'First Published must be a whole number' } }
    }
  }, {
    sequelize,
    modelName: 'Book',
    tableName: 'books',
    timestamps: false
  });

  return Book;
};
