const express = require('express');
const mongoose = require('mongoose');
const controller = require('../controllers/itemController');

const router = express.Router();

/** Rejects malformed MongoDB ids with 400 before touching the database. */
const validateObjectId = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: `Invalid item id: ${req.params.id}` });
  }
  next();
};

router.route('/').get(controller.getItems).post(controller.createItem);
// NOTE: /stats must be declared before /:id or "stats" would be treated as an id.
router.get('/stats', controller.getStats);
router
  .route('/:id')
  .all(validateObjectId)
  .get(controller.getItemById)
  .put(controller.updateItem)
  .delete(controller.deleteItem);

module.exports = router;
