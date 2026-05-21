"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateRoadmap = void 0;
const generateRoadmap = async (req, res) => {
    try {
        const { targetCompany, monthsLeft, currentSkillLevel } = req.body;
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ message: 'Unauthorized' });
            return;
        }
        if (!targetCompany || !monthsLeft || !currentSkillLevel) {
            res.status(400).json({ message: 'Please provide targetCompany, monthsLeft, and currentSkillLevel' });
            return;
        }
        const prompt = `
You are an expert technical interview coach. Generate a personalized, highly structured developer preparation roadmap for a student aiming for a software engineering position at "${targetCompany}".
Details:
- Timeline: ${monthsLeft} months
- Current Skill Level: ${currentSkillLevel} (Beginner / Intermediate / Advanced)

Please format your response in clean Markdown with the following sections:
1. **Executive Summary**: Brief advice for cracking the interview at ${targetCompany}.
2. **Weekly DSA Roadmap**: A broken-down weekly plan for the next ${monthsLeft} months (group into weeks or phases, e.g., Month 1: Weeks 1-4, etc.) containing specific topics (like Arrays, Graphs, Dynamic Programming) to study.
3. **Suggested Practice Problems**: Specific standard problem topics and patterns (e.g., Two Pointer, Sliding Window, DFS/BFS) to focus on.
4. **Revision & Spaced Repetition Priorities**: Key points on what topics require constant revision.
5. **Interview Tips**: Interview-specific strategies for ${targetCompany} (e.g., system design requirements, behavioral questions, speed coding).

Be professional, specific, and concise. Avoid conversational intro/outro text. Write directly in Markdown.
`;
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            console.warn('GEMINI_API_KEY is not defined. Using high-quality mock roadmap generator.');
            const mockRoadmap = generateMockRoadmap(targetCompany, Number(monthsLeft), currentSkillLevel);
            res.json({ roadmap: mockRoadmap });
            return;
        }
        try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
            const apiResponse = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }]
                })
            });
            if (!apiResponse.ok) {
                throw new Error(`Gemini API returned status ${apiResponse.status}`);
            }
            const data = await apiResponse.json();
            const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!generatedText) {
                throw new Error('Invalid response structure from Gemini API');
            }
            res.json({ roadmap: generatedText });
        }
        catch (apiError) {
            console.error('Error calling Gemini API, falling back to mock generator:', apiError);
            const mockRoadmap = generateMockRoadmap(targetCompany, Number(monthsLeft), currentSkillLevel);
            res.json({ roadmap: mockRoadmap });
        }
    }
    catch (error) {
        res.status(500).json({ message: error.message || 'Error generating AI roadmap' });
    }
};
exports.generateRoadmap = generateRoadmap;
// High quality fallback generator to ensure premium app experience even without API keys configured
function generateMockRoadmap(company, months, level) {
    const isBeginner = level.toLowerCase() === 'beginner';
    const isAdvanced = level.toLowerCase() === 'advanced';
    return `# Personalized DSA Interview Roadmap for ${company}

*Tailored for **${level}** level prep over a **${months}-month** timeline.*

---

## 1. Executive Summary
To clear the engineering bar at **${company}**, you must demonstrate deep problem-solving skills, optimal complexity analysis, and strong coding structure. ${company} interviews heavily emphasize ${isAdvanced ? 'advanced data structures, system design, and optimization' : 'fundamental DSA efficiency, sliding window patterns, trees, and graphs'}.

---

## 2. Weekly DSA Roadmap (${months} Months Schedule)

### Month 1: Foundations & Linear Structures
*   **Week 1-2**: Array & String Manipulation (Two-pointer techniques, Sliding window, Prefix sum).
*   **Week 3-4**: Hashing, HashMaps, HashSets, and Linked Lists (Slow-fast pointers, Cycle detection).
*   *Difficulty Target*: 70% Easy, 30% Medium problems.

### Month 2: Hierarchical structures & Search
*   **Week 5-6**: Recursion & Backtracking (Subsets, Permutations, N-Queens).
*   **Week 7-8**: Trees & Graphs (Binary Trees, BST, DFS, BFS, Level Order Traversal).
*   *Difficulty Target*: 30% Easy, 60% Medium, 10% Hard problems.

${months > 2 ? `
### Month 3: Dynamic Programming & Advanced Concepts
*   **Week 9-10**: Heap / Priority Queue & Greedy Algorithms (Interval scheduling, Huffman coding).
*   **Week 11-12**: Dynamic Programming (1D & 2D Memoization vs. Tabulation, Knapsack, LCS).
*   *Difficulty Target*: 10% Easy, 70% Medium, 20% Hard problems.
` : ''}

${months > 3 ? `
### Month ${months}: Mock Interviews & Polish
*   **Week 13-14**: Advanced Graph algorithms (Dijkstra, MST, Union-Find).
*   **Week 15-16**: Timed mock interviews, company tag list revision, and speed runs.
*   *Difficulty Target*: 80% Medium, 20% Hard problems.
` : ''}

---

## 3. Suggested Practice Problems
Focus on these high-frequency patterns for **${company}**:
1.  **Sliding Window**: "Longest Substring Without Repeating Characters"
2.  **Two Pointers**: "Container With Most Water"
3.  **Trees/Graphs**: "Lowest Common Ancestor of a Binary Tree" and "Clone Graph"
4.  **Dynamic Programming**: "Longest Palindromic Substring" and "Edit Distance"

---

## 4. Revision & Spaced Repetition Priorities
*   **Active Recall**: Re-visit hard problems 3 days after solving, and then again at 10 days.
*   **Pattern Over Problems**: Focus on learning *how* to construct solutions, rather than memorizing them. Keep notes on edge cases for Heap and Tree queries.

---

## 5. Interview Tips for ${company}
*   **Think Aloud**: Always explain your approach *before* writing any code. Talk through the time and space complexity ($O(N)$ time, $O(1)$ space).
*   **Dry Run**: Test your code with custom edge cases (empty arrays, negative numbers, single element).
*   **Behavioral Prep**: Practice responding to behavioral prompts using the STAR method.
`;
}
