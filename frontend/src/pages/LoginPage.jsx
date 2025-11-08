import React, { useState } from 'react';
import { TextField, Button, Box, Typography, Link } from '@mui/material';
import api from '../api/api';
import { saveAuth } from '../utils/auth';
import { useNavigate } from 'react-router-dom';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const nav = useNavigate();

  const submit = async () => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      saveAuth(data.token, data.user);
      nav('/');
    } catch (e) {
      setErr(e.response?.data?.message || 'Login failed');
    }
  };

  return (
    <Box maxWidth="xs" mx="auto">
      <Typography variant="h5" mb={2}>Login</Typography>
      {err && <Typography color="error">{err}</Typography>}
      <TextField label="Email" fullWidth margin="normal" value={email} onChange={e => setEmail(e.target.value)} />
      <TextField label="Password" type="password" fullWidth margin="normal" value={password} onChange={e => setPassword(e.target.value)} />
      <Button variant="contained" fullWidth onClick={submit} sx={{ mt: 2 }}>Login</Button>
      <Box mt={2}>
        <Link href="/signup">Don't have an account? Sign up</Link>
      </Box>
    </Box>
  );
}
