'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Patron extends Model {
    static associate(models) {
      // A patron can have many loans
      Patron.hasMany(models.Loan, { foreignKey: 'patron_id' });
    }

    // Convenience getter for display, e.g. "Mike The Frog"
    get fullName() {
      return `${this.first_name} ${this.last_name}`;
    }
  }

  Patron.init({
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    first_name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'First Name is required' },
        notEmpty: { msg: 'First Name is required' }
      }
    },
    last_name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'Last Name is required' },
        notEmpty: { msg: 'Last Name is required' }
      }
    },
    address: DataTypes.STRING,
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'Email is required' },
        notEmpty: { msg: 'Email is required' },
        isEmail: { msg: 'Email must be a valid email address' }
      }
    },
    library_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: { name: 'library_id', msg: 'Library ID must be unique' },
      validate: {
        notNull: { msg: 'Library ID is required' },
        isInt: { msg: 'Library ID must be a whole number' }
      }
    },
    zip_code: {
      type: DataTypes.INTEGER,
      validate: { isInt: { msg: 'Zip Code must be a whole number' } }
    }
  }, {
    sequelize,
    modelName: 'Patron',
    tableName: 'patrons',
    timestamps: false
  });

  return Patron;
};
