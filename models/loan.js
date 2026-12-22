'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Loan extends Model {
    static associate(models) {
      // Each loan references one book and one patron
      Loan.belongsTo(models.Book, { foreignKey: 'book_id' });
      Loan.belongsTo(models.Patron, { foreignKey: 'patron_id' });
    }
  }

  Loan.init({
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    book_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        notNull: { msg: 'Book is required' },
        notEmpty: { msg: 'Book is required' }
      }
    },
    patron_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        notNull: { msg: 'Patron is required' },
        notEmpty: { msg: 'Patron is required' }
      }
    },
    loaned_on: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      validate: {
        notNull: { msg: 'Loaned On date is required' },
        notEmpty: { msg: 'Loaned On date is required' }
      }
    },
    return_by: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      validate: {
        notNull: { msg: 'Return By date is required' },
        notEmpty: { msg: 'Return By date is required' }
      }
    },
    returned_on: DataTypes.DATEONLY
  }, {
    sequelize,
    modelName: 'Loan',
    tableName: 'loans',
    timestamps: false
  });

  return Loan;
};
