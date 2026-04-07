# HBMS
Boarding House Management System - Full Platform

# **Boarding House Management System - Full Platform**

### **Core Features by User Type**

### **For Owners/Managers (Admin Panel - Web Priority)**

1. **Dashboard**
    - Revenue overview (monthly/yearly)
    - Occupancy rates
    - Pending payments visualization
    - Maintenance request status
2. **Room Management**
    - Room inventory (available, occupied, under maintenance)
    - Pricing per room type
    - Photo gallery for each room
    - Amenities tracking
3. **Tenant Management**
    - Tenant profiles (contact info, emergency contacts, ID copies)
    - Lease agreements (digital signing)
    - Payment history per tenant
    - Move-in/move-out tracking
4. **Financial Management**
    - Automated rent invoicing
    - Payment tracking (paid, pending, overdue)
    - Expense tracking (utilities, maintenance, repairs)
    - Generate financial reports
    - Integration with GCash/PayMaya/bank transfers
5. **Communication**
    - Announcements broadcast (water interruption, etc.)
    - Direct messaging with tenants
    - Automated payment reminders
6. **Maintenance Tracking**
    - Maintenance request queue
    - Assign tasks to staff
    - Track completion and costs

### **For Tenants/Boarders (Mobile-First)**

1. **Room Browsing**
    - Search available rooms by location/price
    - View photos, amenities, house rules
    - Virtual tours (optional)
    - Read reviews from current/past tenants
2. **Booking & Application**
    - Online application form
    - Upload requirements (ID, proof of enrollment/employment)
    - Security deposit payment
    - Digital contract signing
3. **Tenant Portal**
    - View lease details and payment due dates
    - Payment history
    - Pay rent via GCash/PayMaya/online banking
    - Download receipts
4. **Maintenance Requests**
    - Submit requests with photos
    - Track request status
    - Rate service completion
5. **Communication**
    - Receive announcements
    - Chat with landlord/manager
    - House rules and contact directory

## **Technical Architecture**

### **Tech Stack Recommendation**

**Frontend:**

- **Web (Admin):** React + TypeScript + Tailwind CSS
- **Mobile (Tenant):** React Native (iOS + Android from one codebase)
- **Shared UI Components:** Design system for consistency

**Backend:**

- **API:** Node.js + Express or Next.js API routes
- **Database:** PostgreSQL (structured data) + Redis (caching)
- **File Storage:** AWS S3 or Cloudinary (photos, documents)
- **Authentication:** JWT + OAuth (Google/Facebook login)

**Payments:**

- PayMongo API (supports GCash, PayMaya, cards, online banking)
- Xendit or Paynamics as alternatives

**Real-time Features:**

- Socket.io or Firebase for chat/notifications
- Push notifications: Firebase Cloud Messaging

**Hosting:**

- Backend: Railway, Render, or DigitalOcean
- Frontend: Vercel or Netlify
- Database: Supabase or managed PostgreSQL