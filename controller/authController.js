require('dotenv').config();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const {
  signInToken,
  handleEncryptData,
  generateAccessToken,
  generateRefreshToken,
} = require('../config/auth');
const RefreshToken = require('../models/RefreshToken');

const login = async (req, res) => {
  console.log('Login attempt:', { ip: req.ip, origin: req.headers.origin, body: req.body });
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).send({ message: 'Email and password are required' });
  }

  try {
    const admin = await Admin.findOne({ email });
    if (admin && admin.password && bcrypt.compareSync(password, admin.password)) {
      if (admin?.status === 'inactive') {
        return res.status(403).send({ message: 'Account inactive' });
      }
      const token = signInToken(admin);
      const { data, iv } = handleEncryptData([...(admin?.access_list || []), admin.role]);
      // generateRefreshToken is async (persists a token record) — await it
      let refreshToken;
      try {
        refreshToken = await generateRefreshToken(admin);
      } catch (err) {
        console.error('Failed to generate refresh token', err);
        // fall through without refresh token
        refreshToken = null;
      }
      return res.send({
        token,
        refreshToken,
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        iv,
        data,
        role: admin.role,
      });
    }
    console.warn('Auth failed for email:', email, { adminFound: !!admin });
    return res.status(401).send({ message: 'Invalid email or password' });
  } catch (err) {
    console.error('Auth login error', err);
    return res.status(500).send({ message: err.message });
  }
};

const refresh = async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) return res.status(401).json({ message: 'Refresh token required' });

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    // decoded should contain id and tid
    const { id, tid } = decoded;
    if (!tid) return res.status(401).json({ message: 'Invalid refresh token (no id)' });

    // verify the token record exists and is not revoked and not expired
    const tokenRecord = await RefreshToken.findOne({ tokenId: tid, userId: id }).lean().exec().catch(() => null);
    if (!tokenRecord) return res.status(401).json({ message: 'Refresh token not found' });
    if (tokenRecord.revoked) return res.status(401).json({ message: 'Refresh token revoked' });
    if (tokenRecord.expiresAt && new Date() > new Date(tokenRecord.expiresAt)) return res.status(401).json({ message: 'Refresh token expired' });

    const admin = await Admin.findById(id).lean().exec().catch(() => null);
    if (!admin) return res.status(401).json({ message: 'User not found' });

    // Rotation: issue a new refresh token and revoke the old one
    let newRefreshToken = refreshToken;
    try {
      newRefreshToken = await generateRefreshToken(admin);
      // revoke the old token record (best-effort)
      try {
        await RefreshToken.updateOne({ tokenId: tid }, { $set: { revoked: true } }).exec();
      } catch (revErr) {
        console.error('Failed to revoke old refresh token record', revErr);
      }
    } catch (genErr) {
      console.error('Failed to generate rotated refresh token', genErr);
      // if rotation fails, keep the old refreshToken in response
      newRefreshToken = refreshToken;
    }

    const token = signInToken(admin);
    // Return a fresh access token and a rotated refresh token
    res.json({ token, refreshToken: newRefreshToken });
  } catch (err) {
    console.error('Refresh token error', err);
    return res.status(401).json({ message: 'Invalid refresh token' });
  }
};

const logout = async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(400).json({ message: 'Refresh token required' });

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const { id, tid } = decoded;
    if (!tid) return res.status(400).json({ message: 'Invalid refresh token' });

    // mark the token record revoked
    try {
      const tokenRecord = await RefreshToken.findOne({ tokenId: tid, userId: id }).exec().catch(() => null);
      if (tokenRecord) {
        tokenRecord.revoked = true;
        await tokenRecord.save();
      }
    } catch (err) {
      console.error('Failed to revoke refresh token record', err);
    }

    // Also respond success even if record not found to avoid leaking info
    return res.json({ success: true });
  } catch (err) {
    console.error('Logout error', err);
    return res.status(400).json({ message: 'Invalid refresh token' });
  }
};

module.exports = { login, refresh, logout };

