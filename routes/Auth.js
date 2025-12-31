// ============================================
// 8. routes/auth.js - Routes d'authentification
// ============================================
const express = require("express");
const router = express.Router();

const jwt = require("jsonwebtoken");
const { auth } = require("../Middlewares/auth");
const User = require("../models/User");
const Portfolio = require("../models/Portfolio");

// @route   POST /api/auth/register
// @desc    Créer un compte
// @access  Public
router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, username } = req.body;

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email ou username déjà utilisé",
      });
    }

    // Créer l'utilisateur
    const user = await User.create({
      name,
      email,
      password,
      username,
    });

    // Créer un portfolio vide pour l'utilisateur
    await Portfolio.create({
      userId: user._id,
      username: user.username,
    });

    // Générer le token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "30d",
    });

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        username: user.username,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/auth/login
// @desc    Se connecter
// @access  Public
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Trouver l'utilisateur avec le mot de passe
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Email ou mot de passe incorrect",
      });
    }

    // Vérifier le mot de passe
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Email ou mot de passe incorrect",
      });
    }

    // Mettre à jour lastLogin
    user.lastLogin = Date.now();
    await user.save();

    // Générer le token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "30d",
    });

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        username: user.username,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/auth/me
// @desc    Obtenir l'utilisateur connecté
// @access  Private
router.get("/me", auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        username: user.username,
        role: user.role,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
