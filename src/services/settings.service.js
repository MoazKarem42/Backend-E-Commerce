const Settings = require("../models/settings.model");

const DEFAULT_SETTINGS = {
  email: "support@audiostore.com",
  phone: "+1 (800) 555-0199",
  address: "742 Evergreen Terrace, Springfield, OR 97477",
  storeDays: "Monday - Saturday",
  workingHours: "09:00 AM - 09:00 PM",
};

//================ GET SETTINGS SERVICE (Public)

const getSettingsService = async () => {
  let settings = await Settings.findOne();

  // If no settings exist yet, create default store settings
  if (!settings) {
    settings = await Settings.create(DEFAULT_SETTINGS);
  }

  return settings;
};

//================ CREATE OR UPSERT SETTINGS SERVICE (Admin)

const createSettingsService = async (req) => {
  const { email, phone, address, storeDays, workingHours } = req.body;

  const settings = await Settings.findOneAndUpdate(
    {},
    {
      email,
      phone,
      address,
      storeDays,
      workingHours,
    },
    { new: true, upsert: true, runValidators: true }
  );

  return settings;
};

//================ UPDATE SETTINGS SERVICE (Admin)

const updateSettingsService = async (req) => {
  const { email, phone, address, storeDays, workingHours } = req.body;

  const updateData = {};
  if (email !== undefined) updateData.email = email;
  if (phone !== undefined) updateData.phone = phone;
  if (address !== undefined) updateData.address = address;
  if (storeDays !== undefined) updateData.storeDays = storeDays;
  if (workingHours !== undefined) updateData.workingHours = workingHours;

  const settings = await Settings.findOneAndUpdate(
    {},
    { $set: updateData },
    { new: true, upsert: true, runValidators: true }
  );

  return settings;
};

//================ DELETE / RESET SETTINGS SERVICE (Admin)

const deleteSettingsService = async () => {
  await Settings.deleteMany({});
  const defaultSettings = await Settings.create(DEFAULT_SETTINGS);

  return {
    message: "Settings reset to default successfully",
    data: defaultSettings,
  };
};

module.exports = {
  getSettingsService,
  createSettingsService,
  updateSettingsService,
  deleteSettingsService,
};
