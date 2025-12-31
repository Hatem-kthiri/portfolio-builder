// ============================================
// 10. routes/admin.js - Routes admin
// ============================================
const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Portfolio = require("../models/Portfolio");
const { auth, isAdmin } = require("../Middlewares/auth");

// Toutes les routes admin nécessitent auth + isAdmin
router.use(auth, isAdmin);

// @route   GET /api/admin/users
// @desc    Liste de tous les utilisateurs
// @access  Private (Admin)
router.get("/users", async (req, res, next) => {
  try {
    const users = await User.find().select("-password").sort("-createdAt");

    res.json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/admin/analytics
// @desc    Statistiques globales
// @access  Private (Admin)
router.get("/analytics", async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalPortfolios = await Portfolio.countDocuments();
    const publishedPortfolios = await Portfolio.countDocuments({
      isPublished: true,
    });
    const totalViews = await Portfolio.aggregate([
      { $group: { _id: null, totalViews: { $sum: "$views" } } },
    ]);

    // Top portfolios par vues
    const topPortfolios = await Portfolio.find({ isPublished: true })
      .sort("-views")
      .limit(10)
      .populate("userId", "name username");

    res.json({
      success: true,
      analytics: {
        totalUsers,
        totalPortfolios,
        publishedPortfolios,
        totalViews: totalViews[0]?.totalViews || 0,
        topPortfolios,
      },
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/admin/user/:id
// @desc    Supprimer un utilisateur
// @access  Private (Admin)
router.delete("/user/:id", async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Utilisateur non trouvé",
      });
    }

    // Supprimer le portfolio associé
    await Portfolio.deleteOne({ userId: user._id });

    // Supprimer l'utilisateur
    await user.deleteOne();

    res.json({
      success: true,
      message: "Utilisateur supprimé",
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
