import "dotenv/config";
import bcrypt from "bcryptjs";
import {
  Project,
  Service,
  User,
  Settings,
  Category,
  Testimonial,
} from "./models/index.js";
import { connectToMongoDB, disconnectFromMongoDB } from "./lib/database.js";

const categories = [
  ["Residential Interiors", "residential-interiors"],
  ["Commercial Interiors", "commercial-interiors"],
  ["Profile Doors", "profile-doors"],
  ["Aristo Doors", "aristo-doors"],
  ["Sliding Wardrobes", "sliding-wardrobes"],
  ["ACP Elevation", "acp-elevation"],
  ["False Ceilings", "false-ceilings"],
];
const services = [
  [
    "Interior Solutions",
    "interior-solutions",
    "Thoughtfully composed interiors that balance refined materials, practical planning and enduring comfort for homes and workspaces.",
    [
      "Bespoke space planning",
      "Premium material palettes",
      "Complete design and execution",
    ],
    "photo-1600210492486-724fe5c67fb0",
  ],
  [
    "Aristo Doors",
    "aristo-doors",
    "A considered collection of designer doors, selected for precise detailing, lasting performance and a distinctive architectural finish.",
    [
      "Premium designer finishes",
      "Precision installation",
      "Residential and commercial",
    ],
    "photo-1600607687939-ce8a6c25118c",
  ],
  [
    "Profile Doors",
    "profile-doors",
    "Elegant profile door systems with clean lines, dependable construction and a finish tailored to contemporary interiors.",
    ["Contemporary profiles", "Durable construction", "Custom dimensions"],
    "photo-1600566753086-00f18fb6b3ea",
  ],
  [
    "Sliding Wardrobe Doors",
    "sliding-wardrobe-doors",
    "Made-to-measure wardrobe doors that bring smooth movement, considered storage and a calm, seamless look to the bedroom.",
    ["Smooth sliding systems", "Mirror and glass options", "Custom finishes"],
    "photo-1616486338812-3dadae4b4ace",
  ],
  [
    "ACP Sheets & Elevation Works",
    "acp-sheets-elevation-works",
    "Architectural ACP cladding and elevation works that give commercial and residential facades a crisp, lasting identity.",
    [
      "Exterior-grade materials",
      "Clean detailing",
      "Commercial and residential",
    ],
    "photo-1486406146926-c627a92ad1ab",
  ],
  [
    "False Ceiling",
    "false-ceiling",
    "Layered ceiling designs that integrate lighting, proportion and finish to complete the atmosphere of every room.",
    ["Gypsum and grid systems", "Integrated lighting", "Decorative details"],
    "photo-1600607687920-4e2a09cf159d",
  ],
];
const projects = [
  [
    "Serene Hyderabad Residence",
    "serene-hyderabad-residence",
    0,
    "Hyderabad",
    "A warm, composed family home with natural textures, tailored storage and soft architectural lighting.",
    "photo-1600210492486-724fe5c67fb0",
  ],
  [
    "Bengaluru Studio Offices",
    "bengaluru-studio-offices",
    1,
    "Bengaluru",
    "A contemporary workplace shaped around collaborative zones, refined finishes and welcoming light.",
    "photo-1497366754035-f200968a6e72",
  ],
  [
    "Profile Door Residence",
    "profile-door-residence",
    2,
    "Chennai",
    "A modern home featuring slim profile doors and carefully resolved transitions between rooms.",
    "photo-1600566753190-17f0baa2a6c3",
  ],
  [
    "Aristo Door Apartment",
    "aristo-door-apartment",
    3,
    "Mumbai",
    "A city apartment elevated with elegant designer doors and a muted, luxurious material palette.",
    "photo-1600607687939-ce8a6c25118c",
  ],
  [
    "Sliding Wardrobe Suite",
    "sliding-wardrobe-suite",
    4,
    "Hyderabad",
    "A restful bedroom suite with bespoke sliding wardrobes, integrated mirrors and efficient storage.",
    "photo-1616486338812-3dadae4b4ace",
  ],
  [
    "ACP Commercial Elevation",
    "acp-commercial-elevation",
    5,
    "Bengaluru",
    "A clean commercial facade finished in durable ACP panels with crisp lines and a confident street presence.",
    "photo-1486406146926-c627a92ad1ab",
  ],
];
const testimonials = [
  [
    "Ananya Reddy",
    "Homeowner",
    "The team understood the feel we wanted and brought every detail together beautifully. The finished home feels both elegant and effortless.",
  ],
  [
    "Karthik Menon",
    "Business owner",
    "From the first discussion to installation, the process was thoughtful and professional. The new office feels polished and welcoming.",
  ],
  [
    "Meera Shah",
    "Homeowner",
    "Our wardrobes and doors have transformed the bedrooms. The finish is excellent and the team was attentive throughout.",
  ],
];

try {
  await connectToMongoDB();
  const categoryDocs = [];
  for (let i = 0; i < categories.length; i++) {
    const [name, slug] = categories[i];
    categoryDocs[i] = await Category.findOneAndUpdate(
      { slug },
      { $setOnInsert: { name, slug, order: i + 1, isActive: true } },
      { upsert: true, new: true },
    );
  }
  for (let i = 0; i < services.length; i++) {
    const [title, slug, description, features, image] = services[i];
    await Service.updateOne(
      { slug },
      {
        $setOnInsert: {
          title,
          slug,
          description,
          details: features,
          features,
          image: `https://images.unsplash.com/${image}?auto=format&fit=crop&w=1200&q=80`,
          coverImage: `https://images.unsplash.com/${image}?auto=format&fit=crop&w=1200&q=80`,
          published: true,
          isActive: true,
          order: i + 1,
        },
      },
      { upsert: true },
    );
  }
  for (let i = 0; i < projects.length; i++) {
    const [title, slug, categoryIndex, location, description, image] =
      projects[i];
    const category = categoryDocs[categoryIndex];
    const url = `https://images.unsplash.com/${image}?auto=format&fit=crop&w=1600&q=80`;
    await Project.updateOne(
      { slug },
      {
        $set: {
          category: category.name,
          categoryId: category._id,
          categoryName: category.name,
        },
        $setOnInsert: {
          title,
          slug,
          location,
          description,
          images: [{ url, alt: title, isCover: true }],
          coverImage: { url },
          youtubeUrls: [
            {
              url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
              videoId: "dQw4w9WgXcQ",
              title: `${title} walkthrough`,
            },
          ],
          videos: ["https://www.youtube.com/watch?v=dQw4w9WgXcQ"],
          isFeatured: i < 3,
          featured: i < 3,
          isPublished: true,
          published: true,
        },
      },
      { upsert: true },
    );
  }
  for (let i = 0; i < testimonials.length; i++) {
    const [name, role, quote] = testimonials[i];
    await Testimonial.updateOne(
      { name },
      {
        $setOnInsert: {
          name,
          role,
          quote,
          rating: 5,
          isActive: true,
          order: i + 1,
        },
      },
      { upsert: true },
    );
  }
  const email = (
    process.env.SEED_ADMIN_EMAIL ||
    process.env.ADMIN_EMAIL ||
    "admin@svdesign.in"
  ).toLowerCase();
  let admin = await User.findOne({ email });
  if (!admin) {
    const fallback =
      !process.env.SEED_ADMIN_PASSWORD && !process.env.ADMIN_PASSWORD;
    const password =
      process.env.SEED_ADMIN_PASSWORD ||
      process.env.ADMIN_PASSWORD ||
      "ChangeMe123!";
    admin = await User.create({
      name: process.env.ADMIN_NAME || "SV Design Admin",
      email,
      passwordHash: await bcrypt.hash(password, 12),
      role: "admin",
    });
    if (fallback)
      console.warn(
        "Using development admin credentials. Email: admin@svdesign.in | Password: ChangeMe123! Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD before deployment.",
      );
  }
  await Settings.updateOne(
    { key: "main" },
    {
      $setOnInsert: {
        key: "main",
        companyName: "SV Design & Profile Solutions",
        quoteModalDelaySeconds: 12,
        heroImages: [],
      },
    },
    { upsert: true },
  );
  console.log(`Seed complete. Admin email: ${email}`);
} catch (error) {
  if (error.code === "MONGO_SRV_LOOKUP_FAILED") {
    console.error("Seed failed:", error.message);
  } else if (
    error.code === "ECONNREFUSED" ||
    error.code === "ENOTFOUND" ||
    error.cause?.code === "ECONNREFUSED" ||
    error.cause?.code === "ENOTFOUND"
  ) {
    console.error(
      "Seed could not reach MongoDB DNS. Verify the Atlas cluster hostname in MONGODB_URI and confirm the machine DNS/network can resolve its SRV record.",
    );
  } else {
    console.error("Seed failed:", error.message);
  }
  process.exitCode = 1;
} finally {
  await disconnectFromMongoDB();
}
