const express = require('express');
const multer = require('multer');
const testManagementController = require('../controllers/testManagementController');

const router = express.Router();
// Multer setup for temporary storage of uploaded CSVs
const upload = multer({ dest: '/tmp/uploads/' }); 

router.post('/settings', testManagementController.saveSettings);
router.get('/settings', testManagementController.getAllSettings);
router.get('/settings/:testType', testManagementController.getSettings);
router.post('/verify-phase', testManagementController.verifyAndFinalizePhase);
router.post('/cancel-phase', testManagementController.cancelPhase);
router.get('/master-results', testManagementController.getMasterResults);
router.get('/transparency-report/:testType', testManagementController.getTransparencyReport);
router.post('/upload-questions', upload.single('csvFile'), testManagementController.uploadQuestions);
router.get('/questions/:testType', testManagementController.getQuestions);
router.put('/questions/:id', testManagementController.updateQuestion);
router.delete('/questions/:id', testManagementController.deleteQuestion);
router.get('/live-data', testManagementController.getLiveTableData);
router.post('/live-data', testManagementController.updateLiveTableData);
router.post('/save-draft', testManagementController.saveDraft);
router.post('/publish-final-results', testManagementController.publishFinalResults);
module.exports = router;
