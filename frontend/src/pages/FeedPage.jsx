import React, { useEffect, useState } from 'react';
import api from '../api/api';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';
import { Box, CircularProgress, Typography, Button } from '@mui/material';

export default function FeedPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const limit = 10;

  const fetchPosts = async (p = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/posts?page=${p}&limit=${limit}`);
      if (p === 1) setPosts(data);
      else setPosts(prev => [...prev, ...data]);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchPosts(1); }, []);

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchPosts(next);
  };

  const handleNewPost = (post) => {
    setPosts(prev => [post, ...prev]);
  };

  const handleUpdatePost = (updated) => {
    setPosts(prev => prev.map(p => p._id === updated._id ? updated : p));
  };

  return (
    <Box>
      <CreatePost onCreated={handleNewPost} />
      {loading && posts.length === 0 ? <CircularProgress /> : (
        posts.length === 0 ? <Typography mt={3}>No posts yet.</Typography> : posts.map(p => (
          <PostCard key={p._id} post={p} onUpdate={handleUpdatePost} />
        ))
      )}
      <Box textAlign="center" mt={2}>
        <Button onClick={loadMore} disabled={loading}>Load more</Button>
      </Box>
    </Box>
  );
}
