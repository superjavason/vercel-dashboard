# Vercel Project Manager

A web application for batch managing and deleting Vercel projects.

## Features

- 🔐 Secure token authentication
- 📋 One-click fetch of all project lists
- ✅ Batch selection of projects to delete
- 🗑️ Safe deletion confirmation mechanism
- 📊 Real-time deletion progress display
- 🎨 Modern user interface

## Quick Start

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Run Development Server

```bash
pnpm dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Get Vercel Token

1. Visit [Vercel Settings - Tokens](https://vercel.com/account/tokens)
2. Create a new token
3. Copy the token and paste it into the application

## Usage

1. **Enter Token**
   - Paste your Vercel API Token in the first input field
   - Click the "Fetch Projects" button

2. **Select Projects**
   - Use checkboxes to select projects to delete
   - Use "Select All" / "Deselect All" buttons for quick operations

3. **Delete Projects**
   - Click the "Delete Selected" button
   - Confirm the deletion operation
   - View real-time deletion progress

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **API**: Vercel SDK (@vercel/sdk)
- **Notifications**: Sonner

## Security Notes

⚠️ **Important**: 
- Token is only used on the client side and is not stored
- It's recommended to use a token with appropriate permissions
- Deletion operations are irreversible, please proceed with caution

## Project Structure

```
vercel/
├── app/
│   ├── api/
│   │   └── projects/
│   │       └── route.ts        # API routes: fetch and delete projects
│   ├── page.tsx                # Main page
│   ├── layout.tsx              # Root layout
│   └── globals.css             # Global styles
├── components/
│   └── ui/                     # UI components (shadcn/ui)
├── lib/
│   └── utils.ts                # Utility functions
└── package.json
```

## API Endpoints

### POST /api/projects
Fetch project list

**Request Body**:
```json
{
  "token": "your-vercel-token"
}
```

**Response**:
```json
{
  "projects": [
    {
      "id": "project-id",
      "name": "project-name",
      "createdAt": 1234567890
    }
  ]
}
```

### DELETE /api/projects
Delete specified project

**Request Body**:
```json
{
  "token": "your-vercel-token",
  "projectId": "project-id"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Project project-id has been successfully deleted"
}
```

## Deployment

### Vercel (Recommended)

```bash
pnpm vercel
```

### Other Platforms

```bash
pnpm build
pnpm start
```

## License

MIT
