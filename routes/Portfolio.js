// ============================================
// 9. routes/portfolio.js - Routes portfolio
// ============================================
const express = require("express");
const router = express.Router();
const Portfolio = require("../models/Portfolio");
const { auth } = require("../Middlewares/auth");
const { upload } = require("../config/cloudinary");

// @route   GET /api/portfolio/:username
// @desc    Obtenir un portfolio public
// @access  Public
router.get("/:username", async (req, res, next) => {
  try {
    const portfolio = await Portfolio.findOne({
      username: req.params.username,
      isPublished: true,
    }).populate("userId", "name username");

    if (!portfolio) {
      return res.status(404).json({
        success: false,
        message: "Portfolio non trouvé",
      });
    }

    // Incrémenter les vues
    portfolio.views += 1;
    await portfolio.save();

    res.json({
      success: true,
      portfolio,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/portfolio/my/data
// @desc    Obtenir son propre portfolio
// @access  Private
router.get("/my/data", auth, async (req, res, next) => {
  try {
    const portfolio = await Portfolio.findOne({ userId: req.userId });

    if (!portfolio) {
      return res.status(404).json({
        success: false,
        message: "Portfolio non trouvé",
      });
    }

    res.json({
      success: true,
      portfolio,
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/portfolio/:id
// @desc    Modifier son portfolio
// @access  Private
router.put("/:id", auth, async (req, res, next) => {
  try {
    let portfolio = await Portfolio.findOne({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!portfolio) {
      return res.status(404).json({
        success: false,
        message: "Portfolio non trouvé",
      });
    }

    // Mettre à jour les données
    const allowedUpdates = [
      "templateId",
      "personalInfo",
      "skills",
      "projects",
      "experience",
      "education",
      "socialLinks",
      "customization",
      "isPublished",
    ];

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        portfolio[field] = req.body[field];
      }
    });

    portfolio.lastUpdated = Date.now();
    await portfolio.save();

    res.json({
      success: true,
      message: "Portfolio mis à jour",
      portfolio,
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/portfolio/upload
// @desc    Upload d'image
// @access  Private
router.post("/upload", auth, upload.single("image"), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Aucune image fournie",
      });
    }

    res.json({
      success: true,
      imageUrl: req.file.path,
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/portfolio/:id
// @desc    Supprimer son portfolio (réinitialiser)
// @access  Private
router.delete("/:id", auth, async (req, res, next) => {
  try {
    const portfolio = await Portfolio.findOne({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!portfolio) {
      return res.status(404).json({
        success: false,
        message: "Portfolio non trouvé",
      });
    }

    // Réinitialiser au lieu de supprimer
    portfolio.personalInfo = {};
    portfolio.skills = [];
    portfolio.projects = [];
    portfolio.experience = [];
    portfolio.education = [];
    portfolio.socialLinks = {};
    portfolio.isPublished = false;
    await portfolio.save();

    res.json({
      success: true,
      message: "Portfolio réinitialisé",
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
