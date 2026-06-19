const express = require("express");
const router = express.Router();

const {
  handleStudentAgent,
  handleTeacherAgent,
} = require("../controllers/agentController");
const authStudent = require("../middleware/studentAuth");
const authTeacher = require("../middleware/teacherAuth");

router.post("/", authStudent, handleStudentAgent);
router.post("/student", authStudent, handleStudentAgent);
router.post("/teacher", authTeacher, handleTeacherAgent);

module.exports = router;
