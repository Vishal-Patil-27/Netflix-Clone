
const express = require("express");
const mongoose = require("mongoose");
const Movie = require("../models/Movie");

const router = express.Router();

// GET ALL MOVIES
router.get("/", async (req, res, next) => {
    try {

        // ==================================
        // DATABASE DEBUGGING
        // ==================================

        console.log("\n========== MOVIE API DEBUG ==========");

        console.log(
            "Database Name:",
            mongoose.connection.name
        );

        console.log(
            "Collection Name:",
            Movie.collection.name
        );

        const totalMovies = await Movie.countDocuments({});

        const publishedMovies = await Movie.countDocuments({
            status: "published"
        });

        console.log("Total Movies:", totalMovies);

        console.log("Published Movies:", publishedMovies);


        // ==================================
        // QUERY FILTERS
        // ==================================

        const filter = {
            status: "published"
        };

        // Filter by genre
        if (req.query.genre) {
            filter.genres = req.query.genre;
        }

        // Filter by featured movies
        if (req.query.featured === "true") {
            filter.featured = true;
        }

        if (req.query.featured === "false") {
            filter.featured = false;
        }

        // Search movies by title
        if (req.query.search) {
            const escapedSearch = req.query.search.replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.title = {
                $regex: escapedSearch,
                $options: "i"
            };
        }


        // ==================================
        // FETCH MOVIES FROM MONGODB
        // ==================================

        const movies = await Movie.find(filter)
            .sort({ createdAt: -1 })
            .limit(100)
            .lean();


        // ==================================
        // API RESPONSE
        // ==================================

        console.log("Movies Fetched:", movies.length);

        console.log("========== DEBUG END ==========\n");

        return res.status(200).json({
            success: true,
            count: movies.length,
            data: movies
        });

    } catch (error) {

        console.error("Movie API Error:", error.message);

        next(error);
    }
});

module.exports = router;
