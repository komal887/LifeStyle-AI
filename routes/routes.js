const express = require("express");
const router = express.Router();
const UserProfile = require("../models/UserProfile");

// ================= Dashboard =================
router.get("/dashboard", async (req, res) => {
  try {
    const profileId = req.query.profileId || req.session.currentProfileId;
    let profile = null;

    if (profileId) {
      profile = await UserProfile.findById(profileId);
    }

    res.render("dashboard", {
      brandName: "Lifestyle AI",
      brandSubtitle: "Your Personal Assistant",
      messages: [],
      quickActions: [],
      profile,
      success_msg: req.flash("success_msg"),
      error_msg: req.flash("error_msg")
    });
  } catch (err) {
    console.error(err);
    req.flash("error_msg", ["Server error while fetching dashboard"]);
    return res.redirect("/profile");
  }
});

// ================= Create Profile =================
router.get("/profile", (req, res) => {
  res.render("UserProfile", {
    formData: {},
    errors: {},
    success_msg: req.flash("success_msg"),
    error_msg: req.flash("error_msg")
  });
});

router.post("/profile", async (req, res) => {
  try {
    const profile = new UserProfile(req.body);
    await profile.save();

    // Store in session for editing later
    req.session.currentProfileId = profile._id;

    req.flash("success_msg", "Profile saved successfully!");
    return res.redirect(`/dashboard?profileId=${profile._id}`);
  } catch (err) {
    if (err.name === "ValidationError") {
      const errors = {};
      for (let field in err.errors) errors[field] = err.errors[field].message;

      return res.render("UserProfile", {
        formData: req.body,
        errors,
        error_msg: ["Please fix the highlighted errors"],
        success_msg: []
      });
    }

    console.error(err);
    req.flash("error_msg", "Something went wrong. Please try again.");
    return res.redirect("/profile");
  }
});

// ================= Edit Profile =================
router.get("/myprofile", async (req, res) => {
  try {
    let profile = null;

    if (req.session.currentProfileId) {
      profile = await UserProfile.findById(req.session.currentProfileId);
    }

    // fallback to latest profile if session not set
    if (!profile) {
      profile = await UserProfile.findOne().sort({ _id: -1 });
      if (profile) req.session.currentProfileId = profile._id;
    }

    if (!profile) {
      req.flash("error_msg", "No profile found to edit.");
      return res.redirect("/profile");
    }

    // 👇 render myprofile.ejs (not UserProfile.ejs)
    res.render("myprofile", {
      formData: profile,
      success_msg: req.flash("success_msg"),
      error_msg: req.flash("error_msg")
    });
  } catch (err) {
    console.error(err);
    req.flash("error_msg", "Error fetching profile");
    return res.redirect("/dashboard");
  }
});

router.post("/myprofile", async (req, res) => {
  try {
    const profileId = req.body._id || req.session.currentProfileId;
    if (!profileId) {
      req.flash("error_msg", "No profile found to update");
      return res.redirect("/dashboard");
    }

    const updatedProfile = await UserProfile.findByIdAndUpdate(
      profileId,
      {
        ...req.body,
        dataSharing: !!req.body.dataSharing,
        medicationAlerts: !!req.body.medicationAlerts,
        healthTips: !!req.body.healthTips
      },
      { new: true, runValidators: true }
    );

    if (!updatedProfile) {
      req.flash("error_msg", "Profile not found");
      return res.redirect("/dashboard");
    }

    req.flash("success_msg", "Profile updated successfully!");
    return res.redirect("/dashboard"); // ✅ you said dashboard won’t show anything, so no need for ?profileId
  } catch (err) {
    if (err.name === "ValidationError") {
      const errors = {};
      for (let field in err.errors) errors[field] = err.errors[field].message;

      // 👇 render myprofile.ejs with errors
      return res.render("myprofile", {
        formData: req.body,
        errors,
        success_msg: [],
        error_msg: ["Please fix the highlighted errors"]
      });
    }

    console.error(err);
    req.flash("error_msg", "Error updating profile");
    return res.redirect("/dashboard");
  }
});



module.exports = router;
