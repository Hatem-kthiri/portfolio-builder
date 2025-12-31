// ============================================
// 5. models/Portfolio.js - Modèle portfolio
// ============================================
const mongoose = require("mongoose");

const portfolioSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
    },
    templateId: {
      type: String,
      enum: ["minimal", "creative", "professional", "modern"],
      default: "minimal",
    },
    personalInfo: {
      fullName: { type: String, default: "" },
      title: { type: String, default: "" },
      bio: { type: String, default: "" },
      profileImage: { type: String, default: "" },
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
      location: { type: String, default: "" },
    },
    skills: [
      {
        name: { type: String, required: true },
        level: { type: Number, min: 1, max: 5, default: 3 },
        category: { type: String, default: "General" },
      },
    ],
    projects: [
      {
        title: { type: String, required: true },
        description: { type: String, default: "" },
        image: { type: String, default: "" },
        technologies: [String],
        liveUrl: { type: String, default: "" },
        githubUrl: { type: String, default: "" },
        featured: { type: Boolean, default: false },
        order: { type: Number, default: 0 },
      },
    ],
    experience: [
      {
        company: { type: String, required: true },
        position: { type: String, required: true },
        startDate: { type: Date, required: true },
        endDate: { type: Date },
        description: { type: String, default: "" },
        current: { type: Boolean, default: false },
      },
    ],
    education: [
      {
        institution: { type: String, required: true },
        degree: { type: String, required: true },
        field: { type: String, default: "" },
        graduationYear: { type: Number },
      },
    ],
    socialLinks: {
      github: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      twitter: { type: String, default: "" },
      website: { type: String, default: "" },
      custom: [
        {
          name: String,
          url: String,
        },
      ],
    },
    customization: {
      primaryColor: { type: String, default: "#3b82f6" },
      secondaryColor: { type: String, default: "#1e293b" },
      font: { type: String, default: "Inter" },
      layout: { type: String, default: "default" },
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    views: {
      type: Number,
      default: 0,
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Index pour recherche rapide
portfolioSchema.index({ username: 1 });
portfolioSchema.index({ userId: 1 });

module.exports = mongoose.model("Portfolio", portfolioSchema);
