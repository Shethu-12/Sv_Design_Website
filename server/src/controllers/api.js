import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";
import sharp from "sharp";
import { randomBytes } from "crypto";
import { z } from "zod";
import {
  Project,
  Service,
  Enquiry,
  User,
  Settings,
  Category,
  MediaAsset,
  Testimonial,
} from "../models/index.js";
import { requireAuth, optionalAuth } from "../middleware/auth.js";
import {
  asyncRoute,
  slugify,
  extractYouTubeId,
  httpError,
  isObjectId,
} from "../lib/helpers.js";
import { putR2Object, deleteR2Object } from "../lib/r2.js";

const router = Router();
const auth = requireAuth;
router.get("/health", (req, res) =>
  res.json({ ok: true, service: "SV Design API" }),
);
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
router.post(
  "/auth/login",
  asyncRoute(async (req, res) => {
    const input = loginSchema.parse(req.body);
    const user = await User.findOne({
      email: input.email.toLowerCase(),
    }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(input.password, user.passwordHash)))
      throw httpError(401, "Invalid email or password.");
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );
    res.json({
      token,
      admin: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      user: { name: user.name, email: user.email, role: user.role },
    });
  }),
);
router.get(
  "/auth/me",
  auth,
  asyncRoute(async (req, res) => {
    const user = await User.findById(req.user.id);
    if (!user) throw httpError(404, "Admin not found.");
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  }),
);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024, files: 10 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/"))
      return cb(httpError(400, "Only image files may be uploaded."));
    cb(null, true);
  },
});
router.post(
  "/media/upload",
  auth,
  upload.array("images", 10),
  asyncRoute(async (req, res) => {
    if (!req.files?.length) throw httpError(400, "Upload at least one image.");
    const folder = slugify(req.body.folder || "general") || "general";
    const maxWidth = folder === "hero" ? 1600 : 1200;
    const created = [];
    for (const file of req.files) {
      let quality = 82,
        buffer;
      do {
        buffer = await sharp(file.buffer)
          .rotate()
          .resize({
            width: maxWidth,
            height: maxWidth,
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({ quality, effort: 5 })
          .toBuffer();
        quality -= 7;
      } while (buffer.length > 150 * 1024 && quality >= 40);
      if (buffer.length > 150 * 1024)
        throw httpError(
          413,
          `Image ${file.originalname} could not be compressed below 150KB.`,
        );
      const key = `${folder}/${Date.now()}-${randomBytes(5).toString("hex")}.webp`;
      const url = await putR2Object(key, buffer);
      created.push(
        await MediaAsset.create({
          url,
          key,
          folder,
          originalSize: file.size,
          compressedSize: buffer.length,
          isHero: false,
          heroOrder: 0,
        }),
      );
    }
    res.status(201).json(
      created.map((a) => ({
        _id: a._id,
        url: a.url,
        key: a.key,
        folder: a.folder,
        originalSize: a.originalSize,
        compressedSize: a.compressedSize,
        isHero: a.isHero,
        heroOrder: a.heroOrder,
      })),
    );
  }),
);
router.get(
  "/media",
  auth,
  asyncRoute(async (req, res) =>
    res.json(
      await MediaAsset.find(
        req.query.folder ? { folder: String(req.query.folder) } : {},
      ).sort({ createdAt: -1 }),
    ),
  ),
);
router.patch(
  "/media/:id/hero",
  auth,
  asyncRoute(async (req, res) => {
    const asset = await MediaAsset.findById(req.params.id);
    if (!asset) throw httpError(404, "Media asset not found.");
    asset.isHero =
      req.body.isHero === undefined ? !asset.isHero : Boolean(req.body.isHero);
    if (req.body.heroOrder !== undefined)
      asset.heroOrder = Number(req.body.heroOrder);
    await asset.save();
    const settings = await Settings.findOneAndUpdate(
      { key: "main" },
      { $setOnInsert: { key: "main" } },
      { upsert: true, new: true },
    );
    const list = settings.heroImages.filter((x) => String(x.key) !== asset.key);
    if (asset.isHero)
      list.push({
        key: asset.key,
        url: asset.url,
        order: asset.heroOrder,
        active: true,
      });
    settings.heroImages = list;
    await settings.save();
    res.json(asset);
  }),
);
router.delete(
  "/media/:id",
  auth,
  asyncRoute(async (req, res) => {
    const asset = await MediaAsset.findById(req.params.id);
    if (!asset) throw httpError(404, "Media asset not found.");
    await deleteR2Object(asset.key);
    await Promise.all([
      asset.deleteOne(),
      Settings.updateOne(
        { key: "main" },
        { $pull: { heroImages: { key: asset.key } } },
      ),
    ]);
    res.json({ message: "Media deleted." });
  }),
);

router.get(
  "/categories",
  optionalAuth,
  asyncRoute(async (req, res) => {
    const filter =
      req.query.includeInactive === "true" && req.user
        ? {}
        : { isActive: true };
    res.json(await Category.find(filter).sort({ order: 1, name: 1 }));
  }),
);
router.post(
  "/categories",
  auth,
  asyncRoute(async (req, res) =>
    res.status(201).json(
      await Category.create({
        ...req.body,
        slug: req.body.slug || slugify(req.body.name),
      }),
    ),
  ),
);
router.put(
  "/categories/:id",
  auth,
  asyncRoute(async (req, res) => {
    const data = { ...req.body };
    if (data.name && !data.slug) data.slug = slugify(data.name);
    const row = await Category.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    if (!row) throw httpError(404, "Category not found.");
    res.json(row);
  }),
);
router.delete(
  "/categories/:id",
  auth,
  asyncRoute(async (req, res) => {
    const count = await Project.countDocuments({ categoryId: req.params.id });
    if (count) throw httpError(400, "Category is still used by projects.");
    const row = await Category.findByIdAndDelete(req.params.id);
    if (!row) throw httpError(404, "Category not found.");
    res.json({ message: "Category deleted." });
  }),
);

router.get(
  "/services",
  optionalAuth,
  asyncRoute(async (req, res) =>
    res.json(
      await Service.find(
        req.query.admin === "true" && req.user
          ? {}
          : { published: true, isActive: true },
      ).sort({ order: 1 }),
    ),
  ),
);
router.put(
  "/services/:id",
  auth,
  asyncRoute(async (req, res) => {
    const data = { ...req.body };
    if (data.features) data.details = data.features;
    if (data.coverImage !== undefined) data.image = data.coverImage;
    if (data.isActive !== undefined) data.published = data.isActive;
    const row = await Service.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    if (!row) throw httpError(404, "Service not found.");
    res.json(row);
  }),
);

const youtubeList = (arr) => {
  if (!Array.isArray(arr))
    throw httpError(400, "youtubeUrls must be an array.");
  return arr.map((item) => {
    const url = typeof item === "string" ? item : item.url;
    const videoId = extractYouTubeId(url);
    if (!videoId) throw httpError(400, `Invalid YouTube URL: ${url}`);
    return {
      url,
      videoId,
      title: typeof item === "object" ? item.title || "" : "",
    };
  });
};
function projectPayload(body, creating = false) {
  const data = { ...body };
  if (data.title && !data.slug) data.slug = slugify(data.title);
  if (data.youtubeUrls !== undefined) {
    data.youtubeUrls = youtubeList(data.youtubeUrls);
    data.videos = data.youtubeUrls.map((v) => v.url);
  } else if (data.videos !== undefined)
    data.youtubeUrls = youtubeList(data.videos);
  if (data.featured !== undefined) data.isFeatured = Boolean(data.featured);
  if (data.published !== undefined) data.isPublished = Boolean(data.published);
  if (data.isFeatured !== undefined) data.featured = Boolean(data.isFeatured);
  if (data.isPublished !== undefined)
    data.published = Boolean(data.isPublished);
  if (creating && !data.coverImage && data.images?.length)
    data.coverImage = data.images[0];
  if (data.coverImage && typeof data.coverImage === "string")
    data.coverImage = { url: data.coverImage };
  if (data.coverImage?.url && data.images?.length)
    data.images = data.images.map((img) => ({
      ...img,
      isCover: img.url === data.coverImage.url,
    }));
  return data;
}
router.get(
  "/projects",
  optionalAuth,
  asyncRoute(async (req, res) => {
    const admin = req.query.admin === "true" && req.user;
    const filter = admin ? {} : { isPublished: true };
    if (req.query.category) {
      const value = String(req.query.category);
      const category = await Category.findOne(
        isObjectId(value) ? { _id: value } : { slug: value },
      );
      filter.$or = [
        { category: value },
        { categoryName: value },
        ...(category ? [{ categoryId: category._id }] : []),
        ...(isObjectId(value) ? [{ categoryId: value }] : []),
      ];
    }
    if (req.query.featured === "true") filter.isFeatured = true;
    if (req.query.search)
      filter.$and = [
        ...(filter.$and || []),
        {
          $or: ["title", "description", "location"].map((k) => ({
            [k]: { $regex: String(req.query.search), $options: "i" },
          })),
        },
      ];
    const page = Math.max(1, parseInt(req.query.page) || 1),
      limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 12));
    const [total, rows] = await Promise.all([
      Project.countDocuments(filter),
      Project.find(filter)
        .populate("categoryInfo")
        .sort({ isFeatured: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
    ]);
    res.json({
      items: rows,
      projects: rows,
      total,
      page,
      pages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    });
  }),
);
router.get(
  "/projects/:idOrSlug",
  optionalAuth,
  asyncRoute(async (req, res) => {
    const id = req.params.idOrSlug;
    const filter = isObjectId(id) ? { _id: id } : { slug: id };
    if (!(req.query.admin === "true" && req.user)) filter.isPublished = true;
    const row = await Project.findOne(filter).populate("categoryInfo");
    if (!row) throw httpError(404, "Project not found.");
    res.json(row);
  }),
);
router.post(
  "/projects",
  auth,
  asyncRoute(async (req, res) => {
    const data = projectPayload(req.body, true);
    if (data.category && isObjectId(data.category)) {
      data.categoryId = data.category;
      data.category = undefined;
      const category = await Category.findById(data.categoryId);
      if (category) {
        data.category = category.name;
        data.categoryName = category.name;
      }
    }
    res.status(201).json(await Project.create(data));
  }),
);
router.put(
  "/projects/:id",
  auth,
  asyncRoute(async (req, res) => {
    const data = projectPayload(req.body);
    if (data.category && isObjectId(data.category)) {
      data.categoryId = data.category;
      const category = await Category.findById(data.categoryId);
      if (category) {
        data.category = category.name;
        data.categoryName = category.name;
      }
    }
    const row = await Project.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    if (!row) throw httpError(404, "Project not found.");
    res.json(row);
  }),
);
router.patch(
  "/projects/:id/cover",
  auth,
  asyncRoute(async (req, res) => {
    const { key, url } = req.body;
    const project = await Project.findById(req.params.id);
    if (!project) throw httpError(404, "Project not found.");
    const image = project.images.find(
      (i) => (key && i.key === key) || (url && i.url === url),
    );
    if (!image)
      throw httpError(400, "Cover image must be one of the project images.");
    project.coverImage = { key: image.key, url: image.url };
    project.images.forEach((i) => (i.isCover = i === image));
    await project.save();
    res.json(project);
  }),
);
router.delete(
  "/projects/:id",
  auth,
  asyncRoute(async (req, res) => {
    const project = await Project.findById(req.params.id);
    if (!project) throw httpError(404, "Project not found.");
    for (const image of project.images) {
      if (image.key) {
        const used = await Project.exists({
          _id: { $ne: project._id },
          "images.key": image.key,
        });
        if (!used) await deleteR2Object(image.key);
      }
    }
    await project.deleteOne();
    res.json({ message: "Project deleted." });
  }),
);

const enquirySchema = z.object({
  name: z.string().trim().min(2),
  phone: z.string().regex(/^[6-9]\d{9}$/),
  email: z
    .string()
    .optional()
    .default("")
    .refine((v) => !v || z.string().email().safeParse(v).success),
  service: z.string().trim().min(1),
  location: z.string().trim().min(1),
  message: z.string().optional().default(""),
  source: z
    .enum(["lead_gate_modal", "contact_page", "service_page", "navbar_modal"])
    .optional()
    .default("contact_page"),
  budget: z.string().optional().default(""),
});
router.post(
  "/enquiries",
  asyncRoute(async (req, res) =>
    res.status(201).json(
      await Enquiry.create({
        ...enquirySchema.parse(req.body),
        status: "New",
      }),
    ),
  ),
);
router.get(
  "/enquiries",
  auth,
  asyncRoute(async (req, res) => {
    const f = {};
    if (req.query.status) f.status = req.query.status;
    if (req.query.source) f.source = req.query.source;
    res.json(await Enquiry.find(f).sort({ createdAt: -1 }));
  }),
);
router.patch(
  "/enquiries/:id/status",
  auth,
  asyncRoute(async (req, res) => {
    if (
      !["New", "Contacted", "In Progress", "Converted"].includes(
        req.body.status,
      )
    )
      throw httpError(400, "Invalid enquiry status.");
    const row = await Enquiry.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true },
    );
    if (!row) throw httpError(404, "Enquiry not found.");
    res.json(row);
  }),
);
router.patch(
  "/enquiries/:id",
  auth,
  asyncRoute(async (req, res) => {
    const update = {};
    if (req.body.status) update.status = req.body.status;
    if (req.body.adminNotes !== undefined)
      update.adminNotes = req.body.adminNotes;
    const row = await Enquiry.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });
    if (!row) throw httpError(404, "Enquiry not found.");
    res.json(row);
  }),
);
router.delete(
  "/enquiries/:id",
  auth,
  asyncRoute(async (req, res) => {
    const row = await Enquiry.findByIdAndDelete(req.params.id);
    if (!row) throw httpError(404, "Enquiry not found.");
    res.json({ message: "Enquiry deleted." });
  }),
);

router.get(
  "/testimonials",
  asyncRoute(async (req, res) =>
    res.json(
      await Testimonial.find({ isActive: true }).sort({
        order: 1,
        createdAt: -1,
      }),
    ),
  ),
);
router.post(
  "/testimonials",
  auth,
  asyncRoute(async (req, res) =>
    res.status(201).json(await Testimonial.create(req.body)),
  ),
);
router.put(
  "/testimonials/:id",
  auth,
  asyncRoute(async (req, res) => {
    const row = await Testimonial.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!row) throw httpError(404, "Testimonial not found.");
    res.json(row);
  }),
);
router.delete(
  "/testimonials/:id",
  auth,
  asyncRoute(async (req, res) => {
    const row = await Testimonial.findByIdAndDelete(req.params.id);
    if (!row) throw httpError(404, "Testimonial not found.");
    res.json({ message: "Testimonial deleted." });
  }),
);

router.get(
  "/settings",
  asyncRoute(async (req, res) => {
    const settings = await Settings.findOneAndUpdate(
      { key: "main" },
      { $setOnInsert: { key: "main" } },
      { new: true, upsert: true },
    );
    settings.heroImages.sort((a, b) => a.order - b.order);
    res.json(settings);
  }),
);
router.put(
  "/settings",
  auth,
  asyncRoute(async (req, res) => {
    const data = { ...req.body };
    if (data.quoteModalDelaySeconds !== undefined)
      data.quoteModalDelaySeconds = Math.min(
        15,
        Math.max(10, Number(data.quoteModalDelaySeconds)),
      );
    const allowed = [
      "companyName",
      "phone",
      "email",
      "whatsapp",
      "address",
      "mapEmbedUrl",
      "instagram",
      "facebook",
      "youtube",
      "socialLinks",
      "quoteModalDelaySeconds",
    ];
    const update = Object.fromEntries(
      Object.entries(data).filter(([k]) => allowed.includes(k)),
    );
    res.json(
      await Settings.findOneAndUpdate(
        { key: "main" },
        { $set: update, $setOnInsert: { key: "main" } },
        { new: true, upsert: true, runValidators: true },
      ),
    );
  }),
);
router.put(
  "/settings/hero",
  auth,
  asyncRoute(async (req, res) => {
    if (!Array.isArray(req.body.heroImages))
      throw httpError(400, "heroImages must be an array.");
    let heroYoutubeUrl = req.body.heroYoutubeUrl || "";
    if (heroYoutubeUrl && !extractYouTubeId(heroYoutubeUrl))
      throw httpError(400, "Invalid YouTube URL.");
    const heroImages = req.body.heroImages.map((i, index) => ({
      key: i.key,
      url: i.url,
      order: Number(i.order ?? index),
      active: Boolean(i.active),
    }));
    const result = await Settings.findOneAndUpdate(
      { key: "main" },
      { $set: { heroImages, heroYoutubeUrl }, $setOnInsert: { key: "main" } },
      { new: true, upsert: true, runValidators: true },
    );
    for (const i of heroImages)
      await MediaAsset.updateOne(
        { key: i.key },
        { $set: { isHero: i.active, heroOrder: i.order } },
      );
    res.json(result);
  }),
);

router.get(
  "/dashboard/stats",
  auth,
  asyncRoute(async (req, res) => {
    const [
      totalProjects,
      publishedProjects,
      totalEnquiries,
      newEnquiries,
      convertedEnquiries,
      totalImages,
      recentEnquiries,
      monthly,
      totalStorageUsedBytes,
    ] = await Promise.all([
      Project.countDocuments(),
      Project.countDocuments({ isPublished: true }),
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ status: "New" }),
      Enquiry.countDocuments({ status: "Converted" }),
      MediaAsset.countDocuments(),
      Enquiry.find().sort({ createdAt: -1 }).limit(5),
      Enquiry.aggregate([
        {
          $match: {
            createdAt: {
              $gte: new Date(
                new Date().getFullYear(),
                new Date().getMonth() - 5,
                1,
              ),
            },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),
      MediaAsset.aggregate([
        { $group: { _id: null, total: { $sum: "$compressedSize" } } },
      ]).then((x) => x[0]?.total || 0),
    ]);
    const monthlyEnquiries = Array.from({ length: 6 }, (_, i) => {
      const d = new Date();
      d.setDate(1);
      d.setMonth(d.getMonth() - 5 + i);
      const item = monthly.find(
        (x) =>
          x._id.year === d.getFullYear() && x._id.month === d.getMonth() + 1,
      );
      return {
        year: d.getFullYear(),
        month: d.getMonth() + 1,
        label: d.toLocaleString("en", { month: "short" }),
        count: item?.count || 0,
      };
    });
    res.json({
      totalProjects,
      publishedProjects,
      totalEnquiries,
      newEnquiries,
      convertedEnquiries,
      totalImages,
      recentEnquiries,
      monthlyEnquiries,
      totalStorageUsedBytes,
    });
  }),
);

export default router;
