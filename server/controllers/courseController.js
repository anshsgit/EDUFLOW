const { Course } = require('../models/course');
const { Section } = require('../models/section');
const { Lesson } = require('../models/lesson');
const { Quiz } = require('../models/quiz');
const mongoose = require('mongoose');
const { z } = require('zod');

const getAllCourses = async (req, res) => {
    try {
        const courses = await Course.find({});
        res.status(200).json({ courses });

    } catch (error) {
        console.log("Error while getting all the courses: ", error);
        res.status(500).json({ error: error.message });
    }
}

const getCourse = async (req, res) => {
    try {
        const courseId = req.params.id;
        const course = await Course.findById(courseId)
            .populate({
                path: "sections",
                populate: {
                    path: "lessons"
                }
            })
            .populate("instructor"); // Good to have instructor details too
        res.status(200).json(course);

    } catch (error) {
        console.log("Error in getting a course: ", error);
        res.status(500).json({ error: error.message });
    }

}

// 1. Define Validation Schemas
const courseSchema = z.object({
    title: z.string().min(3).max(100),
    description: z.string().optional(),
    category: z.string().min(2),
    coverImage: z.string().optional(),
    price: z.number().min(0)
});

const sectionSchema = z.object({
    title: z.string().min(2).max(100)
});

const lessonSchema = z.object({
    title: z.string().min(2).max(100),
    videoUrl: z.string().url({ message: "Invalid video URL" }).optional(),
    description: z.string().optional(),
    duration: z.number().min(1).optional(),
    isFreePreview: z.boolean().default(false)
});

// 2. Updated Controller Functions
const createCourse = async (req, res) => {
    // Validate request body
    // NOTE: When using FormData, numbers might come as strings, so we might need preprocessing or let Zod coerce if configured (but safeParse might fail on strings if expecting numbers). 
    // We'll manually parse price if needed or update schema. For now assuming simple parsing.

    let { title, description, category, price } = req.body;
    console.log("createCourse req.body:", req.body);
    console.log("createCourse req.file:", req.file);

    // Parse price if it's a string
    if (typeof price === 'string') {
        const parsedPrice = parseFloat(price);
        price = isNaN(parsedPrice) ? 0 : parsedPrice;
    } else if (price === undefined || price === null) {
        price = 0;
    }

    let coverImage = "https://placehold.co/600x400"; // Default placeholder
    if (req.file) {
        // Construct URL for the uploaded file
        // Assuming server runs on localhost:3000 or similar. In production valid URL construction might be needed.
        // For local dev: http://localhost:3000/uploads/filename
        coverImage = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    } else {
        // If no file, maybe they sent a URL string? Or it's required.
        // For legacy support or if user sends URL string in body (if implementing that option)
        if (req.body.coverImage) coverImage = req.body.coverImage;
    }

    const validationData = { title, description, category, coverImage, price };

    const result = courseSchema.safeParse(validationData);
    if (!result.success) {
        console.log("Validation Error:", result.error.errors);
        return res.status(400).json({ error: result.error.errors });
    }

    const instructor = req.user._id;

    try {
        const newCourse = new Course({
            title,
            description,
            category,
            coverImage: result.data.coverImage,
            price: result.data.price,
            instructor
        });

        await newCourse.save();
        console.log("DEBUG: Course created successfully. ID:", newCourse._id);
        res.status(200).json({ message: "Course created successfully.", course: newCourse });
    } catch (error) {
        console.log("Error in creating the course: ", error.message);
        res.status(500).json({ error: error.message });
    }
};

const createSection = async (req, res) => {
    console.log("DEBUG: createSection called");
    console.log("DEBUG: validate body", req.body);
    const result = sectionSchema.safeParse(req.body);
    if (!result.success) {
        console.log("DEBUG: Section validation failed", result.error.errors);
        return res.status(400).json({ error: result.error.errors });
    }

    const { title } = result.data;
    const { courseId } = req.params;
    console.log("DEBUG: createSection courseId:", courseId);

    try {
        const newSection = new Section({ title });
        const savedSection = await newSection.save();
        console.log("DEBUG: Section saved:", savedSection._id);

        const updatedCourse = await Course.findByIdAndUpdate(
            courseId,
            { $addToSet: { sections: savedSection._id } },
            { new: true }
        );

        if (!updatedCourse) {
            console.log("DEBUG: Course not found with ID:", courseId);
            return res.status(404).json({ error: "Course not found" });
        }

        console.log("DEBUG: Course updated with section");
        res.status(200).json({ message: "Section created successfully.", section: savedSection });
    } catch (error) {
        console.log("Error while creating the section: ", error.message);
        res.status(500).json({ error: "Internal server error" });
    }
};

const createLesson = async (req, res) => {
    console.log("createLesson req.body:", req.body);
    console.log("createLesson req.file:", req.file);

    // Pre-process body for Zod (forms send strings)
    if (req.body.duration && typeof req.body.duration === 'string') {
        req.body.duration = parseFloat(req.body.duration);
    }
    if (req.body.isFreePreview === 'true') req.body.isFreePreview = true;
    if (req.body.isFreePreview === 'false') req.body.isFreePreview = false;

    const result = lessonSchema.safeParse(req.body);
    if (!result.success) {
        console.log("Lesson Validation Error:", result.error.errors);
        return res.status(400).json({ error: result.error.errors });
    }

    let { title, videoUrl, description, duration, isFreePreview } = result.data;
    const { sectionId } = req.params;

    // If file is uploaded, set videoUrl.
    // Note: Zod schema makes videoUrl optional, so it might be undefined in result.data
    if (req.file) {
        videoUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    }

    if (!videoUrl) {
        return res.status(400).json({ error: "Video is required (either file upload or URL)" });
    }

    try {
        const newLesson = new Lesson({
            title,
            videoUrl,
            description,
            duration,
            isFreePreview
        });

        const savedLesson = await newLesson.save();
        const updatedSection = await Section.findByIdAndUpdate(
            sectionId,
            { $addToSet: { lessons: savedLesson._id } },
            { new: true }
        );

        if (!updatedSection) {
            return res.status(404).json({ error: "Section not found" });
        }

        res.status(200).json({ message: "Lesson created successfully.", lesson: savedLesson });
    } catch (error) {
        console.log("Error while creating the lesson: ", error.message);
        res.status(500).json({ error: "Internal server error" });
    }
};

module.exports = { getAllCourses, getCourse, createCourse, createSection, createLesson }