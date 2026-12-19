# SV Design — Full-stack Website

A responsive premium portfolio and lead-generation website for SV Design, built with React, TypeScript, Vite, Tailwind CSS, Node.js, Express and MongoDB.

## Features

### Public website
- Premium dark charcoal, warm ivory and champagne-gold visual system
- Home page with hero, service highlights, featured projects, testimonials and enquiry CTA
- Projects page with category filtering and project detail modal
- Services page covering all six SV Design service categories
- Contact page with enquiry form, phone/email/WhatsApp placeholders
- Responsive mobile navigation and floating WhatsApp action

### Admin dashboard
- Admin login
- Overview dashboard with project and enquiry counts
- Create, edit, publish/unpublish and delete projects
- Manage project image URLs and YouTube video URLs
- Manage service content and visibility
- View enquiries, update enquiry status and delete enquiries
- Change website contact details and WhatsApp number

### Backend
- Express REST API
- MongoDB models for users, projects, services, enquiries and settings
- JWT authentication
- Password hashing with bcrypt
- Input validation and basic rate limiting
- Local image upload endpoint (optional; image URLs can also be used)

## Requirements

- Node.js 20 or newer
- npm 10 or newer
- MongoDB Community Server or MongoDB Atlas connection string

## 1. Install

Open a terminal in the project folder:

```bash
cd server
cp .env.example .env
npm install
```

Edit `server/.env` and set `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

Then:

```bash
npm run seed
npm run dev
```

In another terminal:

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Open the Vite URL shown in the terminal (normally http://localhost:5173).

The API runs on http://localhost:5000.

## 2. First admin login

Use the `ADMIN_EMAIL` and `ADMIN_PASSWORD` values configured in `server/.env`.

The seed command creates the first admin user and inserts the six service categories plus sample projects. Run the seed command again only if you want to refresh initial sample data; it will not overwrite an existing admin account.

## 3. Environment variables

### server/.env

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/sv-design
JWT_SECRET=replace-this-with-a-long-random-secret
JWT_EXPIRES_IN=7d
ADMIN_NAME=SV Design Admin
ADMIN_EMAIL=admin@svdesign.in
ADMIN_PASSWORD=ChangeMe123!
CLIENT_URL=http://localhost:5173
```

### client/.env

```env
VITE_API_URL=http://localhost:5000/api
VITE_WHATSAPP_NUMBER=919876543210
```

Replace the sample WhatsApp number, phone, email, address, logo and project images with SV Design's real business details.

## 4. Uploading project images

The admin project form accepts image URLs. The backend also exposes:

`POST /api/uploads`

It accepts an authenticated multipart upload with the field name `image` and stores files under `server/uploads`. The response contains a URL such as `/uploads/example.webp`.

For production, use Cloudinary or another object-storage service instead of local disk because local files may be lost when a hosting instance is redeployed or scaled.

## 5. Production build

Build the frontend:

```bash
cd client
npm run build
```

The output is in `client/dist`.

Run the API in production:

```bash
cd server
npm start
```

Configure your hosting provider with the environment variables above. Set `CLIENT_URL` to the deployed frontend origin and `VITE_API_URL` to the deployed API URL before building the frontend.

## 6. Important pre-launch checklist

- Replace all sample project content and stock image URLs with real SV Design work.
- Verify all service descriptions, product claims and project locations.
- Update the contact details and WhatsApp number.
- Change the default admin password and use a unique JWT secret.
- Enable HTTPS.
- Configure MongoDB backups.
- Add a CAPTCHA or equivalent anti-spam service before advertising the enquiry form.
- Use Cloudinary/S3 for production image storage.
- Add a privacy policy explaining how enquiry details are used.
- Test the website on mobile devices.

## Project structure

```text
sv-design-website/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── lib/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── .env.example
│   └── package.json
├── server/
│   ├── src/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── seed.js
│   │   └── index.js
│   ├── uploads/
│   ├── .env.example
│   └── package.json
└── README.md
```

## Notes

This is a complete runnable starter implementation, not a deployed production service. Sample imagery is loaded from Unsplash URLs and should be replaced by SV Design's own project photography. The admin dashboard requires the API and MongoDB to be running.
