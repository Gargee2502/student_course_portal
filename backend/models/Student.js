const mongoose = require('mongoose');
const bcrypt= require('bcryptjs');

const StudentSchema = new mongoose.Schema({
  name: {
    type:String,
    required: [true, 'Name is required'],
    trim:true,
  },
  email: {
    type:String,
    required:[true, 'Email is required'],
    unique:true,
    lowercase:true,
    trim: true,
  },
  password: {
    type:String,
    required: [true, 'Password is required'],
    select:false,
  },
  studentId: {
    type:String,
    unique: true,
  },
  department: {
    type:String,
    default: 'General',
  },
  semester: {
    type:Number,
    default: 1,
  },
}, { timestamps: true });

StudentSchema.pre('save', async function() {
  if (this.isNew) {
    const Student = mongoose.model('Student');
    const count = await Student.countDocuments();
    this.studentId = 'STU-' + String(count + 1).padStart(4, '0');
  }
  
  if (this.isModified('password')) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
});

StudentSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('Student', StudentSchema);