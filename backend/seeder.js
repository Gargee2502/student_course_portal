const mongoose = require('mongoose');
const dotenv   = require('dotenv');
dotenv.config();

const Course  = require('./models/Course');
const Student = require('./models/Student');
const Enrollment = require('./models/Enrollment');

const courses = [
  { courseCode: 'CS101', title: 'Intro to Programming',       instructor: 'Dr. Sharma',  credits: 4, capacity: 40, department: 'CS',    schedule: 'Mon/Wed 9-10am' },
  { courseCode: 'CS201', title: 'Data Structures',             instructor: 'Prof. Patel',  credits: 4, capacity: 35, department: 'CS',    schedule: 'Tue/Thu 10-11am' },
  { courseCode: 'CS301', title: 'Database Systems',            instructor: 'Dr. Mehta',   credits: 3, capacity: 30, department: 'CS',    schedule: 'Mon/Wed 2-3pm' },
  { courseCode: 'CS401', title: 'Web Development',             instructor: 'Prof. Nair',  credits: 4, capacity: 30, department: 'CS',    schedule: 'Tue/Fri 11am-12pm' },
  { courseCode: 'MA101', title: 'Engineering Mathematics',     instructor: 'Dr. Desai',   credits: 4, capacity: 60, department: 'MATH',  schedule: 'Daily 8-9am' },
  { courseCode: 'MA201', title: 'Discrete Mathematics',        instructor: 'Prof. Joshi',  credits: 3, capacity: 50, department: 'MATH',  schedule: 'Wed/Fri 3-4pm' },
  { courseCode: 'EC101', title: 'Basic Electronics',           instructor: 'Dr. Kumar',   credits: 3, capacity: 45, department: 'EC',    schedule: 'Mon/Thu 1-2pm' },
  { courseCode: 'CS501', title: 'Artificial Intelligence',     instructor: 'Dr. Iyer',    credits: 4, capacity: 30, department: 'CS',    schedule: 'Tue/Fri 9-10am' },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  await Course.deleteMany();
  await Student.deleteMany();
  await Enrollment.deleteMany();
  console.log('Cleared existing data');

  await Course.insertMany(courses);
  console.log('8 courses inserted');

  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });