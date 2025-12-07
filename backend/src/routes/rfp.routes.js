import express from 'express';
import prisma from '../config/database.js';
import { parseRFPFromNaturalLanguage } from '../services/ai.service.js';
import { z } from 'zod';

const router = express.Router();

// Validation schemas
const createRFPSchema = z.object({
    description: z.string().min(10, 'Description must be at least 10 characters'),
});

/**
 * POST /api/rfps
 * Create a new RFP from natural language description
 */
router.post('/', async (req, res) => {
    try {
        const { description } = createRFPSchema.parse(req.body);

        // Use AI to parse the natural language description
        const parsedData = await parseRFPFromNaturalLanguage(description);

        // Create RFP in database
        const rfp = await prisma.rFP.create({
            data: {
                title: parsedData.title,
                description: description,
                requirements: parsedData,
                budget: parsedData.budget,
                deadline: parsedData.deadline ? new Date(parsedData.deadline) : null,
                status: 'draft',
            },
        });

        res.status(201).json({
            success: true,
            message: 'RFP created successfully',
            data: rfp,
        });
    } catch (error) {
        console.error('Error creating RFP:', error);

        if (error instanceof z.ZodError) {
            return res.status(400).json({
                success: false,
                message: 'Validation error',
                errors: error.errors,
            });
        }

        res.status(500).json({
            success: false,
            message: error.message || 'Failed to create RFP',
        });
    }
});

/**
 * GET /api/rfps
 * Get all RFPs
 */
router.get('/', async (req, res) => {
    try {
        const rfps = await prisma.rFP.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                _count: {
                    select: { proposals: true, rfpVendors: true },
                },
            },
        });

        res.json({
            success: true,
            data: rfps,
        });
    } catch (error) {
        console.error('Error fetching RFPs:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch RFPs',
        });
    }
});

/**
 * GET /api/rfps/:id
 * Get RFP details with proposals
 */
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const rfp = await prisma.rFP.findUnique({
            where: { id },
            include: {
                proposals: {
                    include: {
                        vendor: true,
                    },
                },
                rfpVendors: {
                    include: {
                        vendor: true,
                    },
                },
            },
        });

        if (!rfp) {
            return res.status(404).json({
                success: false,
                message: 'RFP not found',
            });
        }

        res.json({
            success: true,
            data: rfp,
        });
    } catch (error) {
        console.error('Error fetching RFP:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch RFP',
        });
    }
});

/**
 * POST /api/rfps/:id/send
 * Send RFP to selected vendors
 */
router.post('/:id/send', async (req, res) => {
    try {
        const { id } = req.params;
        const { vendorIds } = req.body;

        if (!vendorIds || !Array.isArray(vendorIds) || vendorIds.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide at least one vendor ID',
            });
        }

        // Get RFP details
        const rfp = await prisma.rFP.findUnique({
            where: { id },
        });

        if (!rfp) {
            return res.status(404).json({
                success: false,
                message: 'RFP not found',
            });
        }

        // Get vendor details
        const vendors = await prisma.vendor.findMany({
            where: {
                id: { in: vendorIds },
            },
        });

        if (vendors.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No vendors found',
            });
        }

        // Send emails
        const { sendRFPToVendors } = await import('../services/email.service.js');
        const emailResults = await sendRFPToVendors(rfp, vendors);

        // Record which vendors received the RFP
        const rfpVendorRecords = vendors.map(vendor => ({
            rfpId: id,
            vendorId: vendor.id,
        }));

        await prisma.rFPVendor.createMany({
            data: rfpVendorRecords,
            skipDuplicates: true,
        });

        // Update RFP status
        await prisma.rFP.update({
            where: { id },
            data: { status: 'sent' },
        });

        res.json({
            success: true,
            message: `RFP sent to ${emailResults.totalSent} vendor(s)`,
            data: emailResults,
        });
    } catch (error) {
        console.error('Error sending RFP:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to send RFP',
        });
    }
});

export default router;
