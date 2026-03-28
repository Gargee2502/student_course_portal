const express = require('express');
const router = express.Router();
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const { protect } = require('./authRoutes');

router.use(protect);

router.post('/enroll', async (req, res) => {
  try {
    const { courseId } = req.body;
    if (!courseId) return res.status(400).json({ success: false, message: 'courseId is required' });

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });

    if (course.enrolled >= course.capacity) {
      return res.status(400).json({ success: false, message: 'Course is full' });
    }

    const existing = await Enrollment.findOne({
      student: req.user._id,
      course:  courseId,
      status:  'active',
    });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Already enrolled in this course' });
    }

    await Enrollment.create({ student: req.user._id, course: courseId });
    await Course.findByIdAndUpdate(courseId, { $inc: { enrolled: 1 } });

    res.status(201).json({ success: true, message: `Enrolled in ${course.title}` });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: 'Already enrolled in this course' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/drop/:courseId', async (req, res) => {
  try {
    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: req.params.courseId,
      status:'active',
    });
    if (!enrollment) {
      return res.status(404).json({ success: false, message: 'Enrollment not found' });
    }

    enrollment.status = 'dropped';
    await enrollment.save();
    await Course.findByIdAndUpdate(req.params.courseId, { $inc: { enrolled: -1 } });

    res.json({ success: true, message: 'Course dropped successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/my-courses', async (req, res) => {
  try {
    const enrollments = await Enrollment.find({
      student: req.user._id,
      status: 'active',
    }).populate('course', 'courseCode title instructor credits schedule department');

    const total = enrollments.reduce((sum, e) => sum + (e.course?.credits || 0), 0);

    res.json({ success: true, count: enrollments.length, totalCredits: total, enrollments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;