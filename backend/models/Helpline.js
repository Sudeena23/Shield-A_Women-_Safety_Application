import mongoose from "mongoose";

const helplineSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    number: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      default: "Helpline",
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    iconName: {
      type: String,
      default: "PhoneCall",
      trim: true,
    },
    is24x7: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Helpline = mongoose.model("Helpline", helplineSchema);

export default Helpline;
