require('dotenv').config();
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const RefreshToken = require('../models/RefreshToken');
const VerifyToken = require('../models/VerifyToken');
const { v4: uuidv4 } = require('uuid');

const signInToken = (user) => {
  return jwt.sign(
    {
      _id: user._id,
      name: user.name,
      email: user.email,
      address: user.address,
      phone: user.phone,
      image: user.image,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: '1d',
    }
  );
};

const generateAccessToken = (user) => {
  return jwt.sign(
    {
      _id: user._id,
      name: user.name,
      email: user.email,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_ACCESS_LIFETIME || '15m' }
  );
};

const generateRefreshToken = async (user) => {
  const tokenId = uuidv4();
  const expiresIn = process.env.JWT_REFRESH_LIFETIME || '7d';
  // compute expiresAt timestamp
  const ms = require('ms');
  let expiresAt = null;
  try {
    const msVal = ms(expiresIn);
    if (msVal) expiresAt = new Date(Date.now() + msVal);
  } catch (e) {
    // fallback: 7 days
    expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  }

  // persist token record
  try {
    await RefreshToken.create({ tokenId, userId: user._id, expiresAt });
  } catch (err) {
    // ignore duplicate/creation errors for now
    console.error('Failed to persist refresh token record', err);
  }

  return jwt.sign({ id: user._id, tid: tokenId }, process.env.JWT_REFRESH_SECRET, { expiresIn });
};

const tokenForVerify = async (user) => {
  const verifyId = uuidv4();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
  try {
    await VerifyToken.create({ verifyId, userId: user._id, expiresAt });
  } catch (err) {
    console.error('Failed to persist verify token', err);
  }
  return jwt.sign({ id: user._id, vid: verifyId }, process.env.JWT_SECRET_FOR_VERIFY, { expiresIn: '15m' });
};

const secretKey = process.env.ENCRYPT_PASSWORD || 'default_encrypt_password';
const key = crypto.createHash('sha256').update(secretKey).digest();
const iv = crypto.randomBytes(16);

const handleEncryptData = (data) => {
  const dataToEncrypt = typeof data === 'string' ? data : JSON.stringify(data);
  const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
  let encryptedData = cipher.update(dataToEncrypt, 'utf8', 'hex');
  encryptedData += cipher.final('hex');
  return { data: encryptedData, iv: iv.toString('hex') };
};

module.exports = {
  signInToken,
  tokenForVerify,
  handleEncryptData,
  generateAccessToken,
  generateRefreshToken,
};
