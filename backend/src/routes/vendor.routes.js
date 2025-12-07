import express from 'express';
import prisma from '../config/database.js';
import { z } from 'zod';

const router = express.Router();

// Validation schemas
const createVendorSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    phone: z.string().optional(),
    contactPerson: z.string().optional(),
    specialties: z.array(z.string()).optional(),
});

const updateVendorSchema = createVendorSchema.partial();

/**
 * POST /api/vendors
 * Create a new vendor
 */
router.post('/', async (req, res) => {
    try {
        const validatedData = createVendorSchema.parse(req.body);

        const vendor = await prisma.vendor.create({
            data: {
                ...validatedData,
                specialties: validatedData.specialties || [],
            },
        });

        res.status(201).json({
            success: true,
            message: 'Vendor created successfully',
            data: vendor,
        });
    } catch (error) {
        console.error('Error creating vendor:', error);

        if (error instanceof z.ZodError) {
            return res.status(400).json({
                success: false,
                message: 'Validation error',
                errors: error.errors,
            });
        }

        if (error.code === 'P2002') {
            return res.status(409).json({
                success: false,
                message: 'A vendor with this email already exists',
            });
        }

        res.status(500).json({
            success: false,
            message: 'Failed to create vendor',
        });
    }
});

/**
 * GET /api/vendors
 * Get all vendors
 */
router.get('/', async (req, res) => {
    try {
        const vendors = await prisma.vendor.findMany({
            orderBy: { name: 'asc' },
            include: {
                _count: {
                    select: { proposals: true },
                },
            },
        });

        res.json({
            success: true,
            data: vendors,
        });
    } catch (error) {
        console.error('Error fetching vendors:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch vendors',
        });
    }
});

/**
 * GET /api/vendors/:id
 * Get vendor details
 */
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const vendor = await prisma.vendor.findUnique({
            where: { id },
            include: {
                proposals: {
                    include: {
                        rfp: true,
                    },
                },
            },
        });

        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: 'Vendor not found',
            });
        }

        res.json({
            success: true,
            data: vendor,
        });
    } catch (error) {
        console.error('Error fetching vendor:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch vendor',
        });
    }
});

/**
 * PUT /api/vendors/:id
 * Update vendor
 */
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const validatedData = updateVendorSchema.parse(req.body);

        const vendor = await prisma.vendor.update({
            where: { id },
            data: validatedData,
        });

        res.json({
            success: true,
            message: 'Vendor updated successfully',
            data: vendor,
        });
    } catch (error) {
        console.error('Error updating vendor:', error);

        if (error instanceof z.ZodError) {
            return res.status(400).json({
                success: false,
                message: 'Validation error',
                errors: error.errors,
            });
        }

        if (error.code === 'P2025') {
            return res.status(404).json({
                success: false,
                message: 'Vendor not found',
            });
        }

        res.status(500).json({
            success: false,
            message: 'Failed to update vendor',
        });
    }
});

/**
 * DELETE /api/vendors/:id
 * Delete vendor
 */
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        await prisma.vendor.delete({
            where: { id },
        });

        res.json({
            success: true,
            message: 'Vendor deleted successfully',
        });
    } catch (error) {
        console.error('Error deleting vendor:', error);

        if (error.code === 'P2025') {
            return res.status(404).json({
                success: false,
                message: 'Vendor not found',
            });
        }

        res.status(500).json({
            success: false,
            message: 'Failed to delete vendor',
        });
    }
});

export default router;
