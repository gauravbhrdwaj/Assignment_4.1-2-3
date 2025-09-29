const express = require('express');
const app = express();
app.use(express.json());

const PORT = 3000;
const SEAT_LOCK_DURATION = 60 * 1000; // 1 minute

// In-memory seat "database"
let seats = {
  "1": { status: "available" },
  "2": { status: "available" },
  "3": { status: "available" },
  "4": { status: "available" },
  "5": { status: "available" },
};

// Lock info: { lockedBy: 'userId', expiresAt: Date }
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
app.post('/lock/:seatId', (req, res) => {
  cleanExpiredLocks();
  const seatId = req.params.seatId;

  if (!seats[seatId]) return res.status(404).json({ message: "Seat not found" });
  if (seats[seatId].status !== "available") return res.status(400).json({ message: "Seat is already locked or booked" });

  seats[seatId].status = "locked";
  seatLocks[seatId] = {
    lockedBy: "demoUser", // You can replace with real user/session
    expiresAt: Date.now() + SEAT_LOCK_DURATION
  };

  res.json({ message: `Seat ${seatId} locked successfully. Confirm within 1 minute.` });
});

// Confirm a seat booking
app.post('/confirm/:seatId', (req, res) => {
  cleanExpiredLocks();
  const seatId = req.params.seatId;

  if (seats[seatId]?.status !== "locked" || !seatLocks[seatId]) {
    return res.status(400).json({ message: "Seat is not locked and cannot be booked" });
  }

  seats[seatId].status = "booked";
  delete seatLocks[seatId];

  res.json({ message: `Seat ${seatId} booked successfully!` });
});

// Start server
app.listen(PORT, () => console.log(`Server is running on http://localhost:${PORT}`));
