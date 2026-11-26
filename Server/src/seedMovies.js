
require("dotenv").config();

const mongoose = require("mongoose");

const connectDB = require("./config/db");
const Movie = require("./models/Movie");

const movies = [

    {
        title: "3 Idiots",
        slug: "3-idiots",
        description: "Three engineering students navigate friendship, college life and career pressure.",
        genres: ["Comedy", "Drama"],
        releaseYear: 2009,
        durationMinutes: 170,
        featured: true,
        status: "published"
    },

    {
        title: "Ramayan",
        slug: "ramayan",
        description: "An epic story of Lord Rama, his journey and the battle against evil.",
        genres: ["Adventure", "Drama"],
        posterUrl: "/Client/Assets/Images/Home Poster/01. Ramayan Poster.jpg",
        featured: true,
        status: "published"
    },

    {
        title: "Baahubali 2",
        slug: "baahubali-2",
        description: "The epic continuation of the battle for the kingdom of Mahishmati.",
        genres: ["Action", "Drama"],
        releaseYear: 2017,
        posterUrl: "/Client/Assets/Images/Home Poster/02. Bahubali2 Poster.jpeg",
        featured: true,
        status: "published"
    },

    {
        title: "Chhaava",
        slug: "chhaava",
        description: "A historical drama based on the life of Chhatrapati Sambhaji Maharaj.",
        genres: ["Action", "History"],
        releaseYear: 2025,
        posterUrl: "/Client/Assets/Images/Home Poster/03. Chava Poster.jpeg",
        featured: true,
        status: "published"
    },

    {
        title: "Pushpa 2",
        slug: "pushpa-2",
        description: "Pushpa continues his journey through power, rivalry and ambition.",
        genres: ["Action", "Drama"],
        releaseYear: 2024,
        posterUrl: "/Client/Assets/Images/Home Poster/04. Pushpa2 Poster.jpeg",
        featured: true,
        status: "published"
    },

    {
        title: "KGF",
        slug: "kgf",
        description: "A man rises through a dangerous world of power and gold mines.",
        genres: ["Action", "Crime"],
        releaseYear: 2018,
        posterUrl: "/Client/Assets/Images/Home Poster/05. KGF Poster.jpg",
        featured: true,
        status: "published"
    },

    {
        title: "Bhaag Milkha Bhaag",
        slug: "bhaag-milkha-bhaag",
        description: "The inspirational journey of Indian athlete Milkha Singh.",
        genres: ["Biography", "Drama"],
        releaseYear: 2013,
        posterUrl: "/Client/Assets/Images/Home Poster/06. BhagmilkaBhag poster.jpeg",
        featured: false,
        status: "published"
    },

    {
        title: "Sultan",
        slug: "sultan",
        description: "A wrestler attempts to rebuild his career and personal life.",
        genres: ["Sports", "Drama"],
        releaseYear: 2016,
        posterUrl: "/Client/Assets/Images/Home Poster/07. Sultan Poster.jpeg",
        featured: false,
        status: "published"
    },

    {
        title: "Tholi Prema",
        slug: "tholi-prema",
        description: "A romantic drama exploring love, relationships and personal growth.",
        genres: ["Romance", "Drama"],
        releaseYear: 2018,
        posterUrl: "/Client/Assets/Images/Home Poster/08. Tholi Prema.jpg",
        featured: false,
        status: "published"
    },

    {
        title: "Brahmastra",
        slug: "brahmastra",
        description: "A fantasy adventure involving powerful ancient weapons.",
        genres: ["Fantasy", "Adventure"],
        releaseYear: 2022,
        posterUrl: "/Client/Assets/Images/Home Poster/09. Bramhastra Poster.jpeg",
        featured: false,
        status: "published"
    },

    {
        title: "Tanhaji",
        slug: "tanhaji",
        description: "A historical action drama about the warrior Tanhaji Malusare.",
        genres: ["Action", "History"],
        releaseYear: 2020,
        posterUrl: "/Client/Assets/Images/Home Poster/10. Tanaji Poster.jpeg",
        featured: false,
        status: "published"
    }

];

const seedMovies = async () => {

    try {

        await connectDB();

        console.log("\n========== MOVIE SEED START ==========\n");

        for (const movie of movies) {

            await Movie.updateOne(
                { slug: movie.slug },
                { $set: movie },
                {
                    upsert: true,
                    runValidators: true
                }
            );

            console.log("Saved:", movie.title);

        }

        const totalMovies =
            await Movie.countDocuments({});

        const publishedMovies =
            await Movie.countDocuments({
                status: "published"
            });

        console.log("\n========== SEED COMPLETE ==========");

        console.log("Total Movies:", totalMovies);

        console.log("Published Movies:", publishedMovies);

        console.log("\nAll movies saved successfully!");

    } catch (error) {

        console.error("Seed Error:", error.message);

        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();

    }

};

seedMovies();
