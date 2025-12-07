import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Box,
    Typography,
    Paper,
    Grid,
    Chip,
    Button,
    Card,
    CardContent,
    Checkbox,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    Alert,
    Divider,
} from '@mui/material';
import {
    Send as SendIcon,
    Assessment as AssessmentIcon,
    ArrowBack as ArrowBackIcon,
    Email as EmailIcon,
} from '@mui/icons-material';
import { rfpAPI, vendorAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { format } from 'date-fns';

export default function RFPDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [rfp, setRfp] = useState(null);
    const [vendors, setVendors] = useState([]);
    const [selectedVendors, setSelectedVendors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [rfpResponse, vendorsResponse] = await Promise.all([
                rfpAPI.getById(id),
                vendorAPI.getAll(),
            ]);
            setRfp(rfpResponse.data.data);
            setVendors(vendorsResponse.data.data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSendRFP = async () => {
        if (selectedVendors.length === 0) {
            setError('Please select at least one vendor');
            return;
        }

        try {
            setSending(true);
            setError(null);
            const response = await rfpAPI.send(id, selectedVendors);
            setSuccess(response.data.message);
            // Refresh RFP data
            const rfpResponse = await rfpAPI.getById(id);
            setRfp(rfpResponse.data.data);
            setSelectedVendors([]);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to send RFP');
        } finally {
            setSending(false);
        }
    };

    const handleVendorToggle = (vendorId) => {
        setSelectedVendors((prev) =>
            prev.includes(vendorId)
                ? prev.filter((id) => id !== vendorId)
                : [...prev, vendorId]
        );
    };

    if (loading) return <LoadingSpinner message="Loading RFP details..." />;
    if (!rfp) return <Typography>RFP not found</Typography>;

    const requirements = rfp.requirements || {};

    return (
        <Box>
            <Button
                startIcon={<ArrowBackIcon />}
                onClick={() => navigate('/dashboard')}
                sx={{ mb: 2 }}
            >
                Back to Dashboard
            </Button>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {rfp.title}
                </Typography>
                <Chip label={rfp.status} color={rfp.status === 'sent' ? 'primary' : 'default'} />
            </Box>

            <Grid container spacing={3}>
                {/* RFP Details */}
                <Grid item xs={12} lg={8}>
                    <Paper sx={{ p: 3, mb: 3 }}>
                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                            Description
                        </Typography>
                        <Typography variant="body1" color="text.secondary" paragraph>
                            {rfp.description}
                        </Typography>

                        {requirements.items && requirements.items.length > 0 && (
                            <>
                                <Divider sx={{ my: 2 }} />
                                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                                    Required Items
                                </Typography>
                                <Grid container spacing={2}>
                                    {requirements.items.map((item, idx) => (
                                        <Grid item xs={12} sm={6} key={idx}>
                                            <Card variant="outlined">
                                                <CardContent>
                                                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                                                        {item.name}
                                                    </Typography>
                                                    <Typography variant="body2" color="text.secondary">
                                                        Quantity: {item.quantity}
                                                    </Typography>
                                                    {item.specifications && (
                                                        <Typography variant="body2" color="text.secondary">
                                                            {item.specifications}
                                                        </Typography>
                                                    )}
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                    ))}
                                </Grid>
                            </>
                        )}

                        <Divider sx={{ my: 2 }} />
                        <Grid container spacing={2}>
                            {rfp.budget && (
                                <Grid item xs={12} sm={6}>
                                    <Typography variant="subtitle2" color="text.secondary">
                                        Budget
                                    </Typography>
                                    <Typography variant="h6">${rfp.budget.toLocaleString()}</Typography>
                                </Grid>
                            )}
                            {requirements.deadline && (
                                <Grid item xs={12} sm={6}>
                                    <Typography variant="subtitle2" color="text.secondary">
                                        Deadline
                                    </Typography>
                                    <Typography variant="h6">{requirements.deadline}</Typography>
                                </Grid>
                            )}
                            {requirements.paymentTerms && (
                                <Grid item xs={12} sm={6}>
                                    <Typography variant="subtitle2" color="text.secondary">
                                        Payment Terms
                                    </Typography>
                                    <Typography variant="body1">{requirements.paymentTerms}</Typography>
                                </Grid>
                            )}
                            {requirements.warrantyRequirements && (
                                <Grid item xs={12} sm={6}>
                                    <Typography variant="subtitle2" color="text.secondary">
                                        Warranty
                                    </Typography>
                                    <Typography variant="body1">{requirements.warrantyRequirements}</Typography>
                                </Grid>
                            )}
                        </Grid>
                    </Paper>

                    {/* Proposals */}
                    {rfp.proposals && rfp.proposals.length > 0 && (
                        <Paper sx={{ p: 3 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                    Received Proposals ({rfp.proposals.length})
                                </Typography>
                                <Button
                                    variant="contained"
                                    startIcon={<AssessmentIcon />}
                                    onClick={() => navigate(`/rfp/${id}/compare`)}
                                >
                                    Compare Proposals
                                </Button>
                            </Box>
                            <List>
                                {rfp.proposals.map((proposal) => (
                                    <ListItem key={proposal.id} divider>
                                        <ListItemText
                                            primary={proposal.vendor.name}
                                            secondary={
                                                <>
                                                    {proposal.totalPrice && `Price: $${proposal.totalPrice.toLocaleString()}`}
                                                    {proposal.deliveryTime && ` • Delivery: ${proposal.deliveryTime}`}
                                                    {` • Received: ${format(new Date(proposal.receivedAt), 'MMM dd, yyyy')}`}
                                                </>
                                            }
                                        />
                                    </ListItem>
                                ))}
                            </List>
                        </Paper>
                    )}
                </Grid>

                {/* Vendor Selection */}
                <Grid item xs={12} lg={4}>
                    <Paper sx={{ p: 3 }}>
                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                            Send to Vendors
                        </Typography>

                        {error && (
                            <Alert severity="error" sx={{ mb: 2 }}>
                                {error}
                            </Alert>
                        )}

                        {success && (
                            <Alert severity="success" sx={{ mb: 2 }}>
                                {success}
                            </Alert>
                        )}

                        <List>
                            {vendors.map((vendor) => {
                                const alreadySent = rfp.rfpVendors?.some((rv) => rv.vendorId === vendor.id);
                                return (
                                    <ListItem key={vendor.id} dense disablePadding>
                                        <ListItemIcon>
                                            <Checkbox
                                                edge="start"
                                                checked={selectedVendors.includes(vendor.id)}
                                                onChange={() => handleVendorToggle(vendor.id)}
                                                disabled={alreadySent || sending}
                                            />
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={vendor.name}
                                            secondary={
                                                alreadySent ? (
                                                    <Chip label="Sent" size="small" color="success" icon={<EmailIcon />} />
                                                ) : (
                                                    vendor.email
                                                )
                                            }
                                        />
                                    </ListItem>
                                );
                            })}
                        </List>

                        <Button
                            fullWidth
                            variant="contained"
                            startIcon={<SendIcon />}
                            onClick={handleSendRFP}
                            disabled={selectedVendors.length === 0 || sending}
                            sx={{ mt: 2 }}
                        >
                            {sending ? 'Sending...' : `Send to ${selectedVendors.length} Vendor(s)`}
                        </Button>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
}
