import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Box,
    Typography,
    Paper,
    Grid,
    Card,
    CardContent,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    Alert,
    LinearProgress,
    Divider,
} from '@mui/material';
import {
    ArrowBack as ArrowBackIcon,
    TrendingUp as TrendingUpIcon,
    CheckCircle as CheckCircleIcon,
    Star as StarIcon,
} from '@mui/icons-material';
import { rfpAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ProposalComparison() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchComparison();
    }, [id]);

    const fetchComparison = async () => {
        try {
            setLoading(true);
            const response = await rfpAPI.compare(id);
            setData(response.data.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load comparison');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <LoadingSpinner message="AI is analyzing proposals..." />;
    if (error) return <Alert severity="error">{error}</Alert>;
    if (!data) return <Typography>No data available</Typography>;

    const { rfp, proposals, comparison } = data;
    const recommendedVendor = comparison.recommendation;

    return (
        <Box>
            <Button
                startIcon={<ArrowBackIcon />}
                onClick={() => navigate(`/rfp/${id}`)}
                sx={{ mb: 2 }}
            >
                Back to RFP
            </Button>

            <Typography variant="h4" sx={{ mb: 1, fontWeight: 700 }}>
                Proposal Comparison
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                {rfp.title}
            </Typography>

            {/* AI Recommendation */}
            <Paper
                sx={{
                    p: 3,
                    mb: 3,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <StarIcon />
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        AI Recommendation
                    </Typography>
                </Box>
                <Typography variant="h5" sx={{ mb: 2, fontWeight: 700 }}>
                    {recommendedVendor.vendorName}
                </Typography>
                <Typography variant="body1" sx={{ opacity: 0.95 }}>
                    {recommendedVendor.reasoning}
                </Typography>
            </Paper>

            {/* Scores */}
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                Overall Scores
            </Typography>
            <Grid container spacing={3} sx={{ mb: 4 }}>
                {comparison.scores.map((score) => {
                    const isRecommended = score.vendorId === recommendedVendor.vendorId;
                    return (
                        <Grid item xs={12} md={6} lg={4} key={score.vendorId}>
                            <Card
                                sx={{
                                    border: isRecommended ? 2 : 0,
                                    borderColor: 'success.main',
                                    position: 'relative',
                                }}
                            >
                                {isRecommended && (
                                    <Chip
                                        label="Recommended"
                                        color="success"
                                        size="small"
                                        icon={<CheckCircleIcon />}
                                        sx={{ position: 'absolute', top: 12, right: 12 }}
                                    />
                                )}
                                <CardContent>
                                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                                        {score.vendorName}
                                    </Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 2 }}>
                                        <Typography variant="h3" sx={{ fontWeight: 700, color: 'primary.main' }}>
                                            {score.score}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            / 100
                                        </Typography>
                                    </Box>
                                    <Box sx={{ mb: 1 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                            <Typography variant="caption">Price</Typography>
                                            <Typography variant="caption">{score.breakdown.price}/100</Typography>
                                        </Box>
                                        <LinearProgress
                                            variant="determinate"
                                            value={score.breakdown.price}
                                            sx={{ mb: 1 }}
                                        />
                                    </Box>
                                    <Box sx={{ mb: 1 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                            <Typography variant="caption">Delivery</Typography>
                                            <Typography variant="caption">{score.breakdown.delivery}/100</Typography>
                                        </Box>
                                        <LinearProgress
                                            variant="determinate"
                                            value={score.breakdown.delivery}
                                            sx={{ mb: 1 }}
                                        />
                                    </Box>
                                    <Box sx={{ mb: 1 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                            <Typography variant="caption">Terms</Typography>
                                            <Typography variant="caption">{score.breakdown.terms}/100</Typography>
                                        </Box>
                                        <LinearProgress
                                            variant="determinate"
                                            value={score.breakdown.terms}
                                            sx={{ mb: 1 }}
                                        />
                                    </Box>
                                    <Box>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                            <Typography variant="caption">Completeness</Typography>
                                            <Typography variant="caption">
                                                {score.breakdown.completeness}/100
                                            </Typography>
                                        </Box>
                                        <LinearProgress
                                            variant="determinate"
                                            value={score.breakdown.completeness}
                                        />
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    );
                })}
            </Grid>

            {/* Detailed Comparison Table */}
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                Detailed Comparison
            </Typography>
            <TableContainer component={Paper} sx={{ mb: 4 }}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ fontWeight: 600 }}>Vendor</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Total Price</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Delivery Time</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Payment Terms</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Warranty</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {proposals.map((proposal) => {
                            const isRecommended = proposal.vendorId === recommendedVendor.vendorId;
                            return (
                                <TableRow
                                    key={proposal.id}
                                    sx={{
                                        bgcolor: isRecommended ? 'success.light' : 'inherit',
                                        '& td': { fontWeight: isRecommended ? 600 : 400 },
                                    }}
                                >
                                    <TableCell>
                                        {proposal.vendor.name}
                                        {isRecommended && (
                                            <Chip
                                                label="Recommended"
                                                size="small"
                                                color="success"
                                                sx={{ ml: 1 }}
                                            />
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        {proposal.totalPrice
                                            ? `$${proposal.totalPrice.toLocaleString()}`
                                            : 'N/A'}
                                    </TableCell>
                                    <TableCell>{proposal.deliveryTime || 'N/A'}</TableCell>
                                    <TableCell>{proposal.parsedData?.paymentTerms || 'N/A'}</TableCell>
                                    <TableCell>{proposal.parsedData?.warranty || 'N/A'}</TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Pros and Cons */}
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                Pros & Cons
            </Typography>
            <Grid container spacing={3}>
                {comparison.prosAndCons.map((item) => (
                    <Grid item xs={12} md={6} key={item.vendorId}>
                        <Paper sx={{ p: 3 }}>
                            <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                                {item.vendorName}
                            </Typography>
                            <Divider sx={{ my: 2 }} />
                            <Typography variant="subtitle2" color="success.main" gutterBottom>
                                ✓ Pros
                            </Typography>
                            <Box component="ul" sx={{ pl: 2, mb: 2 }}>
                                {item.pros.map((pro, idx) => (
                                    <Typography component="li" variant="body2" key={idx}>
                                        {pro}
                                    </Typography>
                                ))}
                            </Box>
                            <Typography variant="subtitle2" color="error.main" gutterBottom>
                                ✗ Cons
                            </Typography>
                            <Box component="ul" sx={{ pl: 2 }}>
                                {item.cons.map((con, idx) => (
                                    <Typography component="li" variant="body2" key={idx}>
                                        {con}
                                    </Typography>
                                ))}
                            </Box>
                        </Paper>
                    </Grid>
                ))}
            </Grid>

            {/* AI Analysis */}
            <Paper sx={{ p: 3, mt: 3, bgcolor: '#f9fafb' }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                    AI Analysis
                </Typography>
                <Typography variant="body1" sx={{ whiteSpace: 'pre-line' }}>
                    {comparison.comparison}
                </Typography>
            </Paper>
        </Box>
    );
}
