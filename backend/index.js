import express from 'express';
import cors from 'cors';
import admin from 'firebase-admin';
import { readFileSync } from 'fs';

// 🔐 Load Firebase credentials
const serviceAccount = JSON.parse(
  readFileSync('./firebase-key.json', 'utf8')
);

// 🧠 Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// ✅ Save Game
app.post('/save-game', async (req, res) => {
  try {
    const game = req.body;

    // ✅ Flatten 2D board (moves) if it's present
    const flatMoves = Array.isArray(game.moves)
      ? game.moves.flat()
      : [];

    const docRef = await db.collection('games').add({
      player1: game.player1 || 'Player 1',
      player2: game.player2 || 'Player 2',
      winner: game.winner || '',
      moves: flatMoves,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });

    res.status(200).json({ id: docRef.id });
  } catch (error) {
    console.error('Error saving game:', error);
    res.status(500).json({ error: 'Failed to save game' });
  }
});


// ✅ Get All Games with fallback (orderBy → basic get)
app.get('/games', async (req, res) => {
  try {
    let snapshot;
    try {
      // Try to order by 'createdAt'
      snapshot = await db.collection('games').orderBy('createdAt', 'desc').get();
    } catch (orderErr) {
      console.warn('⚠️ orderBy failed — falling back to unsorted query.', orderErr.message);
      // Fallback if orderBy fails (missing field or index)
      snapshot = await db.collection('games').get();
    }

    const games = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.status(200).json(games);
  } catch (error) {
    console.error('❌ Error fetching games:', error);
    res.status(500).json({ error: 'Failed to fetch games' });
  }
});


app.listen(PORT, () => {
  console.log(`✅ Backend running at http://localhost:${PORT}`);
});
