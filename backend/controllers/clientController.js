const clientModel = require('../models/clientModel');

const addParty = async (req, res) => {
  const { partyName, partyEmail, phone, address, pan, gst } = req.body;
  const userId = req.user.id; // Assuming authenticateToken middleware sets req.user

  if (!partyName || !partyEmail || !phone) {
    return res.status(400).json({ error: 'Party name, email, and phone are required' });
  }

  try {
    const party = await clientModel.create({ userId, partyName, partyEmail, phone, address, pan, gst });
    res.json({ party });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add party' });
  }
};

const getParties = async (req, res) => {
  const userId = req.user.id;

  try {
    const parties = await clientModel.findByUserId(userId);
    res.json({ parties });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch parties' });
  }
};

const updateParty = async (req, res) => {
  const partyId = req.params.id;
  const { partyName, partyEmail, phone, address, pan, gst } = req.body;
  const userId = req.user.id;

  if (!partyName || !partyEmail || !phone) {
    return res.status(400).json({ error: 'Party name, email, and phone are required' });
  }

  try {
    const party = await clientModel.findById(partyId);
    if (!party) {
      return res.status(404).json({ error: 'Party not found' });
    }
    if (party.user_id !== userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const updatedParty = await clientModel.updateById(partyId, { partyName, partyEmail, phone, address, pan, gst });
    res.json({ party: updatedParty });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update party' });
  }
};

const deleteParty = async (req, res) => {
  const partyId = req.params.id;
  const userId = req.user.id;

  try {
    const party = await clientModel.findById(partyId);
    if (!party) {
      return res.status(404).json({ error: 'Party not found' });
    }
    if (party.user_id !== userId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    await clientModel.deleteById(partyId);
    res.json({ message: 'Party deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete party' });
  }
};

module.exports = { addParty, getParties, updateParty, deleteParty };
