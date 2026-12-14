import mongoose from 'mongoose';

const watchlistSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    stockSymbols: [
      {
        type: String,
        trim: true,
        uppercase: true,
      },
    ],
  },
  {
    timestamps: true,
  }
);

export const Watchlist = mongoose.model('Watchlist', watchlistSchema);
