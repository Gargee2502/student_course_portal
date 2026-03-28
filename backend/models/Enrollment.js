const mongoose = require('mongoose');

const EnrollmentSchema = new mongoose.Schema({
  student: {
    type:mongoose.Schema.Types.ObjectId,
    ref:'Student',
    required: true,
  },
  course: {
    type:mongoose.Schema.Types.ObjectId,
    ref:'Course',
    required: true,
  },
  status: {
    type:String,
    enum: ['active', 'dropped'],
    default:'active',
  },
  enrolledAt: {
    type:Date,
    default: Date.now,
  },
}, { timestamps: true });

EnrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

module.exports = mongoose.model('Enrollment', EnrollmentSchema);