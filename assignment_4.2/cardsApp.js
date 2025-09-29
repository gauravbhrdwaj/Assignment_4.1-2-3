const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());

/* =======================
   SEAT BOOKING SECTION
======================= */
const SEAT_LOCK_DURATION = 60 * 1000; // 1 minute

let seats = {
  "1": { status: "available" },
  "2": { status: "available" },
  "3": { status: "available" },
  "4": { status: "available" },
  "5": { status: "available" },
};

let seatLocks = {};

// Clean expired locks
function cleanExpiredLocks() {
  const now = Date.now();
  for (const seatId in seatLocks) {
    if (seatLocks[seatId].expiresAt <= now) {
      seats[seatId].status = 'available';
      delete seatLocks[seatId];
    }
  }
}

// Get all seats
app.get('/seats', (req, res) => {
  cleanExpiredLocks();
  res.json(seats);
});

// Lock a seat
app.post('/seats/lock/:seatId', (req, res) => {
  cleanExpiredLocks();
  const seatId = req.params.seatId;
  if (!seats[seatId]) return res.status(404).json({ message: "Seat not found" });
  if (seats[seatId].status !== "available") return res.status(400).json({ message: "Seat is already locked or booked" });

  seats[seatId].status = "locked";
  seatLocks[seatId] = {
    lockedBy: "demoUser",
    expiresAt: Date.now() + SEAT_LOCK_DURATION
  };

  res.json({ message: `Seat ${seatId} locked successfully. Confirm within 1 minute.` });
});

// Confirm a seat booking
app.post('/seats/confirm/:seatId', (req, res) => {
  cleanExpiredLocks();
  const seatId = req.params.seatId;
  if (seats[seatId]?.status !== "locked" || !seatLocks[seatId]) {
    return res.status(400).json({ message: "Seat is not locked and cannot be booked" });
  }

  seats[seatId].status = "booked";
  delete seatLocks[seatId];

  res.json({ message: `Seat ${seatId} booked successfully!` });
});

/* =======================
   CARD CRUD SECTION
======================= */
let cards = [
  { id: 1, suit: 'Hearts', value: 'Ace' },
  { id: 2, suit: 'Spades', value: 'King' },
  { id: 3, suit: 'Diamonds', value: 'Queen' }
];
let nextId = 4;

// Get all cards
app.get('/cards', (req, res) => {
  res.status(200).json(cards);
});

// Get a card by ID
app.get('/cards/:id', (req, res) => {
  const card = cards.find(c => c.id === Number(req.params.id));
  if (!card) return res.status(404).json({ error: 'Card not found' });
  res.status(200).json(card);
});

// Add a new card
app.post('/cards', (req, res) => {
  const { suit, value } = req.body;
  if (!suit || !value) return res.status(400).json({ error: 'Suit and value are required' });
  const card = { id: nextId++, suit, value };
  cards.push(card);
  res.status(201).json(card);
});

// Delete a card by ID
app.delete('/cards/:id', (req, res) => {
  const idx = cards.findIndex(c => c.id === Number(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Card not found' });
  const removed = cards.splice(idx, 1)[0];
  res.status(200).json({
    message: `Card with ID ${removed.id} removed`,
    card: removed
  });
});

/* =======================
   START SERVER
======================= */
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
