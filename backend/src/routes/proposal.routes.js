import express from 'express';
import prisma from '../config/database.js';
import { parseVendorResponse, compareProposals } from '../services/ai.service.js';
import { z } from 'zod';

const router = express.Router();

/**
 * GET /api/rfps/:id/proposals
 * Get all proposals for an RFP
 */
router.get('/:rfpId/proposals', async (req, res) => {
    try {
        const { rfpId } = req.params;

        const proposals = await prisma.proposal.findMany({
            where: { rfpId },
            include: {
                vendor: true,
                rfp: true,
            },
            orderBy: { receivedAt: 'desc' },
        });

        res.json({
            success: true,
            data: proposals,
        });
    } catch (error) {
        console.error('Error fetching proposals:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch proposals',
        });
    }
});

/**
 * GET /api/rfps/:id/compare
 * AI-powered proposal comparison
 */
router.get('/:rfpId/compare', async (req, res) => {
    try {
        const { rfpId } = req.params;

        // Get RFP details
        const rfp = await prisma.rFP.findUnique({
            where: { id: rfpId },
        });

        if (!rfp) {
            return res.status(404).json({
                success: false,
                message: 'RFP not found',
            });
        }

        // Get all proposals for this RFP
        const proposals = await prisma.proposal.findMany({
            where: { rfpId },
            include: {
                vendor: true,
            },
        });

        if (proposals.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No proposals found for this RFP',
            });
        }

        // Use AI to compare proposals
        const comparison = await compareProposals(rfp, proposals);

        // Update AI scores in database
        for (const score of comparison.scores) {
            await prisma.proposal.updateMany({
                where: {
                    rfpId,
                    vendorId: score.vendorId,
                },
                data: {
                    aiScore: score.score,
                },
            });
        }

        res.json({
            success: true,
            data: {
                rfp,
                proposals,
                comparison,
            },
        });
    } catch (error) {
        console.error('Error comparing proposals:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to compare proposals',
        });
    }
});

/**
 * POST /api/webhooks/email
 * Receive and parse vendor response emails
 * This endpoint will be called by email service webhooks (e.g., SendGrid Inbound Parse)
 */
router.post('/webhooks/email', async (req, res) => {
    try {
        // Extract email data (format depends on email service)
        // For demo purposes, expecting: { from, to, subject, text, rfpId, vendorId }
        const { from, subject, text, rfpId, vendorId } = req.body;

        if (!rfpId || !vendorId || !text) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: rfpId, vendorId, or email text',
            });
        }

        // Get vendor details
        const vendor = await prisma.vendor.findUnique({
            where: { id: vendorId },
        });

        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: 'Vendor not found',
            });
        }

        // Use AI to parse the vendor response
        const parsedData = await parseVendorResponse(text, vendor.name);

        // Create proposal in database
        const proposal = await prisma.proposal.create({
            data: {
                rfpId,
                vendorId,
                parsedData,
                totalPrice: parsedData.totalPrice,
                deliveryTime: parsedData.deliveryTime,
                terms: parsedData.paymentTerms,
                emailBody: text,
                status: 'received',
            },
            include: {
                vendor: true,
                rfp: true,
            },
        });

        res.status(201).json({
            success: true,
            message: 'Vendor response received and parsed successfully',
            data: proposal,
        });
    } catch (error) {
        console.error('Error processing vendor response:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to process vendor response',
        });
    }
});

/**
 * POST /api/proposals/simulate
 * Simulate receiving a vendor response (for demo purposes)
 */
router.post('/simulate', async (req, res) => {
    try {
        const { rfpId, vendorId, emailBody } = req.body;

        if (!rfpId || !vendorId || !emailBody) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: rfpId, vendorId, or emailBody',
            });
        }

        // Get vendor details
        const vendor = await prisma.vendor.findUnique({
            where: { id: vendorId },
        });

        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: 'Vendor not found',
            });
        }

        // Use AI to parse the vendor response
        const parsedData = await parseVendorResponse(emailBody, vendor.name);

        // Create proposal in database
        const proposal = await prisma.proposal.create({
            data: {
                rfpId,
                vendorId,
                parsedData,
                totalPrice: parsedData.totalPrice,
                deliveryTime: parsedData.deliveryTime,
                terms: parsedData.paymentTerms,
                emailBody,
                status: 'received',
            },
            include: {
                vendor: true,
                rfp: true,
            },
        });

        res.status(201).json({
            success: true,
            message: 'Vendor response simulated and parsed successfully',
            data: proposal,
        });
    } catch (error) {
        console.error('Error simulating vendor response:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to simulate vendor response',
        });
    }
});

export default router;
