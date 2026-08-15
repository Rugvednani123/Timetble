const express = require('express');
const router = express.Router();
const Topic = require('../models/Topic');
const { upload, cloudinary } = require('../middleware/upload');

// POST /api/resources/upload — upload file to Cloudinary, attach to topic
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    const { topicId, resourceType } = req.body; // resourceType: 'photo' or 'pdf'
    if (!topicId) return res.status(400).json({ error: 'topicId is required' });
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const topic = await Topic.findById(topicId);
    if (!topic) return res.status(404).json({ error: 'Topic not found' });

    const isImage = req.file.mimetype.startsWith('image/');
    const type = isImage ? 'photo' : 'pdf';

    const resource = {
      type,
      name: req.file.originalname,
      url: req.file.path,          // Cloudinary secure URL
      publicId: req.file.filename, // Cloudinary public_id
      addedAt: new Date()
    };

    topic.resources.push(resource);
    await topic.save();

    res.json({ resource, topic });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/resources/text — add text resource (note, link, youtube, practice question)
router.post('/text', async (req, res) => {
  try {
    const { topicId, type, name, url, text, difficulty, meta } = req.body;
    if (!topicId || !type) return res.status(400).json({ error: 'topicId and type required' });

    const topic = await Topic.findById(topicId);
    if (!topic) return res.status(404).json({ error: 'Topic not found' });

    const resource = { type, name, url, text, difficulty, meta, addedAt: new Date() };
    topic.resources.push(resource);
    await topic.save();

    res.json({ resource: topic.resources[topic.resources.length - 1], topic });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/resources/:topicId/:resourceId — remove resource + delete from Cloudinary
router.delete('/:topicId/:resourceId', async (req, res) => {
  try {
    const topic = await Topic.findById(req.params.topicId);
    if (!topic) return res.status(404).json({ error: 'Topic not found' });

    const resource = topic.resources.id(req.params.resourceId);
    if (!resource) return res.status(404).json({ error: 'Resource not found' });

    // Delete from Cloudinary if it has a publicId
    if (resource.publicId) {
      const resourceType = resource.type === 'photo' ? 'image' : 'raw';
      try {
        await cloudinary.uploader.destroy(resource.publicId, { resource_type: resourceType });
      } catch (cErr) {
        console.warn('Cloudinary delete failed:', cErr.message);
      }
    }

    resource.deleteOne();
    await topic.save();
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
