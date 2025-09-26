const express = require('express');
const app = express();
const port = 3000;

// In-memory seats. Each seat has a status: 'available', 'locked', 'booked'
let seats = {};
const totalSeats = 5;
const lockDuration = 60 * 1000; // 1 minute in ms

for (let i = 1; i <= totalSeats; i++) {
  seats[i] = { status: 'available', lockExpiry: null };
}

// Helper to unlock seat if lock expired
function refreshLocks() {
  const now = Date.now();
  for (let id in seats) {
    if (seats[id].status === 'locked' && seats[id].lockExpiry < now) {
      seats[id] = { status: 'available', lockExpiry: null };
    }
  }
}

// List seats
app.get('/seats', (req, res) => {
  refreshLocks();
  const results = {};
  for (let id in seats) {
    results[id] = { status: seats[id].status };
  }
  res.json(results);
});

// Lock a seat
app.post('/lock/:id', (req, res) => {
  refreshLocks();
  const id = req.params.id;
  if (!seats[id]) {
    return res.status(404).json({ message: "Seat not found" });
  }
  if (seats[id].status === 'available') {
    seats[id] = { status: 'locked', lockExpiry: Date.now() + lockDuration };
    return res.status(200).json({ message: `Seat ${id} locked successfully. Confirm within 1 minute.` });
  }
  return res.status(400).json({ message: `Seat ${id} is not available for locking` });
});

// Confirm a seat booking
app.post('/confirm/:id', (req, res) => {
  refreshLocks();
  const id = req.params.id;
  if (!seats[id]) {
    return res.status(404).json({ message: "Seat not found" });
  }
  if (seats[id].status === 'locked') {
    seats[id] = { status: 'booked', lockExpiry: null };
    return res.status(200).json({ message: `Seat ${id} booked successfully!` });
  }
  return res.status(400).json({ message: `Seat is not locked and cannot be booked` });
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}/`);
});
