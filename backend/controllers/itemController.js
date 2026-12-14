const Item = require('../models/Item');

const EDITABLE_FIELDS = [
  'itemName', 'description', 'category', 'reportType', 'location',
  'date', 'contactName', 'contactEmail', 'imageUrl', 'status',
];

/** Whitelists body fields so clients cannot overwrite _id, createdAt, etc. */
const pickEditable = (body = {}) =>
  EDITABLE_FIELDS.reduce((acc, key) => {
    if (body[key] !== undefined) acc[key] = body[key];
    return acc;
  }, {});

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const notFound = (res) =>
  res.status(404).json({ success: false, message: 'Item not found' });

// GET /api/items?search=&category=&reportType=&status=&limit=
exports.getItems = async (req, res, next) => {
  try {
    const { search, category, reportType, status, limit } = req.query;
    const filter = {};

    if (search && String(search).trim()) {
      const pattern = new RegExp(escapeRegex(String(search).trim()), 'i');
      filter.$or = [{ itemName: pattern }, { description: pattern }];
    }
    if (category) filter.category = String(category);
    if (reportType) filter.reportType = String(reportType);
    if (status) filter.status = String(status);

    let query = Item.find(filter).sort({ createdAt: -1 });
    const max = parseInt(limit, 10);
    if (max > 0) query = query.limit(Math.min(max, 100));

    const items = await query;
    res.json({ success: true, count: items.length, data: items });
  } catch (err) {
    next(err);
  }
};

// GET /api/items/stats
exports.getStats = async (req, res, next) => {
  try {
    const [totals, byCategory, recent] = await Promise.all([
      Item.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            lost: { $sum: { $cond: [{ $eq: ['$reportType', 'Lost'] }, 1, 0] } },
            found: { $sum: { $cond: [{ $eq: ['$reportType', 'Found'] }, 1, 0] } },
            recovered: { $sum: { $cond: [{ $eq: ['$status', 'Recovered'] }, 1, 0] } },
          },
        },
      ]),
      Item.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Item.find().sort({ createdAt: -1 }).limit(5),
    ]);

    const { total = 0, lost = 0, found = 0, recovered = 0 } = totals[0] || {};
    res.json({
      success: true,
      data: {
        total, lost, found, recovered,
        open: total - recovered,
        byCategory: byCategory.map(({ _id, count }) => ({ category: _id, count })),
        recent,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/items/:id
exports.getItemById = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return notFound(res);
    res.json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
};

// POST /api/items
exports.createItem = async (req, res, next) => {
  try {
    const item = await Item.create(pickEditable(req.body));
    res.status(201).json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
};

// PUT /api/items/:id
exports.updateItem = async (req, res, next) => {
  try {
    const item = await Item.findByIdAndUpdate(req.params.id, pickEditable(req.body), {
      new: true,
      runValidators: true,
    });
    if (!item) return notFound(res);
    res.json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/items/:id
exports.deleteItem = async (req, res, next) => {
  try {
    const item = await Item.findByIdAndDelete(req.params.id);
    if (!item) return notFound(res);
    res.json({ success: true, message: 'Item deleted successfully', data: { _id: item._id } });
  } catch (err) {
    next(err);
  }
};
