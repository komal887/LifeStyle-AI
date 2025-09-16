const mongoose = require("mongoose");

const userProfileSchema = new mongoose.Schema({
  // ================== Personal Info ==================

  firstName: {
    type: String,
    required: [true, "First name is required"],
    trim: true,
    minlength: [2, "First name must be at least 2 characters long"],
    maxlength: [50, "First name cannot exceed 50 characters"],
    match: [/^[A-Za-z]+$/, "First name should contain only letters"]
  },

  lastName: {
    type: String,
    required: [true, "Last name is required"],
    trim: true,
    minlength: [2, "Last name must be at least 2 characters long"],
    maxlength: [50, "Last name cannot exceed 50 characters"],
    match: [/^[A-Za-z]+$/, "Last name should contain only letters"]
  },

  email: {
    type: String,
    required: [true, "Email is required"],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"]
  },

  phone: {
  type: Number,
  required: [true, "Phone number is required"],
  validate: {
    validator: function(value) {
      return /^[0-9]{10,15}$/.test(String(value)); // 10-15 digits only
    },
    message: "Enter a valid phone number (10–15 digits)"
  }
},


  dob: {
  type: Date,
  required: [true, "Date of Birth is required"],
  validate: {
    validator: function(value) {
      // Calculate age
      const today = new Date();
      const age = today.getFullYear() - value.getFullYear();
      const m = today.getMonth() - value.getMonth();

      // Adjust if birthday hasn't occurred yet this year
      const exactAge = (m < 0 || (m === 0 && today.getDate() < value.getDate())) 
                        ? age - 1 
                        : age;

      return exactAge >= 18;
    },
    message: "User must be at least 18 years old"
  }
},


  gender: {
    type: String,
    required: [true, "Gender is required"],
    enum: {
      values: ["male", "female", "other"],
      message: "{VALUE} is not a valid gender"
    }
  },

  
  // ✅ New field for profile photo
  photo: {
    type: String, // store the file path (or URL if using cloud storage)
    default: "/uploads/default.png"
  },

  // ================== Medical Info ==================
  bloodType: {
    type: String,
    enum: {
      values: ["a+", "a-", "b+", "b-", "o+", "o-", "ab+", "ab-"],
      message: "{VALUE} is not a valid blood type"
    },
    lowercase: true,
    trim: true
  },

  height: {
    type: Number,
    min: [30, "Height must be at least 30 cm"],
    max: [300, "Height must be less than 300 cm"]
  },

  weight: {
    type: Number,
    min: [2, "Weight must be at least 2 kg"],
    max: [500, "Weight must be less than 500 kg"]
  },

  allergies: {
    type: String,
    trim: true,
    maxlength: [500, "Allergies description too long"]
  },

  medications: {
    type: String,
    trim: true,
    maxlength: [500, "Medications description too long"]
  },

  // ================== Emergency Contact ==================
  ecFullName: {
    type: String,
    required: [true, "Emergency contact name is required"],
    trim: true,
    minlength: [2, "Emergency contact name must be at least 2 characters"],
    maxlength: [100, "Emergency contact name cannot exceed 100 characters"]
  },

  ecRelationship: {
    type: String,
    required: [true, "Emergency contact relationship is required"],
    enum: {
      values: ["spouse", "parent", "child", "sibling", "friend", "other"],
      message: "{VALUE} is not a valid relationship"
    }
  },

 ecPhone: {
  type: Number,
  required: [true, "Emergency contact phone is required"],
  validate: {
    validator: function(value) {
      return /^[0-9]{10,15}$/.test(String(value));
    },
    message: "Enter a valid emergency contact phone number"
  }
},


  // ================== Preferences ==================
  dataSharing: { type: Boolean, default: false },
  medicationAlerts: { type: Boolean, default: false },
  healthTips: { type: Boolean, default: true }
}, {
  timestamps: true // adds createdAt & updatedAt
});

module.exports = mongoose.model("UserProfile", userProfileSchema);
