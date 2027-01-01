import Helpline from "../models/Helpline.js";

export const getHelplines = async (req, res) => {
  try {
    const helplines = await Helpline.find().sort({ createdAt: -1 });
    res.json({ success: true, helplines });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createHelpline = async (req, res) => {
  try {
    const { title, number, category, description, iconName, is24x7 } = req.body;

    if (!title || !number) {
      return res.status(400).json({
        success: false,
        message: "Title and phone number are required",
      });
    }

    const helpline = await Helpline.create({
      title: title.trim(),
      number: number.trim(),
      category: category?.trim() || "Helpline",
      description: description?.trim() || "",
      iconName: iconName?.trim() || "PhoneCall",
      is24x7: is24x7 !== undefined ? Boolean(is24x7) : true,
    });

    res.status(201).json({ success: true, helpline });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateHelpline = async (req, res) => {
  try {
    const helpline = await Helpline.findByIdAndUpdate(
      req.params.id,
      {
        title: req.body.title?.trim(),
        number: req.body.number?.trim(),
        category: req.body.category?.trim(),
        description: req.body.description?.trim(),
      },
      { new: true, runValidators: true }
    );

    if (!helpline) {
      return res.status(404).json({ success: false, message: "Helpline not found" });
    }

    res.json({ success: true, helpline });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteHelpline = async (req, res) => {
  try {
    const helpline = await Helpline.findByIdAndDelete(req.params.id);

    if (!helpline) {
      return res.status(404).json({ success: false, message: "Helpline not found" });
    }

    res.json({ success: true, id: req.params.id });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
