import React, { useState } from 'react';
import { Box, TextField, Button, Paper } from '@mui/material';
import api from '../api/api';
import { getUser } from '../utils/auth';

export default function CreatePost({ onCreated }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const user = getUser();

  const submit = async () => {
    if (!text && !image) return alert('Add text or image');
    setSubmitting(true);
    try {
      const form = new FormData();
      form.append('text', text);
      if (image) form.append('image', image);

      const { data } = await api.post('/posts', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setText('');
      setImage(null);
      onCreated && onCreated(data);
    } catch (err) {
      console.error(err);
      alert('Failed to create post');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Paper sx={{ p: 2, mb: 3 }}>
      <TextField
        multiline rows={3}
        placeholder={`What's on your mind, ${user?.name || 'there'}?`}
        fullWidth value={text} onChange={e => setText(e.target.value)}
      />
      <Box mt={1} display="flex" gap={1} alignItems="center">
        <input type="file" accept="image/*" onChange={e => setImage(e.target.files[0])} />
        <Button variant="contained" onClick={submit} disabled={submitting}>Post</Button>
      </Box>
    </Paper>
  );
}
