import express from "express";
import {
    getAllSleep,
    getLatestSleep,
    saveSleep,
} from "../controllers/sleepController";

const router = express.Router();

/**
 * Sleep routes
 * POST   /api/sleep/save   - Save a sleep record
 * GET    /api/sleep/latest - Get latest sleep record
 * GET    /api/sleep/all    - Get all sleep records
 */

router.post("/save", saveSleep);
router.get("/latest", getLatestSleep);
router.get("/all", getAllSleep);

export default router;
