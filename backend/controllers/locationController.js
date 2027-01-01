import Location from "../models/Location.js";

export const saveLocation = async (req, res) => {
  try {
    const { lat, lng, isSharing } = req.body;

    if (lat === undefined || lng === undefined) {
      return res.status(400).json({
        success: false,
        message: "lat and lng are required",
      });
    }

    const location = await Location.findOneAndUpdate(
      { user: req.userId },
      {
        lat,
        lng,
        isSharing: isSharing !== undefined ? isSharing : true,
      },
      {
        new: true,
        upsert: true,
      }
    );

    res.json({
      success: true,
      location,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getMyLocation = async (req, res) => {
  try {
    const location = await Location.findOne({ user: req.userId });

    res.json({
      success: true,
      location: location || null,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const stopLocation = async (req, res) => {
  try {
    const location = await Location.findOneAndUpdate(
      { user: req.userId },
      { isSharing: false },
      { new: true }
    );

    res.json({
      success: true,
      location: location || null,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
