const mongoose = require('mongoose');

const CATEGORIES = [
  'Electronics', 'Documents & IDs', 'Bags & Wallets', 'Keys',
  'Clothing', 'Accessories', 'Books & Stationery', 'Other',
];
const REPORT_TYPES = ['Lost', 'Found'];
const STATUSES = ['Open', 'Recovered'];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const isHttpUrl = (value) => {
  if (!value) return true; // imageUrl is optional
  try {
    const { protocol } = new URL(value);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
};

const itemSchema = new mongoose.Schema(
  {
    itemName: {
      type: String, required: [true, 'Item name is required'], trim: true,
      minlength: [2, 'Item name must be at least 2 characters'],
      maxlength: [100, 'Item name cannot exceed 100 characters'],
    },
    description: {
      type: String, required: [true, 'Description is required'], trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    category: {
      type: String, required: [true, 'Category is required'],
      enum: { values: CATEGORIES, message: '{VALUE} is not a valid category' },
    },
    reportType: {
      type: String, required: [true, 'Report type is required'],
      enum: { values: REPORT_TYPES, message: 'Report type must be Lost or Found' },
    },
    location: {
      type: String, required: [true, 'Location is required'], trim: true,
      maxlength: [150, 'Location cannot exceed 150 characters'],
    },
    date: {
      type: Date, required: [true, 'Date is required'],
      validate: {
        // Allow up to 24h ahead so time zone differences never reject "today".
        validator: (value) => value.getTime() <= Date.now() + 24 * 60 * 60 * 1000,
        message: 'Date cannot be in the future',
      },
    },
    contactName: {
      type: String, required: [true, 'Contact name is required'], trim: true,
      minlength: [2, 'Contact name must be at least 2 characters'],
      maxlength: [80, 'Contact name cannot exceed 80 characters'],
    },
    contactEmail: {
      type: String, required: [true, 'Contact email is required'], trim: true, lowercase: true,
      match: [EMAIL_REGEX, 'Please provide a valid email address'],
    },
    imageUrl: {
      type: String, trim: true, default: '',
      validate: { validator: isHttpUrl, message: 'Image URL must start with http:// or https://' },
    },
    status: {
      type: String, default: 'Open',
      enum: { values: STATUSES, message: 'Status must be Open or Recovered' },
    },
  },
  { timestamps: true } // adds createdAt and updatedAt
);

// Speeds up the default listing and filters.
itemSchema.index({ createdAt: -1 });
itemSchema.index({ reportType: 1, status: 1, category: 1 });
// Blocks accidental double submissions of the same report (surfaces as HTTP 409).
itemSchema.index(
  { itemName: 1, contactEmail: 1, reportType: 1, location: 1, date: 1 },
  { unique: true }
);

const Item = mongoose.model('Item', itemSchema);

module.exports = Item;
module.exports.CATEGORIES = CATEGORIES;
module.exports.REPORT_TYPES = REPORT_TYPES;
module.exports.STATUSES = STATUSES;
