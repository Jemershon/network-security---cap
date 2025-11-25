// Minimalist Auth App Backend
const express = require('express');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(bodyParser.json());
app.use(cors());
app.use(express.static('../public'));

mongoose.connect('mongodb://localhost:27017/minimal_auth', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

const userSchema = new mongoose.Schema({
  username: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  failedAttempts: { type: Number, default: 0 }
});
const User = mongoose.model('User', userSchema);

// Registration
app.post('/api/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.json({ success: false, message: 'Missing fields.' });
  // Password validation
  const valid = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=]).{8,}$/.test(password);
  if (!valid) return res.json({ success: false, message: 'Password not strong enough.' });
  try {
    const hash = await bcrypt.hash(password, 10);
    await User.create({ username, password: hash });
    res.json({ success: true });
  } catch (e) {
    res.json({ success: false, message: 'Username taken.' });
  }
});

// Login
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user) return res.json({ success: false, message: 'User not found.' });
  if (user.failedAttempts >= 3) return res.json({ success: false, message: 'Account locked.' });
  const match = await bcrypt.compare(password, user.password);
  if (match) {
    user.failedAttempts = 0;
    await user.save();
    res.json({ success: true });
  } else {
    user.failedAttempts++;
    await user.save();
    res.json({ success: false, message: 'Incorrect password.' });
  }
});

app.listen(3000, () => console.log('Server running on http://localhost:3000'));
