import express from 'express';
import { query } from '../db.js';

const router = express.Router();

router.get('/', async (_req, res) => {
  try {
    const result = await query('SELECT * FROM posts ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching posts', err);
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
});

router.post('/', async (req, res) => {
  const { titulo, img, descripcion } = req.body || {};

  if (!titulo || !img || !descripcion) {
    return res.status(400).json({ error: 'titulo, img y descripcion son requeridos' });
  }

  try {
    const insertQuery =
      'INSERT INTO posts (titulo, img, descripcion, likes) VALUES ($1, $2, $3, 0) RETURNING *';
    const values = [titulo, img, descripcion];
    const result = await query(insertQuery, values);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error creating post', err);
    res.status(500).json({ error: 'Failed to create post' });
  }
});

router.put('/like/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const updateQuery = 'UPDATE posts SET likes = likes + 1 WHERE id = $1 RETURNING *';
    const result = await query(updateQuery, [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Post no encontrado' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating likes', err);
    res.status(500).json({ error: 'Failed to update likes' });
  }
});

router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const deleteQuery = 'DELETE FROM posts WHERE id = $1 RETURNING *';
    const result = await query(deleteQuery, [id]);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Post no encontrado' });
    }

    res.status(204).send();
  } catch (err) {
    console.error('Error deleting post', err);
    res.status(500).json({ error: 'Failed to delete post' });
  }
});

export default router;
