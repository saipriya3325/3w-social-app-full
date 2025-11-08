import React, { useState } from 'react';
import { Card, CardHeader, CardContent, CardMedia, IconButton, Typography, Box, TextField, Button } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import CommentIcon from '@mui/icons-material/Comment';
import api from '../api/api';
import { getUser } from '../utils/auth';

export default function PostCard({ post, onUpdate }) {
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);
  const [localPost, setLocalPost] = useState(post);
  const user = getUser();

  const toggleLike = async () => {
    try {
      const { data } = await api.post(`/posts/${localPost._id}/like`);
      const updated = { ...localPost, likes: data.likes };
      setLocalPost(updated);
      onUpdate && onUpdate(updated);
    } catch (err) { console.error(err); }
  };

  const submitComment = async () => {
    if (!commentText) return;
    try {
      const { data } = await api.post(`/posts/${localPost._id}/comment`, { text: commentText });
      const updated = { ...localPost, comments: data.comments };
      setCommentText('');
      setLocalPost(updated);
      onUpdate && onUpdate(updated);
      setShowComments(true);
    } catch (err) { console.error(err); }
  };

  const likedByMe = localPost.likes?.some(l => l.userId === (user?.id || user?._id || ''));

  const imageSrc = localPost.imageUrl ? (process.env.REACT_APP_API_BASE && localPost.imageUrl.startsWith('/') ? `${process.env.REACT_APP_API_BASE}${localPost.imageUrl}` : localPost.imageUrl) : null;

  return (
    <Card sx={{ mb: 2 }}>
      <CardHeader title={localPost.authorName} subheader={(new Date(localPost.createdAt)).toLocaleString()} />
      <CardContent>
        <Typography variant="body1">{localPost.text}</Typography>
      </CardContent>
      {imageSrc && (
        <CardMedia component="img" image={imageSrc} alt="post image" />
      )}
      <Box display="flex" alignItems="center" px={2} py={1}>
        <IconButton onClick={toggleLike} color={likedByMe ? 'error' : 'default'}>
          <FavoriteIcon />
        </IconButton>
        <Typography>{localPost.likes?.length || 0}</Typography>

        <IconButton onClick={() => setShowComments(s => !s)}>
          <CommentIcon />
        </IconButton>
        <Typography>{localPost.comments?.length || 0}</Typography>
      </Box>

      {showComments && (
        <Box px={2} pb={2}>
          {localPost.comments?.map((c, idx) => (
            <Box key={idx} mb={1}>
              <Typography variant="subtitle2">{c.username}</Typography>
              <Typography variant="body2">{c.text}</Typography>
            </Box>
          ))}
          <Box display="flex" gap={1} mt={1}>
            <TextField size="small" fullWidth value={commentText} onChange={e => setCommentText(e.target.value)} placeholder="Write a comment..." />
            <Button variant="contained" onClick={submitComment}>Send</Button>
          </Box>
        </Box>
      )}
    </Card>
  );
}
