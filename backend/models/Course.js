const mongoose = require('mongoose');

const CourseSchema = new mongoose.Schema({
  courseCode: {
    type: String,
    required: true,
    unique:   true,
    uppercase: true,
  },
  title: {
    type:String,
    required: true,
  },
  instructor: {
    type: String,
    required: true,
  },
  credits: {
    type:Number,
    default: 3,
  },
  capacity: {
    type: Number,
    default: 30,
  },
  enrolled: {
    type: Number,
    default: 0,
  },
  department: {
    type: String,
  },
  schedule: {
    type: String,
  },
}, { timestamps: true });

module.exports = mongoose.model('Course', CourseSchema);