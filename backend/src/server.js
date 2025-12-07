import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import rfpRoutes from './routes/rfp.routes.js';
import vendorRoutes from './routes/vendor.routes.js';
import proposalRoutes from './routes/proposal.routes.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        service: 'RFP Management System API',
    });
});

// API Routes
app.use('/api/rfps', rfpRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/rfps', proposalRoutes); // Proposal routes are nested under /api/rfps/:id/proposals
app.use('/api/proposals', proposalRoutes); // For simulate endpoint

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Endpoint not found',
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    });
});

// Start server
app.listen(PORT, () => {
    console.log('');
    console.log('🚀 ========================================');
    console.log(`🚀 RFP Management System API`);
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`🚀 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log('🚀 ========================================');
    console.log('');
    console.log('📋 Available endpoints:');
    console.log(`   GET    /health`);
    console.log(`   POST   /api/rfps`);
    console.log(`   GET    /api/rfps`);
    console.log(`   GET    /api/rfps/:id`);
    console.log(`   POST   /api/rfps/:id/send`);
    console.log(`   GET    /api/rfps/:id/proposals`);
    console.log(`   GET    /api/rfps/:id/compare`);
    console.log(`   POST   /api/vendors`);
    console.log(`   GET    /api/vendors`);
    console.log(`   PUT    /api/vendors/:id`);
    console.log(`   DELETE /api/vendors/:id`);
    console.log(`   POST   /api/proposals/simulate`);
    console.log(`   POST   /api/webhooks/email`);
    console.log('');
});

export default app;
