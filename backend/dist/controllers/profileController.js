"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateProfile = exports.getProfile = void 0;
const User_1 = __importDefault(require("../models/User"));
const Problem_1 = __importDefault(require("../models/Problem"));
const getProfile = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ message: 'Unauthorized' });
            return;
        }
        const user = await User_1.default.findById(userId).select('-password');
        if (!user) {
            res.status(404).json({ message: 'User not found' });
            return;
        }
        const problems = await Problem_1.default.find({ userId });
        // Dynamic calculations for strongest and weakest topic
        const topicStats = {};
        const revisionStats = {};
        problems.forEach(p => {
            if (!topicStats[p.topic]) {
                topicStats[p.topic] = { total: 0, easy: 0, medium: 0, hard: 0 };
            }
            topicStats[p.topic].total++;
            if (p.difficulty === 'Easy')
                topicStats[p.topic].easy++;
            else if (p.difficulty === 'Medium')
                topicStats[p.topic].medium++;
            else if (p.difficulty === 'Hard')
                topicStats[p.topic].hard++;
            if (p.revisionStatus === 'For Revision') {
                revisionStats[p.topic] = (revisionStats[p.topic] || 0) + 1;
            }
        });
        let strongestTopic = 'N/A';
        let maxSolved = 0;
        Object.entries(topicStats).forEach(([topic, stats]) => {
            if (stats.total > maxSolved) {
                maxSolved = stats.total;
                strongestTopic = topic;
            }
        });
        // Weakest topic: highest ratio of pending revisions or a topic with low solved count if multiple topics exist
        let weakestTopic = 'N/A';
        let maxRevisions = -1;
        Object.entries(revisionStats).forEach(([topic, count]) => {
            if (count > maxRevisions) {
                maxRevisions = count;
                weakestTopic = topic;
            }
        });
        // Fallback if no revisions but solved problems exist: the topic with the lowest solve count
        if (weakestTopic === 'N/A' && Object.keys(topicStats).length > 0) {
            let minSolved = Infinity;
            Object.entries(topicStats).forEach(([topic, stats]) => {
                // Only select as weakest if it's not also the strongest (or if it's the only one)
                if (stats.total < minSolved && (topic !== strongestTopic || Object.keys(topicStats).length === 1)) {
                    minSolved = stats.total;
                    weakestTopic = topic;
                }
            });
        }
        // Streaks (similar to dashboard)
        const dateMap = {};
        problems.forEach(p => {
            const dateStr = p.solvedAt.toISOString().split('T')[0];
            dateMap[dateStr] = true;
        });
        const sortedDates = Object.keys(dateMap).sort((a, b) => b.localeCompare(a));
        let activeStreak = 0;
        if (sortedDates.length > 0) {
            const todayStr = new Date().toISOString().split('T')[0];
            const yesterdayStr = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
            if (sortedDates[0] === todayStr || sortedDates[0] === yesterdayStr) {
                activeStreak = 1;
                let testDate = new Date(sortedDates[0]);
                for (let i = 1; i < sortedDates.length; i++) {
                    testDate.setDate(testDate.getDate() - 1);
                    const testDateStr = testDate.toISOString().split('T')[0];
                    if (sortedDates.includes(testDateStr)) {
                        activeStreak++;
                    }
                    else {
                        break;
                    }
                }
            }
        }
        res.json({
            username: user.username,
            email: user.email,
            contestRating: user.profile.contestRating,
            strongestTopic: strongestTopic !== 'N/A' ? strongestTopic : user.profile.strongestTopic,
            weakestTopic: weakestTopic !== 'N/A' ? weakestTopic : user.profile.weakestTopic,
            activeStreak,
            totalSolved: problems.length
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message || 'Error fetching user profile' });
    }
};
exports.getProfile = getProfile;
const updateProfile = async (req, res) => {
    try {
        const userId = req.user?.id;
        const { contestRating, strongestTopic, weakestTopic } = req.body;
        if (!userId) {
            res.status(401).json({ message: 'Unauthorized' });
            return;
        }
        const user = await User_1.default.findById(userId);
        if (!user) {
            res.status(404).json({ message: 'User not found' });
            return;
        }
        if (contestRating !== undefined) {
            user.profile.contestRating = Number(contestRating);
        }
        if (strongestTopic) {
            user.profile.strongestTopic = strongestTopic;
        }
        if (weakestTopic) {
            user.profile.weakestTopic = weakestTopic;
        }
        await user.save();
        res.json({
            message: 'Profile updated successfully',
            profile: user.profile
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message || 'Error updating user profile' });
    }
};
exports.updateProfile = updateProfile;
