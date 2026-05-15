import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { users } from '../data/mockDb.js';

const JWT_SECRET = process.env.JWT_SECRET || 'caretrack_secret_key';

const createToken = (user) => {
  return jwt.sign(
    { id: user.id, role: user.role },
    JWT_SECRET,
    { expiresIn: '8h' }
  );
};

const cleanUser = (user) => ({
  id: user.id,
  fullName: user.fullName,
  email: user.email,
  role: user.role
});

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = users.find((item) => item.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      token: createToken(user),
      user: cleanUser(user)
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = (req, res) => {
  res.json({ user: req.user });
};
