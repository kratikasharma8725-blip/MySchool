require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const crypto = require('crypto');

const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// -------------------- 1. MongoDB Connection --------------------
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mgvm_erp';
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB Connected (MGVM ERP)');
    seedSyllabusIfEmpty();
  })
  .catch((err) => console.error('❌ MongoDB Error:', err.message));

// -------------------- 2. Password Hashing Helper --------------------
const hashSecret = (text) => {
  if (!text) return '';
  return crypto
    .createHash('sha256')
    .update(String(text) + (process.env.AUTH_SALT || 'mgvm_salt_2026'))
    .digest('hex');
};

// -------------------- 3. Mongoose Schemas --------------------
const studentSchema = new mongoose.Schema(
  {
    scholarNo: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    fatherName: { type: String, default: '' },
    motherName: { type: String, default: '' },
    dob: { type: String, default: '' },
    mobile: { type: String, default: '' },
    className: { type: String, required: true },
    medium: { type: String, enum: ['Hindi', 'English'], default: 'Hindi' },
    session: { type: String, default: '2026-27' },
    caste: { type: String, default: '' },
    samagraId: { type: String, default: '' },
    aadhaarNo: { type: String, default: '' },
    penNo: { type: String, default: '' },
    apaarId: { type: String, default: '' },
    photo: { type: String, default: '' },
    previousDue: { type: Number, default: 0 },
    totalFee: { type: Number, default: 0 },
    paidFee: { type: Number, default: 0 },
    status: { type: String, enum: ['Active', 'Left', 'Promoted'], default: 'Active' },
  },
  { timestamps: true }
);

const teacherSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    mobile: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    assignedClasses: [{ type: String }],
    salary: { type: Number, default: 0 },
    photo: { type: String, default: '' },
    role: { type: String, default: 'teacher' },
    dob: { type: String, default: '' }
  },
  { timestamps: true }
);

const attendanceSchema = new mongoose.Schema(
  {
    date: { type: String, required: true },
    className: { type: String, required: true },
    records: [
      {
        studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
        name: String,
        scholarNo: String,
        mobile: String,
        status: { type: String, enum: ['Present', 'Absent'], default: 'Present' },
      },
    ],
  },
  { timestamps: true }
);

const teacherAttSchema = new mongoose.Schema(
  {
    date: { type: String, required: true },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
    teacherName: String,
    photo: String,
    time: String,
    type: { type: String, enum: ['Check-in', 'Check-out'], default: 'Check-in' },
  },
  { timestamps: true }
);

const feeSchema = new mongoose.Schema(
  {
    receiptNo: { type: String, required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
    studentName: String,
    className: String,
    session: { type: String, default: '2026-27' },
    amount: { type: Number, required: true },
    feeType: { type: String, default: 'Installment' },
    mode: { type: String, enum: ['Cash', 'UPI', 'Online'], default: 'Cash' },
    upiRef: { type: String, default: '' },
    date: { type: String, required: true },
    note: { type: String, default: '' },
  },
  { timestamps: true }
);

const noticeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    message: { type: String, required: true },
    audience: { type: String, enum: ['All', 'Teachers', 'Parents'], default: 'All' },
    category: { type: String, default: 'general' },
    date: { type: String, default: () => new Date().toISOString().slice(0, 10) },
  },
  { timestamps: true }
);

const leaveSchema = new mongoose.Schema(
  {
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
    teacherName: String,
    fromDate: String,
    toDate: String,
    reason: String,
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  },
  { timestamps: true }
);

const diarySchema = new mongoose.Schema(
  {
    date: String,
    className: String,
    type: { type: String, enum: ['homework', 'personal_diary'], default: 'homework' },
    studentId: { type: String, default: '' },
    studentName: { type: String, default: '' },
    subject: String,
    homework: String,
    videoUrl: { type: String, default: '' },
    teacherName: String,
    photo: { type: String, default: '' },
  },
  { timestamps: true }
);

const syllabusSchema = new mongoose.Schema(
  {
    className: { type: String, required: true },
    medium: { type: String, enum: ['Hindi', 'English'], default: 'Hindi' },
    subject: { type: String, required: true },
    chapter: { type: String, required: true },
    status: { type: String, enum: ['Pending', 'Completed'], default: 'Pending' },
  },
  { timestamps: true }
);

const expenseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    category: { type: String, default: 'General' },
    amount: { type: Number, required: true },
    date: { type: String, default: () => new Date().toISOString().slice(0, 10) },
  },
  { timestamps: true }
);

const timetableSchema = new mongoose.Schema(
  {
    className: { type: String, required: true },
    day: { type: String, required: true },
    period: { type: String, required: true },
    subject: { type: String, required: true },
    teacherName: { type: String, default: '' },
    time: { type: String, default: '' },
  },
  { timestamps: true }
);

const gallerySchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    date: { type: String, default: () => new Date().toISOString().slice(0, 10) },
    imageUrl: { type: String, required: true },
  },
  { timestamps: true }
);

const monthlyTestSchema = new mongoose.Schema(
  {
    className: { type: String, required: true },
    month: { type: String, required: true },
    subject: { type: String, required: true },
    maxMarks: { type: Number, default: 20 },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
    studentName: { type: String, required: true },
    obtainedMarks: { type: Number, required: true },
    videoUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

const mcqTestSchema = new mongoose.Schema(
  {
    className: { type: String, required: true },
    subject: { type: String, required: true },
    title: { type: String, required: true },
    teacherName: { type: String, default: '' },
    questions: [
      {
        question: { type: String, required: true },
        options: [{ type: String, required: true }],
        correctIndex: { type: Number, required: true },
      },
    ],
  },
  { timestamps: true }
);

const mcqSubmissionSchema = new mongoose.Schema(
  {
    testId: { type: mongoose.Schema.Types.ObjectId, ref: 'McqTest' },
    studentId: { type: String, required: true },
    studentName: { type: String, required: true },
    className: { type: String, required: true },
    score: { type: Number, required: true },
    total: { type: Number, required: true },
  },
  { timestamps: true }
);

const Student = mongoose.model('Student', studentSchema);
const Teacher = mongoose.model('Teacher', teacherSchema);
const Attendance = mongoose.model('Attendance', attendanceSchema);
const TeacherAttendance = mongoose.model('TeacherAttendance', teacherAttSchema);
const FeeRecord = mongoose.model('FeeRecord', feeSchema);
const Notice = mongoose.model('Notice', noticeSchema);
const LeaveRequest = mongoose.model('LeaveRequest', leaveSchema);
const DigitalDiary = mongoose.model('DigitalDiary', diarySchema);
const Syllabus = mongoose.model('Syllabus', syllabusSchema);
const Expense = mongoose.model('Expense', expenseSchema);
const Timetable = mongoose.model('Timetable', timetableSchema);
const Gallery = mongoose.model('Gallery', gallerySchema);
const MonthlyTest = mongoose.model('MonthlyTest', monthlyTestSchema);
const McqTest = mongoose.model('McqTest', mcqTestSchema);
const McqSubmission = mongoose.model('McqSubmission', mcqSubmissionSchema);

// -------------------- 4. Pre-loaded Syllabus Seed (Class 1-8) --------------------
async function seedSyllabusIfEmpty() {
  const count = await Syllabus.countDocuments();
  if (count > 0) return;

  const docs = [];
  const primary = ['1st', '2nd', '3rd', '4th', '5th'];
  const middle = ['6th', '7th', '8th'];

  const subPrimaryHi = ['हिन्दी', 'अंग्रेजी', 'गणित', 'पर्यावरण अध्ययन (EVS)'];
  const subPrimaryEn = ['Hindi', 'English', 'Mathematics', 'Environmental Studies (EVS)'];
  const subMiddleHi = ['हिन्दी', 'अंग्रेजी', 'गणित', 'विज्ञान', 'सामाजिक विज्ञान', 'संस्कृत'];
  const subMiddleEn = ['Hindi', 'English', 'Mathematics', 'Science', 'Social Science', 'Sanskrit'];

  primary.forEach((cls) => {
    subPrimaryHi.forEach((sub) => {
      docs.push({ className: cls, medium: 'Hindi', subject: sub, chapter: 'पाठ 1: परिचय एवं अभ्यास' });
      docs.push({ className: cls, medium: 'Hindi', subject: sub, chapter: 'पाठ 2: मुख्य विषयवस्तु' });
    });
    subPrimaryEn.forEach((sub) => {
      docs.push({ className: cls, medium: 'English', subject: sub, chapter: 'Chapter 1: Introduction & Basics' });
      docs.push({ className: cls, medium: 'English', subject: sub, chapter: 'Chapter 2: Core Concepts' });
    });
  });

  middle.forEach((cls) => {
    subMiddleHi.forEach((sub) => {
      docs.push({ className: cls, medium: 'Hindi', subject: sub, chapter: 'पाठ 1: परिचय एवं मूल सिद्धांत' });
      docs.push({ className: cls, medium: 'Hindi', subject: sub, chapter: 'पाठ 2: अभ्यास प्रश्न एवं पुनरावृत्ति' });
    });
    subMiddleEn.forEach((sub) => {
      docs.push({ className: cls, medium: 'English', subject: sub, chapter: 'Chapter 1: Fundamentals & Overview' });
      docs.push({ className: cls, medium: 'English', subject: sub, chapter: 'Chapter 2: Practice & Revision' });
    });
  });

  await Syllabus.insertMany(docs);
  console.log('📚 Pre-loaded Syllabus (Classes 1-8, Hindi & English) seeded!');
}

// -------------------- 5. Auth APIs --------------------
const PRINCIPAL_PIN_HASH = hashSecret(process.env.PRINCIPAL_PIN || '1234');

//Sesssion promote API
// मॉडल का नाम आपके server.js के हिसाब से Student (या mongoose.model('Student')) रखें
const promotedSessionsLog = new Set(); // सर्वर रीस्टार्ट के बाद DB lock/log में रखना और बेहतर है

function isServerPromotionWindowOpen(date = new Date()) {
  const month = date.getMonth() + 1;
  return month >= 4 && month <= 6; // अप्रैल - जून
}

app.post('/api/students/promote', async (req, res) => {
  try {
    const { fromClass, toClass, session = '2027-28', role } = req.body || {};

    // अगर आपके पास auth middleware है तो req.user?.role से चेक करें
    const effectiveRole = req.user?.role || role;
    if (effectiveRole && effectiveRole !== 'principal') {
      return res.status(403).json({ success: false, message: 'सिर्फ़ Principal को अनुमति है' });
    }

    if (!isServerPromotionWindowOpen()) {
      return res.status(403).json({
        success: false,
        message: 'अभी सत्र प्रमोशन लॉक है। यह अप्रैल–जून के बीच ही चलेगा।',
      });
    }

    if (!fromClass || !toClass) {
      return res.status(400).json({ success: false, message: 'fromClass और toClass ज़रूरी हैं' });
    }

    const lockKey = `${session}:${fromClass}->${toClass}`;
    if (promotedSessionsLog.has(lockKey)) {
      return res.status(409).json({
        success: false,
        message: `सत्र ${session} के लिए ${fromClass} → ${toClass} पहले ही प्रमोट हो चुका है।`,
      });
    }

    // ज़रूरत के हिसाब से className या class फ़ील्ड मिला लें
    const filter = { $or: [{ className: fromClass }, { class: fromClass }] };
    const update = { $set: { className: toClass, session } };

    const result = await Student.updateMany(filter, update);
    const promotedCount = result?.modifiedCount ?? result?.nModified ?? 0;

    promotedSessionsLog.add(lockKey);

    return res.json({
      success: true,
      promotedCount,
      fromClass,
      toClass,
      session,
    });
  } catch (err) {
    console.error('Promote error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});


app.post('/api/auth/login', async (req, res) => {
  try {
    const { role, mobile, pin, scholarNo } = req.body;
    if (role === 'principal') {
      if (hashSecret(pin) === PRINCIPAL_PIN_HASH) {
        return res.json({ success: true, user: { role: 'principal', name: 'Principal (MGVM)' } });
      }
      return res.status(401).json({ success: false, message: 'गलत Principal PIN' });
    }
    if (role === 'teacher') {
      const teacher = await Teacher.findOne({ mobile: String(mobile).trim() });
      if (!teacher || teacher.passwordHash !== hashSecret(pin)) {
        return res.status(401).json({ success: false, message: 'गलत मोबाइल नंबर या पासवर्ड' });
      }
      return res.json({
        success: true,
        user: {
          id: teacher._id,
          role: 'teacher',
          name: teacher.name,
          mobile: teacher.mobile,
          assignedClasses: teacher.assignedClasses || [],
          photo: teacher.photo,
        },
      });
    }
    if (role === 'parent') {
      const student = await Student.findOne({ scholarNo: String(scholarNo).trim() });
      if (!student || (student.mobile && student.mobile !== String(mobile).trim())) {
        return res.status(401).json({ success: false, message: 'स्कॉलर नंबर या मोबाइल नंबर सही नहीं है' });
      }
      return res.json({
        success: true,
        user: {
          id: student._id,
          role: 'parent',
          name: student.name,
          fatherName: student.fatherName,
          className: student.className,
          scholarNo: student.scholarNo,
          medium: student.medium,
          dob: student.dob,
          photo: student.photo,
          previousDue: student.previousDue || 0,
          totalFee: student.totalFee || 0,
          paidFee: student.paidFee || 0,
        },
      });
    }
    res.status(400).json({ success: false, message: 'अमान्य रोल' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

function extractMonthDay(dobValue) {
  if (!dobValue) return '';
  const str = String(dobValue).trim();

  // DD/MM/YYYY या DD-MM-YYYY
  const dmy = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmy) {
    return `${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
  }

  // YYYY-MM-DD
  const ymd = str.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
  if (ymd) {
    return `${ymd[2].padStart(2, '0')}-${ymd[3].padStart(2, '0')}`;
  }

  const d = new Date(str);
  if (Number.isNaN(d.getTime())) return '';
  return `${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

function normalizeDOB_DDMMYYYY(val) {
  if (!val) return '';
  const str = String(val).trim();

  const dmy = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmy) {
    return `${dmy[1].padStart(2, '0')}/${dmy[2].padStart(2, '0')}/${dmy[3]}`;
  }

  const ymd = str.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
  if (ymd) {
    return `${ymd[3].padStart(2, '0')}/${ymd[2].padStart(2, '0')}/${ymd[1]}`;
  }

  return str;
}

// -------------------- 6. Dashboard Summary API --------------------
const getLocalDateStr = (d = new Date()) => {
  const ist = new Date(d.getTime() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().slice(0, 10);
};

const normClass = (val = '') =>
  String(val).toLowerCase().replace(/^class\s*/i, '').replace(/\s+/g, ' ').trim();

app.get('/api/dashboard/summary', async (req, res) => {
  try {
    const { role, classes, teacherId } = req.query;
    const todayStr = getLocalDateStr();
    const [, mm, dd] = todayStr.split('-');

    const clsArr =
      role === 'teacher' && classes
        ? classes.split(',').map((c) => c.trim()).filter(Boolean)
        : [];
    const normClsSet = new Set(clsArr.map(normClass));

    const studentFilter = { status: 'Active' };
    if (role === 'teacher' && clsArr.length > 0) {
      studentFilter.className = { $in: clsArr };
    }

    let students = await Student.find(studentFilter);
    if (role === 'teacher' && normClsSet.size > 0 && students.length === 0) {
      const allActive = await Student.find({ status: 'Active' });
      students = allActive.filter((s) => normClsSet.has(normClass(s.className)));
    }

    const teachers = await Teacher.find();
    const todayFees = await FeeRecord.find({ date: todayStr });

    let todayAttendance = await Attendance.find({ date: todayStr });
    if (role === 'teacher' && normClsSet.size > 0) {
      todayAttendance = todayAttendance.filter((att) =>
        normClsSet.has(normClass(att.className))
      );
    }

    const todayTeacherAtt = await TeacherAttendance.find({ date: todayStr });
    const pendingLeaves = await LeaveRequest.find({ status: 'Pending' });

    const todayCollection = todayFees.reduce((sum, f) => sum + (Number(f.amount) || 0), 0);
    const totalFeeSum = students.reduce((sum, s) => sum + (Number(s.totalFee) || 0) + (Number(s.previousDue) || 0), 0);
    const totalPaidSum = students.reduce((sum, s) => sum + (Number(s.paidFee) || 0), 0);

    // Map से deduplicate करें ताकि एक ही student दो बार न गिना जाए
    const latestStatusByStudent = new Map();
    todayAttendance.forEach((att) => {
      (att.records || []).forEach((r) => {
        const key = String(r.studentId || r.scholarNo || r.name || '');
        if (!key) return;
        const statusNorm = String(r.status || '').toLowerCase();
        latestStatusByStudent.set(key, {
          status: statusNorm === 'present' ? 'Present' : 'Absent',
          name: r.name,
          scholarNo: r.scholarNo,
          className: att.className,
          mobile: r.mobile || '',
        });
      });
    });

    let presentCount = 0;
    let absentCount = 0;
    const absentStudentsList = [];

    latestStatusByStudent.forEach((item) => {
      if (item.status === 'Present') {
        presentCount++;
      } else {
        absentCount++;
        absentStudentsList.push({
          name: item.name,
          scholarNo: item.scholarNo,
          className: item.className,
          mobile: item.mobile,
        });
      }
    });

    const uniqueTeacherIds = new Set(todayTeacherAtt.map((t) => String(t.teacherId)));
    const myTeacherAttMarked = teacherId ? uniqueTeacherIds.has(String(teacherId)) : false;

   const birthdayStudents = students
      .filter((s) => extractMonthDay(s.dob) === `${mm}-${dd}`)
      .map((s) => ({
        id: s._id,
        name: s.name,
        className: s.className,
        dob: normalizeDOB_DDMMYYYY(s.dob),
        mobile: s.mobile || '',
        scholarNo: s.scholarNo || '',
      }));

    res.json({
      success: true,
      totalStudents: students.length,
      totalTeachers: teachers.length,
      todayPresent: presentCount,
      todayAbsent: absentCount,
      absentStudentsList,
      todayTeacherPresent: uniqueTeacherIds.size,
      myTeacherAttMarked,
      todayCollection,
      totalDue: Math.max(0, totalFeeSum - totalPaidSum),
      pendingLeaves: pendingLeaves.length,
      birthdayStudents,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get('/api/birthdays/today', async (req, res) => {
  try {
    const todayStr = getLocalDateStr();
    const [, mm, dd] = todayStr.split('-');
    const todayMD = `${mm}-${dd}`;

    const studentsRaw = await Student.find({ status: 'Active' }).lean();
    const students = studentsRaw
      .filter((s) => extractMonthDay(s.dob) === todayMD)
      .map((s) => ({
        _id: s._id,
        id: s._id,
        personType: 'student',
        scholarNo: s.scholarNo || '',
        name: s.name || '',
        fatherName: s.fatherName || '',
        className: s.className || '',
        dob: normalizeDOB_DDMMYYYY(s.dob),
        mobile: s.mobile || '',
        photo: s.photo || '',
      }));

    const teachersRaw = await Teacher.find().lean();
    const teachers = teachersRaw
      .filter((t) => extractMonthDay(t.dob) === todayMD)
      .map((t) => ({
        _id: t._id,
        id: t._id,
        personType: 'teacher',
        name: t.name || '',
        dob: normalizeDOB_DDMMYYYY(t.dob),
        mobile: t.mobile || '',
        assignedClasses: Array.isArray(t.assignedClasses) ? t.assignedClasses : [],
        photo: t.photo || '',
      }));

    const combined = [...teachers, ...students];

    res.json({
      success: true,
      date: todayStr,
      count: combined.length,
      data: combined,
      students,
      teachers,
      principalBirthday: null,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// -------------------- 7. Students CRUD --------------------
app.get('/api/students', async (req, res) => {
  try {
    const { search, className, classes } = req.query;
    const filter = { status: 'Active' };
    if (className && className !== 'All') filter.className = className;
    else if (classes) filter.className = { $in: classes.split(',').map((c) => c.trim()).filter(Boolean) };
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { scholarNo: { $regex: search, $options: 'i' } },
        { samagraId: { $regex: search, $options: 'i' } },
      ];
    }
    const list = await Student.find(filter).sort({ className: 1, name: 1 });
    res.json({ success: true, data: list });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/students', async (req, res) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json({ success: true, data: student });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// -------------------- FIXED UDISE / Samagra Excel Bulk Import API --------------------
app.post('/api/students/bulk-import', async (req, res) => {
  try {
    const rows = Array.isArray(req.body) ? req.body : req.body.rows || req.body.students || [];
    if (!rows.length) {
      return res.status(400).json({ success: false, message: 'Excel फाइल खाली है या कोई छात्र डेटा नहीं मिला।' });
    }

    let added = 0;
    let updated = 0;
    let skipped = 0;

    const getVal = (row, keys) => {
      if (!row || typeof row !== 'object') return '';
      const rowKeys = Object.keys(row);
      for (const k of keys) {
        if (row[k] !== undefined && row[k] !== null && String(row[k]).trim() !== '') {
          return String(row[k]).trim();
        }
        const found = rowKeys.find((rk) => rk.trim().toLowerCase() === k.toLowerCase());
        if (found && row[found] !== undefined && row[found] !== null && String(row[found]).trim() !== '') {
          return String(row[found]).trim();
        }
      }
      return '';
    };

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const name = getVal(row, ['Student Name', 'student name', 'name', 'Name', 'छात्र का नाम', 'नाम']);
      let scholarNo = getVal(row, ['Scholar No.', 'Scholar No', 'scholarNo', 'स्कॉलर नं.', 'स्कॉलर नंबर', 'SR No', 'Admission No']);
      const fatherName = getVal(row, ['Father Name', 'fatherName', "Father's Name", 'पिता का नाम']);
      const samagraId = getVal(row, ['Samagra ID (SSSMID)', 'Samagra ID', 'samagraId', 'SSSMID', 'समग्र ID', 'समग्र आईडी']);
      const apaarId = getVal(row, ['APAAR ID', 'apaarId', 'APAAR', 'अपार ID']);
      const penNo = getVal(row, ['PEN Number', 'PEN', 'penNo', 'PEN No', 'पीईएन']);

      if (!name && !scholarNo && !samagraId) {
        skipped++;
        continue;
      }

      if (!scholarNo) {
        scholarNo = samagraId || `MGVM-${Date.now()}-${i}`;
      }

      const data = {
        scholarNo,
        name: name || scholarNo,
        fatherName,
        motherName: getVal(row, ['Mother Name', 'motherName', "Mother's Name", 'माता का नाम']),
        className: getVal(row, ['Class', 'className', 'कक्षा']) || '1st',
        caste: getVal(row, ['Category / Caste', 'Category', 'Caste', 'जाति', 'वर्ग']),
        mobile: getVal(row, ['Mobile Number', 'mobile', 'Mobile', 'Mobile No', 'मोबाइल', 'Contact']),
        samagraId,
        apaarId,
        penNo,
        dob: normalizeDOB_DDMMYYYY(
          getVal(row, ['Date of Birth', 'dob', 'DOB', 'D.O.B', 'D.O.B.', 'Birth Date', 'जन्म तिथि', 'जन्मतिथि'])
        ),
      };

      const matchQuery = [];
      if (samagraId) matchQuery.push({ samagraId });
      if (penNo) matchQuery.push({ penNo });
      if (apaarId) matchQuery.push({ apaarId });
      if (scholarNo) matchQuery.push({ scholarNo });
      if (name && fatherName) matchQuery.push({ name, fatherName });

      const existing = matchQuery.length ? await Student.findOne({ $or: matchQuery }) : null;

      if (existing) {
        await Student.findByIdAndUpdate(existing._id, { $set: data }, { new: true });
        updated++;
      } else {
        await Student.create(data);
        added++;
      }
    }

    res.json({ success: true, added, updated, merged: updated, skipped });
  } catch (err) {
    console.error('❌ Bulk Import Error:', err.message);
    res.status(500).json({ success: false, message: 'Excel अपलोड एरर: ' + err.message });
  }
});

app.put('/api/students/:id', async (req, res) => {
  const updated = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, data: updated });
});
app.delete('/api/students/:id', async (req, res) => {
  await Student.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

// -------------------- 8. Teachers, Attendance & Selfie --------------------
app.get('/api/teachers', async (req, res) => {
  const list = await Teacher.find().select('-passwordHash');
  res.json({ success: true, data: list });
});
app.post('/api/teachers', async (req, res) => {
  try {
    const { name, mobile, password, salary, assignedClasses, dob } = req.body;

    if (!password || !String(password).trim()) {
      return res.status(400).json({ success: false, message: 'पासवर्ड ज़रूरी है' });
    }

    const normalizedClasses = Array.isArray(assignedClasses)
      ? assignedClasses
      : String(assignedClasses || '')
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean);

    const teacher = await Teacher.create({
      name: String(name || '').trim(),
      mobile: String(mobile || '').trim(),
      dob: normalizeDOB_DDMMYYYY(dob),
      passwordHash: hashSecret(String(password).trim()),
      salary: Number(salary) || 0,
      assignedClasses: normalizedClasses,
    });

    const safeTeacher = teacher.toObject();
    delete safeTeacher.passwordHash;
    res.json({ success: true, data: safeTeacher });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/teachers/:id', async (req, res) => {
  try {
    const { name, mobile, password, salary, assignedClasses, dob } = req.body;

    const updateData = {
      name: String(name || '').trim(),
      mobile: String(mobile || '').trim(),
      salary: Number(salary) || 0,
    };

    if (dob !== undefined) {
      updateData.dob = normalizeDOB_DDMMYYYY(dob);
    }

    if (assignedClasses !== undefined) {
      updateData.assignedClasses = Array.isArray(assignedClasses)
        ? assignedClasses
        : String(assignedClasses || '')
            .split(',')
            .map((c) => c.trim())
            .filter(Boolean);
    }

    if (password && String(password).trim()) {
      updateData.passwordHash = hashSecret(String(password).trim());
    }

    const updated = await Teacher.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true }
    ).select('-passwordHash');

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Teacher नहीं मिला' });
    }

    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
app.put('/api/teachers/:id', async (req, res) => {
  try {
    const { name, mobile, password, salary, assignedClasses, dob } = req.body;

    const updateData = {
      name: String(name || '').trim(),
      mobile: String(mobile || '').trim(),
      salary: Number(salary) || 0,
    };

    if (dob !== undefined) {
      updateData.dob = normalizeDOB_DDMMYYYY(dob); // <-- Edit में DOB अपडेट होगी
    }

    if (assignedClasses !== undefined) {
      updateData.assignedClasses = Array.isArray(assignedClasses)
        ? assignedClasses
        : String(assignedClasses || '')
            .split(',')
            .map((c) => c.trim())
            .filter(Boolean);
    }

    if (password && String(password).trim()) {
      updateData.password = password;
    }

    const updated = await Teacher.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Teacher नहीं मिला' });
    }

    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});


app.post('/api/attendance', async (req, res) => {
  const { date, className, records } = req.body;
  const existing = await Attendance.findOne({ date, className });
  if (existing) {
    existing.records = records;
    await existing.save();
    return res.json({ success: true, message: 'आज की अटेंडेंस अपडेट हो गई!', data: existing });
  }
  const created = await Attendance.create({ date, className, records });
  res.status(201).json({ success: true, message: 'अटेंडेंस सेव हो गई!', data: created });
});

app.get('/api/attendance/history', async (req, res) => {
  try {
    const { className } = req.query;
    const filter = {};
    if (className && className !== 'All') {
      filter.className = className;
    }

    const docs = await Attendance.find(filter).sort({ date: -1, createdAt: -1 }).limit(60).lean();
    const data = docs.map((doc) => {
      const records = Array.isArray(doc.records) ? doc.records : [];
      const presentCount = records.filter((r) => String(r.status).toLowerCase() === 'present').length;
      const absentCount = records.length - presentCount;
      return {
        _id: doc._id,
        date: doc.date,
        className: doc.className,
        presentCount,
        absentCount,
        totalCount: records.length,
        records,
      };
    });

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/teacher-attendance', async (req, res) => {
  try {
    const { teacherId, teacherName, photo, type = 'Check-in' } = req.body;
    const date = new Date().toISOString().slice(0, 10);
    const time = new Date().toLocaleTimeString('en-IN');
    const saved = await TeacherAttendance.create({ date, teacherId, teacherName, photo, time, type });
    res.status(201).json({ success: true, message: `${type} (${time}) सेव हो गया!`, data: saved });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get('/api/teacher-attendance/today/:teacherId', async (req, res) => {
  try {
    const date = new Date().toISOString().slice(0, 10);
    const list = await TeacherAttendance.find({ date, teacherId: req.params.teacherId }).sort({ createdAt: 1 });
    res.json({ success: true, data: list });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// -------------------- 9. Fees & Pending Fee List API --------------------
app.get('/api/fees', async (req, res) => {
  const list = await FeeRecord.find().sort({ createdAt: -1 });
  res.json({ success: true, data: list });
});
app.get('/api/fees/pending-list', async (req, res) => {
  try {
    const students = await Student.find({ status: 'Active' });
    const pendingList = students
      .map((s) => {
        const total = (Number(s.totalFee) || 0) + (Number(s.previousDue) || 0);
        const paid = Number(s.paidFee) || 0;
        const due = Math.max(0, total - paid);
        return { id: s._id, name: s.name, className: s.className, scholarNo: s.scholarNo, mobile: s.mobile || '', due };
      })
      .filter((s) => s.due > 0);
    res.json({ success: true, data: pendingList });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
app.post('/api/fees', async (req, res) => {
  const count = await FeeRecord.countDocuments();
  const receiptNo = `MGVM-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
  const fee = await FeeRecord.create({ ...req.body, receiptNo });
  if (req.body.studentId) {
    await Student.findByIdAndUpdate(req.body.studentId, { $inc: { paidFee: Number(req.body.amount) || 0 } });
  }
  res.status(201).json({ success: true, data: fee });
});
app.delete('/api/fees/:id', async (req, res) => {
  const fee = await FeeRecord.findById(req.params.id);
  if (fee && fee.studentId) await Student.findByIdAndUpdate(fee.studentId, { $inc: { paidFee: -(Number(fee.amount) || 0) } });
  await FeeRecord.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

// -------------------- 10. Diary --------------------
app.get('/api/diary', async (req, res) => {
  const { className, studentId, type } = req.query;
  const filter = {};
  if (type) filter.type = type;
  if (className) {
    filter.$or = [{ className, studentId: '' }, ...(studentId ? [{ studentId }] : [])];
  }
  const list = await DigitalDiary.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, data: list });
});
app.post('/api/diary', async (req, res) => res.status(201).json({ success: true, data: await DigitalDiary.create(req.body) }));
app.delete('/api/diary/:id', async (req, res) => { await DigitalDiary.findByIdAndDelete(req.params.id); res.json({ success: true }); });

// -------------------- 11. Notices, Leaves, Syllabus, Tests, Expenses, Timetable, Gallery --------------------
app.get('/api/notices', async (req, res) => {
  try {
    const { audience, sinceHours = '24' } = req.query;
    const hours = Math.max(1, Number(sinceHours) || 24);
    const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);

    const filter = {
      $or: [
        { createdAt: { $gte: cutoff } },
        { createdAt: { $exists: false } },
      ],
    };

    if (audience && audience !== 'All') {
      filter.audience = { $in: [audience, 'All'] };
    }

    const data = await Notice.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .limit(50);

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
app.post('/api/notices', async (req, res) => {
  try {
    const { title, message, audience = 'All', category = 'general', date } = req.body || {};
    const created = await Notice.create({
      title,
      message,
      audience,
      category,
      date: date || getLocalDateStr(),
    });
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get('/api/leaves', async (req, res) => res.json({ success: true, data: await LeaveRequest.find().sort({ createdAt: -1 }) }));
app.post('/api/leaves', async (req, res) => res.status(201).json({ success: true, data: await LeaveRequest.create(req.body) }));
app.put('/api/leaves/:id', async (req, res) => res.json({ success: true, data: await LeaveRequest.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true }) }));

app.get('/api/syllabus', async (req, res) => {
  const filter = {};
  if (req.query.className) filter.className = req.query.className;
  if (req.query.medium) filter.medium = req.query.medium;
  res.json({ success: true, data: await Syllabus.find(filter).sort({ subject: 1, chapter: 1 }) });
});
app.post('/api/syllabus', async (req, res) => res.status(201).json({ success: true, data: await Syllabus.create(req.body) }));

app.get('/api/expenses', async (req, res) => res.json({ success: true, data: await Expense.find().sort({ date: -1 }) }));
app.post('/api/expenses', async (req, res) => res.status(201).json({ success: true, data: await Expense.create(req.body) }));
app.delete('/api/expenses/:id', async (req, res) => { await Expense.findByIdAndDelete(req.params.id); res.json({ success: true }); });

app.get('/api/timetable', async (req, res) => res.json({ success: true, data: await Timetable.find(req.query.className ? { className: req.query.className } : {}) }));
app.post('/api/timetable', async (req, res) => res.status(201).json({ success: true, data: await Timetable.create(req.body) }));
app.delete('/api/timetable/:id', async (req, res) => { await Timetable.findByIdAndDelete(req.params.id); res.json({ success: true }); });

app.get('/api/gallery', async (req, res) => res.json({ success: true, data: await Gallery.find().sort({ createdAt: -1 }) }));
app.post('/api/gallery', async (req, res) => res.status(201).json({ success: true, data: await Gallery.create(req.body) }));
app.delete('/api/gallery/:id', async (req, res) => { await Gallery.findByIdAndDelete(req.params.id); res.json({ success: true }); });

app.get('/api/tests', async (req, res) => {
  const filter = {};
  if (req.query.className) filter.className = req.query.className;
  res.json({ success: true, data: await MonthlyTest.find(filter).sort({ obtainedMarks: -1 }) });
});
app.post('/api/tests', async (req, res) => res.status(201).json({ success: true, data: await MonthlyTest.create(req.body) }));

// -------------------- 12. MCQ Online Test API --------------------
app.get('/api/mcq-tests', async (req, res) => {
  try {
    const filter = req.query.className ? { className: req.query.className } : {};
    res.json({ success: true, data: await McqTest.find(filter).sort({ createdAt: -1 }) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
app.post('/api/mcq-tests', async (req, res) => {
  try {
    res.status(201).json({ success: true, data: await McqTest.create(req.body) });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});
app.post('/api/mcq-submit', async (req, res) => {
  try {
    const { testId, studentId, studentName, className, answers } = req.body;
    const test = await McqTest.findById(testId);
    if (!test) return res.status(404).json({ success: false, message: 'टेस्ट नहीं मिला' });
    let score = 0;
    test.questions.forEach((q, idx) => {
      if (Number(answers[idx]) === Number(q.correctIndex)) score++;
    });
    const saved = await McqSubmission.create({ testId, studentId, studentName, className, score, total: test.questions.length });
    res.json({ success: true, score, total: test.questions.length, data: saved });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// server.js - AI Assistant Route (Principal, Teacher, Parent/Student + GK)
app.post('/api/ai/chat', async (req, res) => {
  try {
    const {
      role = 'student', // 'principal' | 'teacher' | 'parent' | 'student'
      lang = 'hi',     // 'hi' | 'en'
      message = '',
      contextData = {}
    } = req.body;

    if (!message.trim()) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY missing in .env' });
    }

    const roleInstructions = {
      principal:
        'You are the AI Assistant for the Principal/Headmaster of Maa Gayatri Vidya Mandir (Kapeli, Ujjain, MP Board & NCERT, U-DISE 23210503806, hours 10:00 AM - 3:00 PM). Focus on fee recovery, pending dues, staff attendance, late deductions, admissions, TC/marksheets, notices, and school operations.',
      teacher:
        'You are the AI Assistant for a Teacher at Maa Gayatri Vidya Mandir. Focus on classroom management, attendance, homework, monthly tests, syllabus breakdown, lesson plans, spoken English activities, and student discipline.',
      parent:
        'You are the AI Assistant for a Parent/Student of Maa Gayatri Vidya Mandir. Focus on pending fee reminders, due dates, attendance status, homework, exam dates, leave requests, and easy study help.',
      student:
        'You are the AI Assistant for a Student of Maa Gayatri Vidya Mandir. Explain concepts simply, help with homework/revision, and be encouraging.'
    };

    const systemPrompt = `
${roleInstructions[role] || roleInstructions.student}
Also answer General Knowledge (GK), science, history, geography, current/educational Q&A accurately and concisely.
Reply in ${lang === 'en' ? 'English' : 'simple natural Hindi (Devanagari)'}.
Keep formatting clean and easy to read aloud via Text-to-Speech (avoid heavy markdown symbols).
School Context JSON: ${JSON.stringify(contextData || {})}
`.trim();

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            { role: 'user', parts: [{ text: `${systemPrompt}\n\nUser Question: ${message}` }] }
          ]
        })
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || 'Gemini API error'
      });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      (lang === 'en' ? 'No response generated.' : 'कोई उत्तर नहीं मिल पाया।');

    res.json({ reply });
  } catch (err) {
    console.error('AI route error:', err);
    res.status(500).json({ error: 'Server AI error' });
  }
});

const PORT = process.env.PORT || 5003;



const frontendDistPath = path.join(__dirname, '../Frontend/dist');
app.use(express.static(frontendDistPath));




app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: 'API route not found' });
});


const indexHtmlPath = path.join(frontendDistPath, 'index.html');

if (fs.existsSync(indexHtmlPath)) {
  app.use(express.static(frontendDistPath));
  app.use((req, res) => {
    res.sendFile(indexHtmlPath);
  });
} else {
  app.use((req, res) => {
    res.status(200).send('MGVM ERP Backend running. Use Vite dev server on 5173.');
  });
}



app.listen(PORT, () => console.log(`🚀 MGVM ERP Server running on http://localhost:${PORT}`));