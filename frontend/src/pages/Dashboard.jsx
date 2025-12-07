import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Typography,
    Grid,
    Card,
    CardContent,
    CardActions,
    Button,
    Chip,
    Paper,
} from '@mui/material';
import {
    Add as AddIcon,
    Send as SendIcon,
    Assessment as AssessmentIcon,
    CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import { rfpAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { format } from 'date-fns';

export default function Dashboard() {
    const navigate = useNavigate();
    const [rfps, setRfps] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchRFPs();
    }, []);

    const fetchRFPs = async () => {
        try {
            setLoading(true);
            const response = await rfpAPI.getAll();
            setRfps(response.data.data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'draft':
                return 'default';
            case 'sent':
                return 'primary';
            case 'closed':
                return 'success';
            default:
                return 'default';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'sent':
                return <SendIcon fontSize="small" />;
            case 'closed':
                return <CheckCircleIcon fontSize="small" />;
            default:
                return null;
        }
    };

    if (loading) return <LoadingSpinner message="Loading RFPs..." />;

    return (
        <Box>
            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    Dashboard
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => navigate('/create-rfp')}
                    size="large"
                >
                    Create New RFP
                </Button>
            </Box>

            {/* Stats Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} sm={6} md={3}>
                    <Paper
                        sx={{
                            p: 3,
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            color: 'white',
                        }}
                    >
                        <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
                            {rfps.length}
                        </Typography>
                        <Typography variant="body2">Total RFPs</Typography>
                    </Paper>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <Paper sx={{ p: 3, bgcolor: '#f0f4ff' }}>
                        <Typography variant="h3" sx={{ fontWeight: 700, mb: 1, color: 'primary.main' }}>
                            {rfps.filter((r) => r.status === 'draft').length}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Draft
                        </Typography>
                    </Paper>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <Paper sx={{ p: 3, bgcolor: '#fff4e6' }}>
                        <Typography variant="h3" sx={{ fontWeight: 700, mb: 1, color: '#f59e0b' }}>
                            {rfps.filter((r) => r.status === 'sent').length}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Sent
                        </Typography>
                    </Paper>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <Paper sx={{ p: 3, bgcolor: '#f0fdf4' }}>
                        <Typography variant="h3" sx={{ fontWeight: 700, mb: 1, color: '#10b981' }}>
                            {rfps.filter((r) => r.status === 'closed').length}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Closed
                        </Typography>
                    </Paper>
                </Grid>
            </Grid>

            {/* RFP List */}
            <Typography variant="h5" sx={{ mb: 3, fontWeight: 600 }}>
                Recent RFPs
            </Typography>

            {rfps.length === 0 ? (
                <Paper sx={{ p: 6, textAlign: 'center' }}>
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                        No RFPs yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                        Create your first RFP to get started
                    </Typography>
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => navigate('/create-rfp')}
                    >
                        Create RFP
                    </Button>
                </Paper>
            ) : (
                <Grid container spacing={3}>
                    {rfps.map((rfp) => (
                        <Grid item xs={12} md={6} lg={4} key={rfp.id}>
                            <Card
                                sx={{
                                    height: '100%',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    transition: 'transform 0.2s, box-shadow 0.2s',
                                    '&:hover': {
                                        transform: 'translateY(-4px)',
                                        boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                                    },
                                }}
                            >
                                <CardContent sx={{ flexGrow: 1 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                        <Chip
                                            label={rfp.status}
                                            color={getStatusColor(rfp.status)}
                                            icon={getStatusIcon(rfp.status)}
                                            size="small"
                                        />
                                        <Typography variant="caption" color="text.secondary">
                                            {format(new Date(rfp.createdAt), 'MMM dd, yyyy')}
                                        </Typography>
                                    </Box>
                                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                                        {rfp.title}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                        {rfp.description.substring(0, 100)}
                                        {rfp.description.length > 100 ? '...' : ''}
                                    </Typography>
                                    <Box sx={{ display: 'flex', gap: 2 }}>
                                        <Typography variant="caption" color="text.secondary">
                                            📧 {rfp._count?.rfpVendors || 0} vendors
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            📝 {rfp._count?.proposals || 0} proposals
                                        </Typography>
                                    </Box>
                                </CardContent>
                                <CardActions sx={{ p: 2, pt: 0 }}>
                                    <Button size="small" onClick={() => navigate(`/rfp/${rfp.id}`)}>
                                        View Details
                                    </Button>
                                    {rfp._count?.proposals > 0 && (
                                        <Button
                                            size="small"
                                            startIcon={<AssessmentIcon />}
                                            onClick={() => navigate(`/rfp/${rfp.id}/compare`)}
                                        >
                                            Compare
                                        </Button>
                                    )}
                                </CardActions>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}
        </Box>
    );
}
