const express = require("express");
const router = express.Router();
const Student = require("./Student");
const multer = require("multer");
const path = require("path");
// const upload = require("./multerCloudinary");
const upload = require("./multerCloudinary");

// // Configure multer for file uploads
// const storage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     cb(null, "uploads/");
//   },
//   filename: function (req, file, cb) {
//     const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
//     cb(null, "payment-" + uniqueSuffix + path.extname(file.originalname));
//   },
// });

// const upload = multer({
//   storage: storage,
//   limits: {
//     fileSize: 5 * 1024 * 1024, // 5MB limit
//   },
//   fileFilter: function (req, file, cb) {
//     const allowedTypes = /jpeg|jpg|png|pdf/;
//     const extname = allowedTypes.test(
//       path.extname(file.originalname).toLowerCase()
//     );
//     const mimetype = allowedTypes.test(file.mimetype);

//     if (mimetype && extname) {
//       return cb(null, true);
//     } else {
//       cb(new Error("Only images and PDF files are allowed"));
//     }
//   },
// });

// @route   POST /api/students/register
// @desc    Register a new student
// router.post('/register', upload.single('paymentScreenshot'), async (req, res) => {
//   try {
//     const {
//       personalDetails,
//       academicDetails,
//       paymentDetails,
//       systemDetails
//     } = req.body;

//     // Parse JSON strings if needed
//     const personalData = typeof personalDetails === 'string' ? JSON.parse(personalDetails) : personalDetails;
//     const academicData = typeof academicDetails === 'string' ? JSON.parse(academicDetails) : academicDetails;
//     const paymentData = typeof paymentDetails === 'string' ? JSON.parse(paymentDetails) : paymentDetails;

//     // Check if transaction ID already exists
//     const existingTransaction = await Student.findOne({
//       'paymentDetails.transactionId': paymentData.transactionId
//     });

//     if (existingTransaction) {
//       return res.status(400).json({
//         success: false,
//         message: 'Transaction ID already exists'
//       });
//     }

//     // Check if email already registered
//     const existingEmail = await Student.findOne({
//       'personalDetails.email': personalData.email
//     });

//     if (existingEmail) {
//       return res.status(400).json({
//         success: false,
//         message: 'Email already registered'
//       });
//     }

//     // Create new student
//     const newStudent = new Student({
//       personalDetails: personalData,
//       academicDetails: academicData,
//       paymentDetails: {
//         ...paymentData,
//         screenshotName: req.file ? req.file.originalname : '',
//         screenshotPath: req.file ? req.file.path : ''
//       },
//       systemDetails: {
//         submissionDate: new Date().toLocaleString('en-IN', {
//           day: '2-digit',
//           month: '2-digit',
//           year: 'numeric',
//           hour: '2-digit',
//           minute: '2-digit'
//         }),
//         batchStart: "10th December 2025",
//         status: 'active'
//       }
//     });

//     const savedStudent = await newStudent.save();

//     res.status(201).json({
//       success: true,
//       message: 'Student registered successfully',
//       data: savedStudent,
//       registrationId: savedStudent.systemDetails.registrationId
//     });

//   } catch (error) {
//     console.error('Registration error:', error);

//     if (error.name === 'ValidationError') {
//       const errors = Object.values(error.errors).map(err => err.message);
//       return res.status(400).json({
//         success: false,
//         message: 'Validation error',
//         errors: errors
//       });
//     }

//     if (error.code === 11000) {
//       return res.status(400).json({
//         success: false,
//         message: 'Duplicate field value entered'
//       });
//     }

//     res.status(500).json({
//       success: false,
//       message: 'Server error during registration',
//       error: error.message
//     });
//   }
// });
router.post(
  "/register",
  upload.single("paymentScreenshot"),
  async (req, res) => {
    try {
      const {
        personalDetails,
        academicDetails,
        paymentDetails,
        systemDetails,
      } = req.body;

      const personalData =
        typeof personalDetails === "string"
          ? JSON.parse(personalDetails)
          : personalDetails;
      const academicData =
        typeof academicDetails === "string"
          ? JSON.parse(academicDetails)
          : academicDetails;
      const paymentData =
        typeof paymentDetails === "string"
          ? JSON.parse(paymentDetails)
          : paymentDetails;

      // Check duplicate transaction
      const existingTransaction = await Student.findOne({
        "paymentDetails.transactionId": paymentData.transactionId,
      });

      if (existingTransaction) {
        return res.status(400).json({
          success: false,
          message: "Transaction ID already exists",
        });
      }

      // Check duplicate email
      const existingEmail = await Student.findOne({
        "personalDetails.email": personalData.email,
      });

      if (existingEmail) {
        return res.status(400).json({
          success: false,
          message: "Email already registered",
        });
      }

      // ⬇️ Upload to Cloudinary
      let cloudinaryURL = null;

      if (req.file) {
        const uploadResult = await upload.bufferToCloudinary(req.file.buffer);
        cloudinaryURL = uploadResult.secure_url;
      }

      // Save student
      const newStudent = new Student({
        personalDetails: personalData,
        academicDetails: academicData,
        paymentDetails: {
          ...paymentData,
          paymentScreenshot: cloudinaryURL, // final Cloudinary URL
        },
        systemDetails: {
          submissionDate: new Date().toLocaleString("en-IN", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
          batchStart: "10th December 2025",
          status: "active",
        },
      });

      const savedStudent = await newStudent.save();

      res.status(201).json({
        success: true,
        message: "Student registered successfully",
        data: savedStudent,
        registrationId: savedStudent.systemDetails.registrationId,
      });
    } catch (error) {
      console.error("Registration error:", error);

      res.status(500).json({
        success: false,
        message: "Server error during registration",
        error: error.message,
      });
    }
  }
);

// @route   GET /api/students
// @desc    Get all students (with pagination)
router.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const students = await Student.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select("-__v");

    const total = await Student.countDocuments();

    res.json({
      success: true,
      data: students,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total: total,
      },
    });
  } catch (error) {
    console.error("Get students error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   GET /api/students/:id
// @desc    Get student by ID or registration ID
router.get("/:id", async (req, res) => {
  try {
    let student;

    // Check if it's a registration ID (starts with HT)
    if (req.params.id.startsWith("HT")) {
      student = await Student.findOne({
        "systemDetails.registrationId": req.params.id,
      });
    } else {
      student = await Student.findById(req.params.id);
    }

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    res.json({
      success: true,
      data: student,
    });
  } catch (error) {
    console.error("Get student error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   PUT /api/students/:id/payment-status
// @desc    Update payment status
router.put("/:id/payment-status", async (req, res) => {
  try {
    const { paymentStatus } = req.body;

    if (!["pending", "verified", "rejected"].includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status",
      });
    }

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      {
        "paymentDetails.paymentStatus": paymentStatus,
      },
      { new: true, runValidators: true }
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    res.json({
      success: true,
      message: "Payment status updated successfully",
      data: student,
    });
  } catch (error) {
    console.error("Update payment status error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

// @route   DELETE /api/students/:id
// @desc    Delete student
router.delete("/:id", async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    res.json({
      success: true,
      message: "Student deleted successfully",
    });
  } catch (error) {
    console.error("Delete student error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

module.exports = router;
