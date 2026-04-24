# BFHL Hierarchy API

This project is a small web app that lets you enter parent-child edges and shows the resulting hierarchy.

## What is included

- Backend API at `POST /bfhl`
- Simple frontend page at `/`
- Edge validation for formats like `A->B`
- Duplicate edge detection
- Cycle detection
- Summary of trees and depth

## Run on your machine

Open a terminal inside `Bajaj`, then run:

```bash
npm install
npm start
```

Then open this in your browser:

```text
http://localhost:4000
```

Type your edges with one entry per line, for example:

```text
A->B
A->C
B->D
```

Press the button and the page will show the API response.

## Deploy on Netlify

This project is ready to deploy on Netlify with a serverless function for `/bfhl`.

Steps:

1. Push the repository to GitHub.
2. Go to Netlify and log in.
3. Click "Add new site" → "Import from Git".
4. Choose your GitHub repo.
5. Set the build settings:
   - Build command: leave blank
   - Publish directory: `public`
6. Deploy the site.

After deployment, your frontend URL will be the Netlify site URL and the same URL will also serve `/bfhl`.

Example:

- Frontend: `https://your-site.netlify.app`
- API: `https://your-site.netlify.app/bfhl`

## API example

Request body:

```json
{ "data": ["A->B", "A->C", "B->D"] }
```

Response example:

```json
{
  "user_id": "johndoe_17091999",
  "email_id": "john.doe@college.edu",
  "college_roll_number": "21CS1001",
  "hierarchies": [
    {
      "root": "A",
      "tree": { "A": { "B": { "D": {} }, "C": {} } },
      "depth": 3
    }
  ],
  "invalid_entries": [],
  "duplicate_edges": [],
  "summary": {
    "total_trees": 1,
    "total_cycles": 0,
    "largest_tree_root": "A"
  }
}
```

## Update your credentials

If you want to use different identity values, open `server.js` and change:

- `USER_ID`
- `EMAIL_ID`
- `COLLEGE_ROLL_NUMBER`
