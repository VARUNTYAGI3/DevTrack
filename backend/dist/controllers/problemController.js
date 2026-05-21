"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDashboardStats = exports.deleteProblem = exports.updateProblem = exports.getProblems = exports.createProblem = void 0;
const Problem_1 = __importDefault(require("../models/Problem"));
const Revision_1 = __importDefault(require("../models/Revision"));
const createProblem = async (req, res) => {
    try {
        const { name, platform, topic, difficulty, notes, revisionStatus, solvedAt } = req.body;
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ message: 'Unauthorized' });
            return;
        }
        if (!name || !platform || !topic || !difficulty) {
            res.status(400).json({ message: 'Please provide all required fields' });
            return;
        }
        const problemSolvedAt = solvedAt ? new Date(solvedAt) : new Date();
        const problem = await Problem_1.default.create({
            userId,
            name,
            platform,
            topic,
            difficulty,
            notes: notes || '',
            revisionStatus: revisionStatus || 'None',
            solvedAt: problemSolvedAt
        });
        // If marked for revision, automatically schedule a revision entry for 3 days from solved date (or today if solvedAt was in the past)
        if (revisionStatus === 'For Revision') {
            const scheduledDate = new Date(Math.max(problemSolvedAt.getTime(), Date.now()) + 3 * 24 * 60 * 60 * 1000);
            await Revision_1.default.create({
                userId,
                problemId: problem._id,
                scheduledDate,
                status: 'Pending',
                notes: 'Initial automatic scheduling'
            });
        }
        res.status(201).json(problem);
    }
    catch (error) {
        res.status(500).json({ message: error.message || 'Error creating problem' });
    }
};
exports.createProblem = createProblem;
const getProblems = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ message: 'Unauthorized' });
            return;
        }
        const { search, topic, difficulty, platform, revisionStatus } = req.query;
        const query = { userId };
        if (search) {
            query.name = { $regex: search, $options: 'i' };
        }
        if (topic) {
            query.topic = topic;
        }
        if (difficulty) {
            query.difficulty = difficulty;
        }
        if (platform) {
            query.platform = platform;
        }
        if (revisionStatus) {
            query.revisionStatus = revisionStatus;
        }
        // Sort by solvedAt descending
        const problems = await Problem_1.default.find(query).sort({ solvedAt: -1 });
        res.json(problems);
    }
    catch (error) {
        res.status(500).json({ message: error.message || 'Error fetching problems' });
    }
};
exports.getProblems = getProblems;
const updateProblem = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user?.id;
        const { name, platform, topic, difficulty, notes, revisionStatus, solvedAt } = req.body;
        if (!userId) {
            res.status(401).json({ message: 'Unauthorized' });
            return;
        }
        const problem = await Problem_1.default.findOne({ _id: id, userId });
        if (!problem) {
            res.status(404).json({ message: 'Problem not found' });
            return;
        }
        const oldRevisionStatus = problem.revisionStatus;
        if (name)
            problem.name = name;
        if (platform)
            problem.platform = platform;
        if (topic)
            problem.topic = topic;
        if (difficulty)
            problem.difficulty = difficulty;
        if (notes !== undefined)
            problem.notes = notes;
        if (revisionStatus)
            problem.revisionStatus = revisionStatus;
        if (solvedAt)
            problem.solvedAt = new Date(solvedAt);
        await problem.save();
        // Handle Revision Scheduling transitions
        if (revisionStatus === 'For Revision' && oldRevisionStatus !== 'For Revision') {
            // Check if there is already an active revision
            const existingRevision = await Revision_1.default.findOne({ problemId: problem._id, status: 'Pending' });
            if (!existingRevision) {
                await Revision_1.default.create({
                    userId,
                    problemId: problem._id,
                    scheduledDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
                    status: 'Pending',
                    notes: 'Marked for revision manually'
                });
            }
        }
        else if (revisionStatus === 'Revised') {
            // Complete any pending revisions
            await Revision_1.default.updateMany({ problemId: problem._id, status: 'Pending' }, { status: 'Completed' });
        }
        else if (revisionStatus === 'None') {
            // Remove any pending revisions if user removes it from revision cycle
            await Revision_1.default.deleteMany({ problemId: problem._id, status: 'Pending' });
        }
        res.json(problem);
    }
    catch (error) {
        res.status(500).json({ message: error.message || 'Error updating problem' });
    }
};
exports.updateProblem = updateProblem;
const deleteProblem = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ message: 'Unauthorized' });
            return;
        }
        const problem = await Problem_1.default.findOneAndDelete({ _id: id, userId });
        if (!problem) {
            res.status(404).json({ message: 'Problem not found' });
            return;
        }
        // Clean up related revision items
        await Revision_1.default.deleteMany({ problemId: id });
        res.json({ message: 'Problem and associated revisions deleted successfully' });
    }
    catch (error) {
        res.status(500).json({ message: error.message || 'Error deleting problem' });
    }
};
exports.deleteProblem = deleteProblem;
const getDashboardStats = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ message: 'Unauthorized' });
            return;
        }
        const problems = await Problem_1.default.find({ userId });
        // Total Count
        const totalSolved = problems.length;
        // Difficulty counts
        let easyCount = 0;
        let mediumCount = 0;
        let hardCount = 0;
        // Platform distribution
        const platformStats = {
            LeetCode: 0,
            CodeChef: 0,
            Codeforces: 0,
            GeeksforGeeks: 0
        };
        // Topic mastery
        const topicStats = {};
        // Get dates for heatmap and streak
        const dateMap = {};
        problems.forEach(p => {
            // Difficulty
            if (p.difficulty === 'Easy')
                easyCount++;
            else if (p.difficulty === 'Medium')
                mediumCount++;
            else if (p.difficulty === 'Hard')
                hardCount++;
            // Platform
            if (p.platform in platformStats) {
                platformStats[p.platform]++;
            }
            // Topic
            topicStats[p.topic] = (topicStats[p.topic] || 0) + 1;
            // Solved Date (Format YYYY-MM-DD in user's local day estimation, using UTC string chunking for simple consistency)
            const dateStr = p.solvedAt.toISOString().split('T')[0];
            dateMap[dateStr] = (dateMap[dateStr] || 0) + 1;
        });
        // Compute Streak
        // Get unique dates sorted descending
        const sortedDates = Object.keys(dateMap).sort((a, b) => b.localeCompare(a));
        let currentStreak = 0;
        if (sortedDates.length > 0) {
            const todayStr = new Date().toISOString().split('T')[0];
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];
            // Verify if they solved today or yesterday to continue active streak
            const mostRecentSolvedDate = sortedDates[0];
            if (mostRecentSolvedDate === todayStr || mostRecentSolvedDate === yesterdayStr) {
                currentStreak = 1;
                let testDate = new Date(mostRecentSolvedDate);
                for (let i = 1; i < sortedDates.length; i++) {
                    testDate.setDate(testDate.getDate() - 1);
                    const testDateStr = testDate.toISOString().split('T')[0];
                    if (sortedDates.includes(testDateStr)) {
                        currentStreak++;
                    }
                    else {
                        break;
                    }
                }
            }
        }
        // Weekly consistency (last 7 days counts)
        const weeklyConsistency = [];
        const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            const dayName = daysOfWeek[d.getDay()];
            weeklyConsistency.push({
                day: dayName,
                date: dateStr,
                count: dateMap[dateStr] || 0
            });
        }
        // Upcoming revisions count
        const upcomingRevisionsCount = await Revision_1.default.countDocuments({
            userId,
            status: 'Pending',
            scheduledDate: { $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) } // Next 7 days
        });
        // Heatmap data: return dates and counts
        const heatmapData = Object.entries(dateMap).map(([date, count]) => ({
            date,
            count
        }));
        res.json({
            totalSolved,
            difficultyDistribution: {
                easy: easyCount,
                medium: mediumCount,
                hard: hardCount
            },
            platformStats,
            topicStats,
            currentStreak,
            weeklyConsistency,
            upcomingRevisionsCount,
            heatmapData
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message || 'Error generating dashboard statistics' });
    }
};
exports.getDashboardStats = getDashboardStats;
