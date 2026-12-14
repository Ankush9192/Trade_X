import mongoose from 'mongoose';

// Sub-schema for individual stock holdings
const holdingSchema = new mongoose.Schema(
  {
    stockSymbol: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    stockName: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [0, 'Quantity cannot be negative'],
    },
    averageBuyPrice: {
      type: Number,
      required: true,
      min: [0, 'Average buy price cannot be negative'],
    },
  },
  { _id: false }
);

// User Schema
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide your name'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters long'],
    },
    email: {
      type: String,
      required: [true, 'Please provide an email address'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email address',
      ],
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [6, 'Password must be at least 6 characters long'],
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    virtualCash: {
      type: Number,
      default: 100000, // ₹1,00,000 starting practice cash
      min: [0, 'Virtual cash cannot be negative'],
    },
    holdings: [holdingSchema],
  },
  {
    timestamps: true, // creates createdAt and updatedAt
  }
);

export const User = mongoose.model('User', userSchema);
