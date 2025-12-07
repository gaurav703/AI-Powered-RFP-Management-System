import { CircularProgress, Box, Typography } from '@mui/material';

export default function LoadingSpinner({ message = 'Loading...' }) {
    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '200px',
                gap: 2,
            }}
        >
            <CircularProgress size={48} />
            <Typography variant="body1" color="text.secondary">
                {message}
            </Typography>
        </Box>
    );
}
