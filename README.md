# VI Studio — Solar EPC Management (`Solar_EPC_VIStudio`)

A full-stack **Solar EPC Project Management** platform rebranded and themed for **Virtual Intelligence Studio (VI Studio)** to track solar leads, documents, workflows, DISCOM inspections, installation schedules, inventory stock, expenses, GST invoices, and subsidy disbursement.

## Brand & Theme
- **Brand:** Virtual Intelligence Studio (VI Studio)
- **Theme:** Cyber Navy (`#070B1E`), Electric Cyan (`#0284C7`), Royal Blue (`#2563EB`), Electric Violet (`#7C3AED`)
- **Cloudflare Worker Name:** `vi-solar-mgmt`

## Stack
- **Frontend:** React + Vite + Tailwind CSS + Recharts + jsPDF
- **Cloudflare Deployment:** Cloudflare Workers + Static Assets + KV-ready API (`worker.js` + `wrangler.jsonc`)
- **Local / Self-Hosted Backend:** Node.js + Express.js + MongoDB (with Mongoose models & embedded MongoDB / demo-mode fallback)
- **Auth:** JWT-based login (Web Crypto HS256 on Workers; `jsonwebtoken` on Express)
- **Email:** Nodemailer reminder service (Express backend)

## Demo Users
| Role | Primary Email | Legacy Alias | Password |
| --- | --- | --- | --- |
| Admin | `admin@vistudio.com` | `admin@solar.com` | `admin123` |
| Operations | `ops@vistudio.com` | `ops@solar.com` | `ops123` |
| BDM | `bdm@vistudio.com` | `bdm@solar.com` | `bdm123` |

## Run Locally
```bash
npm install
npm install --prefix server
npm install --prefix client
npm run dev
```

Frontend runs on `http://localhost:5173` and Express API runs on `http://localhost:5050`.

## Build & Deploy to Cloudflare Workers (`vi-solar-mgmt`)
```bash
npm run build:client
npm run deploy
```

## Key Features
- Multi-role dashboards for **Admin**, **Operations**, and **BDM**
- End-to-end 24-stage solar EPC pipeline from **Project Initiated** to **Subsidy Disbursed**
- Lead CRM with status workflow, communication logs, audit trail, and conversion to projects
- Customer management with details, linked projects, and documents
- **Inspection Report Form (FORM - 3)** with PDF export (Puppeteer locally, jsPDF fallback on Cloudflare)
- Inventory stock in/out management with healthy/low-stock indicators
- Expense tracking with project-level profit/loss
- GST Tax Invoice builder with VI Studio branded PDF export & payment tracking
- Team/user management and company settings (logo, GSTIN, bank details, toggles)
