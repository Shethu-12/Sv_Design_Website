import mongoose from "mongoose";

const { Schema } = mongoose;
const imageSchema = new Schema({
  url: { type: String, required: true },
  key: String,
  alt: { type: String, default: "" },
  isCover: { type: Boolean, default: false },
});
const projectSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    category: { type: String, trim: true },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category", index: true },
    categoryName: String,
    location: { type: String, default: "" },
    description: { type: String, default: "" },
    images: { type: [imageSchema], default: [] },
    coverImage: { url: String, key: String },
    youtubeUrls: [{ url: String, videoId: String, title: String }],
    videos: [String],
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
  },
  { timestamps: true },
);
projectSchema.virtual("categoryInfo", {
  ref: "Category",
  localField: "categoryId",
  foreignField: "_id",
  justOne: true,
});
projectSchema.set("toJSON", { virtuals: true });
projectSchema.set("toObject", { virtuals: true });
projectSchema.pre("validate", function (next) {
  if (this.isModified("featured")) this.isFeatured = this.featured;
  else this.featured = this.isFeatured;
  if (this.isModified("published")) this.isPublished = this.published;
  else this.published = this.isPublished;
  next();
});

const serviceSchema = new Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: "" },
    details: [String],
    features: [String],
    image: { type: String, default: "" },
    coverImage: { type: String, default: "" },
    published: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);
const enquirySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: "" },
    service: { type: String, required: true },
    location: { type: String, default: "" },
    budget: { type: String, default: "" },
    message: { type: String, default: "" },
    source: {
      type: String,
      enum: ["lead_gate_modal", "contact_page", "service_page", "navbar_modal"],
      default: "contact_page",
    },
    status: {
      type: String,
      enum: [
        "New",
        "Contacted",
        "In Progress",
        "Converted",
        "Follow-up",
        "Quotation Sent",
        "Not Interested",
      ],
      default: "New",
    },
    adminNotes: { type: String, default: "" },
  },
  { timestamps: true },
);
const userSchema = new Schema(
  {
    name: String,
    email: { type: String, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, default: "admin" },
  },
  { timestamps: true },
);
const settingsSchema = new Schema(
  {
    key: { type: String, unique: true, default: "main" },
    companyName: { type: String, default: "SV Design & Profile Solutions" },
    phone: { type: String, default: "+91 98765 43210" },
    email: { type: String, default: "hello@svdesign.in" },
    whatsapp: { type: String, default: "919876543210" },
    address: { type: String, default: "India" },
    mapEmbedUrl: String,
    instagram: { type: String, default: "" },
    facebook: { type: String, default: "" },
    youtube: String,
    socialLinks: { type: Schema.Types.Mixed, default: {} },
    heroImages: [
      {
        key: String,
        url: String,
        order: { type: Number, default: 0 },
        active: { type: Boolean, default: true },
      },
    ],
    heroYoutubeUrl: String,
    quoteModalDelaySeconds: { type: Number, min: 10, max: 15, default: 12 },
  },
  { timestamps: true },
);
const categorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: "" },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);
const mediaSchema = new Schema(
  {
    url: { type: String, required: true },
    key: { type: String, required: true, unique: true },
    folder: { type: String, default: "general" },
    originalSize: { type: Number, default: 0 },
    compressedSize: { type: Number, default: 0 },
    isHero: { type: Boolean, default: false },
    heroOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);
const testimonialSchema = new Schema(
  {
    name: { type: String, required: true },
    role: { type: String, default: "" },
    quote: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const Project =
  mongoose.models.Project || mongoose.model("Project", projectSchema);
export const Service =
  mongoose.models.Service || mongoose.model("Service", serviceSchema);
export const Enquiry =
  mongoose.models.Enquiry || mongoose.model("Enquiry", enquirySchema);
export const User = mongoose.models.User || mongoose.model("User", userSchema);
export const Settings =
  mongoose.models.Settings || mongoose.model("Settings", settingsSchema);
export const SiteSettings = Settings;
export const Category =
  mongoose.models.Category || mongoose.model("Category", categorySchema);
export const MediaAsset =
  mongoose.models.MediaAsset || mongoose.model("MediaAsset", mediaSchema);
export const Testimonial =
  mongoose.models.Testimonial ||
  mongoose.model("Testimonial", testimonialSchema);
