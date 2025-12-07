import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Typography,
    Paper,
    TextField,
    Button,
    Card,
    CardContent,
    Grid,
    Chip,
    Alert,
    CircularProgress,
} from '@mui/material';
import {
    Send as SendIcon,
    AutoAwesome as AutoAwesomeIcon,
    CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import { rfpAPI } from '../services/api';

export default function CreateRFP() {
    const navigate = useNavigate();
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [parsedRFP, setParsedRFP] = useState(null);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!description.trim()) return;

        try {
            setLoading(true);
            setError(null);
            const response = await rfpAPI.create({ description });
            setParsedRFP(response.data.data);
            setSuccess(true);

            // Redirect to RFP details after 2 seconds
            setTimeout(() => {
                navigate(`/rfp/${response.data.data.id}`);
            }, 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create RFP');
        } finally {
            setLoading(false);
        }
    };

    const examplePrompt = `I need to procure laptops and monitors for our new office. Budget is $50,000 total. Need delivery within 30 days. We need 20 laptops with 16GB RAM and 15 monitors 27-inch. Payment terms should be net 30, and we need at least 1 year warranty.`;

    return (
        <Box>
            <Typography variant="h4" sx={{ mb: 1, fontWeight: 700 }}>
                Create New RFP
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                Describe your procurement needs in natural language, and AI will create a structured RFP
            </Typography>

            <Grid container spacing={3}>
                <Grid item xs={12} lg={6}>
                    <Paper sx={{ p: 3 }}>
                        <Box component="form" onSubmit={handleSubmit}>
                            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <AutoAwesomeIcon color="primary" />
                                Describe Your Requirements
                            </Typography>

                            <TextField
                                fullWidth
                                multiline
                                rows={12}
                                placeholder={examplePrompt}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                disabled={loading || success}
                                sx={{ mb: 2 }}
                            />

                            {error && (
                                <Alert severity="error" sx={{ mb: 2 }}>
                                    {error}
                                </Alert>
                            )}

                            {success && (
                                <Alert severity="success" sx={{ mb: 2 }} icon={<CheckCircleIcon />}>
                                    RFP created successfully! Redirecting...
                                </Alert>
                            )}

                            <Button
                                type="submit"
                                variant="contained"
                                size="large"
                                fullWidth
                                disabled={loading || !description.trim() || success}
                                startIcon={loading ? <CircularProgress size={20} /> : <SendIcon />}
                            >
                                {loading ? 'Creating RFP with AI...' : 'Create RFP'}
                            </Button>
                        </Box>
                    </Paper>
                </Grid>

                <Grid item xs={12} lg={6}>
                    {parsedRFP ? (
                        <Card sx={{ bgcolor: '#f0f4ff' }}>
                            <CardContent>
                                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <CheckCircleIcon color="success" />
                                    AI-Generated RFP
                                </Typography>

                                <Box sx={{ mt: 3 }}>
                                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                        Title
                                    </Typography>
                                    <Typography variant="body1" sx={{ mb: 2, fontWeight: 600 }}>
                                        {parsedRFP.title}
                                    </Typography>

                                    {parsedRFP.requirements?.items && parsedRFP.requirements.items.length > 0 && (
                                        <>
                                            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                                Items
                                            </Typography>
                                            <Box sx={{ mb: 2 }}>
                                                {parsedRFP.requirements.items.map((item, idx) => (
                                                    <Chip
                                                        key={idx}
                                                        label={`${item.quantity}x ${item.name}`}
                                                        sx={{ mr: 1, mb: 1 }}
                                                    />
                                                ))}
                                            </Box>
                                        </>
                                    )}

                                    {parsedRFP.budget && (
                                        <>
                                            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                                Budget
                                            </Typography>
                                            <Typography variant="body1" sx={{ mb: 2 }}>
                                                ${parsedRFP.budget.toLocaleString()}
                                            </Typography>
                                        </>
                                    )}

                                    {parsedRFP.requirements?.deadline && (
                                        <>
                                            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                                Deadline
                                            </Typography>
                                            <Typography variant="body1" sx={{ mb: 2 }}>
                                                {parsedRFP.requirements.deadline}
                                            </Typography>
                                        </>
                                    )}

                                    {parsedRFP.requirements?.paymentTerms && (
                                        <>
                                            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                                Payment Terms
                                            </Typography>
                                            <Typography variant="body1" sx={{ mb: 2 }}>
                                                {parsedRFP.requirements.paymentTerms}
                                            </Typography>
                                        </>
                                    )}

                                    {parsedRFP.requirements?.warrantyRequirements && (
                                        <>
                                            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                                Warranty
                                            </Typography>
                                            <Typography variant="body1" sx={{ mb: 2 }}>
                                                {parsedRFP.requirements.warrantyRequirements}
                                            </Typography>
                                        </>
                                    )}
                                </Box>
                            </CardContent>
                        </Card>
                    ) : (
                        <Paper sx={{ p: 4, textAlign: 'center', bgcolor: '#f9fafb' }}>
                            <AutoAwesomeIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                            <Typography variant="h6" color="text.secondary" gutterBottom>
                                AI-Powered RFP Creation
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Enter your requirements and our AI will automatically extract:
                            </Typography>
                            <Box sx={{ mt: 2, textAlign: 'left', maxWidth: 300, mx: 'auto' }}>
                                <Typography variant="body2" color="text.secondary">
                                    ✓ Items and quantities
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    ✓ Budget and timeline
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    ✓ Payment terms
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    ✓ Warranty requirements
                                </Typography>
                            </Box>
                        </Paper>
                    )}
                </Grid>
            </Grid>
        </Box>
    );
}
