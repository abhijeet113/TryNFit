import mongoose from "mongoose";
import bcrypt from "bcryptjs";
const { Schema } = mongoose;

const UserSchema = new Schema(
  {
    email: { type: String, required: true, lowercase: true, unique: true },
    username: { type: String, required: false, unique: true },
    mobileNo: { type: String, required: false },
    role: { type: String, required: false },
    password: { type: String, required: true },
    address: { type: String, required: false },
    longitude: { type: Number, required: false },
    latitude: { type: Number, required: false },
    photo: { type: String, required: false },
    fullName: { type: String, required: false },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
        required: false,
      },
      coordinates: {
        type: [Number],
        default: [0, 0],
        required: false,
      },
    },
  },
  { timestamps: true }
);

// Create geospatial index
UserSchema.index({ location: "2dsphere" });

// Hash password before saving
UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Method to compare password
UserSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model("User", UserSchema);
