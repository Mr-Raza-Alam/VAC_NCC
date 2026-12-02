const VacStudent = require('../models/VacStudent');
const InternalTestRecord = require('../models/InternalTestRecord');
const PracticalRecord = require('../models/PracticalRecord');
const ContinuousAssessment = require('../models/ContinuousAssessment');
const MasterRecord = require('../models/MasterRecord');
const Question = require('../models/Question');
const TestSettings = require('../models/TestSettings');
const SystemSettings = require('../models/SystemSettings');

exports.getStudentProfile = async (req, res) => {
    try {
        const student = await VacStudent.findById(req.user.id).select('-password');
        if (!student) {
            return res.status(404).json({ message: "Student not found" });
        }
        res.status(200).json(student);
    } catch (error) {
        res.status(500).json({ message: "Server error fetching profile" });
    }
};

exports.onboardStudent = async (req, res) => {
    try {
        const { gender, category, state, guardianContact, dob } = req.body;
        
        const student = await VacStudent.findById(req.user.id);
        if (!student) {
            return res.status(404).json({ message: "Student not found" });
        }

        student.gender = gender;
        student.category = category;
        student.state = state;
        student.guardianContact = guardianContact;
        student.dob = dob;
        student.isOnboarded = true;

        await student.save();

        res.status(200).json({ message: "Onboarding successful", student });
    } catch (error) {
        res.status(500).json({ message: "Server error during onboarding" });
    }
};

exports.getStudentDashboardScores = async (req, res) => {
    try {
        const studentId = req.user.id;

        // Fetch all related records for this specific student
        const internal1 = await InternalTestRecord.findOne({ student: studentId, testType: 'Int-1' });
        const internal2 = await InternalTestRecord.findOne({ student: studentId, testType: 'Int-2' });
        const internal3 = await InternalTestRecord.findOne({ student: studentId, testType: 'Int-3' });
        const practical = await PracticalRecord.findOne({ student: studentId });
        const ca = await ContinuousAssessment.findOne({ student: studentId });
        const master = await MasterRecord.findOne({ vac_rollNo: req.user.vac_rollNo });
        const sysSettings = await SystemSettings.findOne({ identifier: 'global' }).lean();

        let finalResultSummary = null;
        if (sysSettings && sysSettings.finalResultsPublished) {
            const cutoff = sysSettings.finalResultCutoff !== undefined ? sysSettings.finalResultCutoff : 20;
            const [allStudents, allInternals, allPracticals, allCas, currentStudent] = await Promise.all([
                VacStudent.find({}, '_id vac_rollNo').lean(),
                InternalTestRecord.find({ testType: { $in: ['Int-1', 'Int-2', 'Int-3'] } }).lean(),
                PracticalRecord.find({}).lean(),
                ContinuousAssessment.find({}).lean(),
                VacStudent.findById(studentId).select('hasSeenFinalResultPopup').lean()
            ]);

            const intMap = {};
            allInternals.forEach(r => {
                const sid = r.student.toString();
                if (!intMap[sid]) intMap[sid] = {};
                intMap[sid][r.testType] = r;
            });
            const pracMap = {};
            allPracticals.forEach(r => { pracMap[r.student.toString()] = r; });
            const caMap = {};
            allCas.forEach(r => { caMap[r.student.toString()] = r; });

            const computedList = allStudents.map(st => {
                const sid = st._id.toString();
                const iRecs = intMap[sid] || {};
                const s1 = (iRecs['Int-1'] && iRecs['Int-1'].attendance === 'P') ? (iRecs['Int-1'].score || 0) : 0;
                const s2 = (iRecs['Int-2'] && iRecs['Int-2'].attendance === 'P') ? (iRecs['Int-2'].score || 0) : 0;
                const s3 = (iRecs['Int-3'] && iRecs['Int-3'].attendance === 'P') ? (iRecs['Int-3'].score || 0) : 0;
                const top2 = [s1, s2, s3].sort((a, b) => b - a);
                const intScore = (top2[0] + top2[1]) / 2;
                const allInternalsSum = s1 + s2 + s3;

                const cRec = caMap[sid];
                const caScore = cRec ? (cRec.assignment || 0) + (cRec.attendance || 0) + (cRec.presentation || 0) : 0;
                const caAttendance = cRec ? (cRec.attendance || 0) : 0;

                const pRec = pracMap[sid];
                const pracScore = (pRec && pRec.attendance === 'P') ? (pRec.score || 0) : 0;

                const total = intScore + caScore + pracScore;
                return {
                    sid,
                    vac_rollNo: st.vac_rollNo || '',
                    intScore,
                    allInternalsSum,
                    caScore,
                    caAttendance,
                    pracScore,
                    total
                };
            });

            // Only qualified students (>= cutoff) are ranked for Topper / 1st Runner-Up / 2nd Runner-Up
            const qualifiedRanked = computedList
                .filter(item => item.total >= cutoff)
                .sort((a, b) => {
                    if (b.total !== a.total) return b.total - a.total;
                    if (b.allInternalsSum !== a.allInternalsSum) return b.allInternalsSum - a.allInternalsSum;
                    if (b.pracScore !== a.pracScore) return b.pracScore - a.pracScore;
                    if (b.caAttendance !== a.caAttendance) return b.caAttendance - a.caAttendance;
                    return a.vac_rollNo.localeCompare(b.vac_rollNo);
                });

            const myEntry = computedList.find(item => item.sid === studentId.toString());
            const rankIdx = qualifiedRanked.findIndex(item => item.sid === studentId.toString());
            const isQualified = myEntry ? myEntry.total >= cutoff : false;

            let category = 'Needs Improvement';
            if (isQualified) {
                if (rankIdx === 0) category = 'Topper';
                else if (rankIdx === 1) category = '1st Runner-Up';
                else if (rankIdx === 2) category = '2nd Runner-Up';
                else category = 'Qualified';
            }

            finalResultSummary = myEntry ? {
                intScore: myEntry.intScore,
                caScore: myEntry.caScore,
                pracScore: myEntry.pracScore,
                total: myEntry.total,
                cutoff,
                status: isQualified ? 'Qualified' : 'Needs Improvement',
                category,
                rank: rankIdx >= 0 ? rankIdx + 1 : null,
                hasSeenPopup: !!(currentStudent && currentStudent.hasSeenFinalResultPopup)
            } : null;
        }

        // Structure the response based on the dashboard tabs we designed
        const dashboardData = {
            online_test: {
                internal1: internal1 ? { score: internal1.score, isSubmitted: internal1.isSubmitted } : null,
                internal2: internal2 ? { score: internal2.score, isSubmitted: internal2.isSubmitted } : null,
                internal3: internal3 ? { score: internal3.score, isSubmitted: internal3.isSubmitted } : null
            },
            practical_test: {
                score: practical ? practical.score : 'N/A'
            },
            continuous_assessment: {
                attendance: ca ? ca.attendance : 'N/A',
                assessment: ca ? ca.assignment : 'N/A',
                presentation: ca ? ca.presentation : 'N/A'
            },
            finalResult: master ? {
                totalMarks: master.totalMarks,
                grade: master.finalGrade,
                result: master.result
            } : null,
            finalResultSummary
        };

        res.status(200).json(dashboardData);
    } catch (error) {
        console.error("Dashboard Fetch Error:", error);
        res.status(500).json({ message: "Server error fetching scores" });
    }
};

exports.fetchQuestions = async (req, res) => {
    try {
        const { testType } = req.params;
        const studentId = req.user.id;
        const testTypeMap = { 'internal_1': 'Int-1', 'internal_2': 'Int-2', 'internal_3': 'Int-3' };
        const tType = testTypeMap[testType] || testType;

        const settings = await TestSettings.findOne({ testType: tType });
        if (!settings || !settings.isActive) {
            return res.status(403).json({ message: "Test is not active" });
        }

        // Prevent student from re-accessing questions if already submitted/penalized
        const existingRecord = await InternalTestRecord.findOne({ student: studentId, testType: tType });
        if (existingRecord && existingRecord.isSubmitted) {
            return res.status(403).json({ message: "You have already completed and submitted this test." });
        }
        
        const questions = await Question.find({ testType: tType }).select('-correctOption -correctAnswer');
        res.status(200).json(questions);
    } catch (error) {
        console.error("Fetch Questions Error:", error);
        res.status(500).json({ message: "Error fetching questions" });
    }
};

exports.submitTest = async (req, res) => {
    try {
        const { testType } = req.params;
        const { answers } = req.body; 
        const studentId = req.user.id;

        const testTypeMap = { 'internal_1': 'Int-1', 'internal_2': 'Int-2', 'internal_3': 'Int-3' };
        const tType = testTypeMap[testType] || testType;

        const settings = await TestSettings.findOne({ testType: tType });
        if (!settings || !settings.isActive) {
            return res.status(403).json({ message: "Test is not active or closed" });
        }

        // Idempotency: Protect existing submitted score against duplicate / retry overwrites
        const existingRecord = await InternalTestRecord.findOne({ student: studentId, testType: tType });
        if (existingRecord && existingRecord.isSubmitted) {
            return res.status(200).json({ 
                message: "Test already submitted successfully", 
                score: existingRecord.score 
            });
        }

        let score = 0;
        const savedAnswers = {};
        const marksPerQuestion = Number(settings.marksPerQuestion) || 1;
        
        // High-concurrency optimization: fetch all questions in ONE single query instead of N individual queries
        const allQuestions = await Question.find({ testType: tType }).lean();
        const questionMap = new Map(allQuestions.map(q => [q._id.toString(), q]));

        for (const ans of (answers || [])) {
            if (!ans || !ans.questionId) continue;
            savedAnswers[ans.questionId] = ans.selectedOption;
            const question = questionMap.get(String(ans.questionId));
            // Support both correctAnswer and correctOption based on schema evolution
            if (question && (question.correctAnswer === ans.selectedOption || question.correctOption === ans.selectedOption)) {
                score += marksPerQuestion;
            }
        }

        await InternalTestRecord.findOneAndUpdate(
            { student: studentId, testType: tType },
            { 
                score: score,
                answers: savedAnswers,
                attendance: 'P', // Mark present if they took the test
                isSubmitted: true
            },
            { upsert: true, new: true }
        );

        res.status(200).json({ message: "Test submitted successfully", score });
    } catch (error) {
        console.error("Submit Test Error:", error);
        res.status(500).json({ message: "Error submitting test" });
    }
};

exports.getTestResultDetails = async (req, res) => {
    try {
        const studentId = req.user.id;
        const testType = req.params.testType; 

        const testTypeMap = { internal_1: 'Int-1', internal_2: 'Int-2', internal_3: 'Int-3' };
        const mappedType = testTypeMap[testType] || testType;
        const settings = await TestSettings.findOne({ testType: mappedType });

        if (!settings || (!settings.isFinalized && settings.resultsVisibility !== 'ON')) {
            return res.status(403).json({ message: "Results are not yet published for this test." });
        }

        let record = await InternalTestRecord.findOne({ student: studentId, testType: mappedType });
        let isAbsent = false;

        if (!record) {
            if (settings.isFinalized || settings.resultsVisibility === 'ON') {
                isAbsent = true;
                record = {
                    score: 0,
                    updatedAt: settings.updatedAt || new Date(),
                    answers: new Map()
                };
            } else {
                return res.status(404).json({ message: "No test record found." });
            }
        }

        const questions = await Question.find({ testType: mappedType }).sort({ createdAt: 1 });

        const resultDetails = questions.map((q, idx) => {
            const qIdStr = q._id.toString();
            const studentAns = record.answers && record.answers.get(qIdStr) ? record.answers.get(qIdStr) : 'Not Answered';
            const isCorrect = studentAns === q.correctAnswer;
            return {
                questionNo: `Q${idx + 1}`,
                questionText: q.questionText,
                studentAnswer: studentAns,
                correctAnswer: q.correctAnswer,
                isCorrect
            };
        });

        const student = await VacStudent.findById(studentId).select('name vac_rollNo department');

        res.status(200).json({
            studentDetails: {
                name: student.name,
                rollNo: student.vac_rollNo,
                department: student.department || 'N/A'
            },
            testDetails: {
                testType: mappedType,
                score: record.score,
                total: questions.length * (settings.marksPerQuestion || 1),
                submittedAt: record.updatedAt,
                isAbsent: isAbsent
            },
            resultDetails
        });

    } catch (err) {
        console.error("Result Details Error:", err);
        res.status(500).json({ message: "Server error fetching result details." });
    }
};

exports.markFinalPopupSeen = async (req, res) => {
    try {
        await VacStudent.findByIdAndUpdate(req.user.id, { $set: { hasSeenFinalResultPopup: true } });
        res.status(200).json({ message: "Popup marked as seen." });
    } catch (err) {
        res.status(500).json({ message: "Server error updating popup status." });
    }
};
