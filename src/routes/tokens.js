const express = require('express');
const router = express.Router();
const { TokenAllocationService } = require('../services/TokenAllocationService');

const tokenService = new TokenAllocationService();

router.post('/allocate', async (req, res) => {
  try {
    const {
      patientId,
      patientName,
      doctorId,
      slotTime,
      tokenType = 'WALK_IN',
      contactNumber,
      notes
    } = req.body;

    if (!patientId || !patientName || !doctorId || !slotTime) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: patientId, patientName, doctorId, slotTime'
      });
    }

    const result = await tokenService.allocateToken({
      patientId,
      patientName,
      doctorId,
      slotTime,
      tokenType,
      contactNumber,
      notes
    });

    if (result.success) {
      res.status(201).json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      details: error.message
    });
  }
});

router.get('/:tokenId', (req, res) => {
  try {
    const { tokenId } = req.params;
    const token = tokenService.tokens.get(tokenId);
    
    if (!token) {
      return res.status(404).json({
        success: false,
        error: 'Token not found'
      });
    }

    res.json({
      success: true,
      token: token.toJSON()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      details: error.message
    });
  }
});

router.put('/:tokenId/cancel', async (req, res) => {
  try {
    const { tokenId } = req.params;
    const { reason = '' } = req.body;

    const result = await tokenService.cancelToken(tokenId, reason);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    if (error.message === 'Token not found') {
      res.status(404).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: error.message
      });
    }
  }
});

router.put('/:tokenId/no-show', async (req, res) => {
  try {
    const { tokenId } = req.params;
    
    const result = await tokenService.markNoShow(tokenId);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    if (error.message === 'Token not found') {
      res.status(404).json({
        success: false,
        error: error.message
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        details: error.message
      });
    }
  }
});

router.put('/:tokenId/check-in', (req, res) => {
  try {
    const { tokenId } = req.params;
    const token = tokenService.tokens.get(tokenId);
    
    if (!token) {
      return res.status(404).json({
        success: false,
        error: 'Token not found'
      });
    }

    token.updateStatus('CHECKED_IN');

    res.json({
      success: true,
      message: 'Patient checked in successfully',
      token: token.toJSON()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      details: error.message
    });
  }
});

router.get('/patient/:patientId', (req, res) => {
  try {
    const { patientId } = req.params;
    
    const patientTokens = Array.from(tokenService.tokens.values())
      .filter(token => token.patientId === patientId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({
      success: true,
      tokens: patientTokens.map(token => token.toJSON()),
      count: patientTokens.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      details: error.message
    });
  }
});

module.exports = { router, tokenService };