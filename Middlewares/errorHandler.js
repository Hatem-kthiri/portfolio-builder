// ============================================
// 7. middleware/errorHandler.js - Gestion d'erreurs
// ============================================
const errorHandler = (err, req, res, next) => {
  console.error("❌ Error:", err);

  // Erreur de validation Mongoose
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: "Erreur de validation",
      errors,
    });
  }

  // Erreur de duplication (clé unique)
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    return res.status(400).json({
      success: false,
      message: `Ce ${field} est déjà utilisé`,
    });
  }

  // Erreur JWT
  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({
      success: false,
      message: "Token invalide",
    });
  }

  // Erreur par défaut
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Erreur serveur",
  });
};

module.exports = errorHandler;
