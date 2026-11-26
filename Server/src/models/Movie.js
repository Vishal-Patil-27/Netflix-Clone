
const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true,
        trim: true
    },

    slug: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    description: {
        type: String,
        required: true
    },

    genres: [{
        type: String
    }],

    releaseYear: {
        type: Number
    },

    durationMinutes: {
        type: Number
    },

    posterUrl: {
        type: String
    },

    backdropUrl: {
        type: String
    },

    trailerUrl: {
        type: String
    },

    featured: {
        type: Boolean,
        default: false
    },

    status: {
        type: String,
        enum: ["draft", "published"],
        default: "draft"
    }

}, {
    timestamps: true
});

module.exports = mongoose.model("Movie", movieSchema);
