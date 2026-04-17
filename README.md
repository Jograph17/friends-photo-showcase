# Friends Photo Showcase

This project is a beginner-friendly website that:

- shows photos of your friends
- requires a viewer password before anyone can see the gallery
- lets only you upload real image files
- updates the gallery through WebSockets
- can be deployed on Render

## What is in this project

- `server.js`
  Runs the website server and the WebSocket server.
- `public/index.html`
  The main gallery page.
- `public/admin.html`
  A private page where only you upload new pictures.
- `public/gallery.json`
  The saved list of gallery items.
- `public/uploads/`
  The folder where uploaded image files are stored.
- `render.yaml`
  A Render config file so deployment is easier.

## Full beginner guide

### Part 1: Download and install what you need

1. Install **Node.js** on your computer.
   - Go to [https://nodejs.org](https://nodejs.org)
   - Download the **LTS** version
   - Run the installer
   - Keep clicking `Next` until it finishes

2. Install **Git** on your computer.
   - Go to [https://git-scm.com/downloads](https://git-scm.com/downloads)
   - Download Git for Windows
   - Run the installer
   - The default options are fine

3. Make a **GitHub account** if you do not already have one.
   - Go to [https://github.com](https://github.com)
   - Sign up

4. Make a **Render account** if you do not already have one.
   - Go to [https://render.com](https://render.com)
   - Sign up, usually with GitHub

### Part 2: Open this project on your computer

1. Put this project folder somewhere easy to find.

2. Open the folder in your code editor.
   - If you use Visual Studio Code:
   - Open VS Code
   - Click `File`
   - Click `Open Folder`
   - Choose this project folder

3. Open a terminal in the project folder.
   - In VS Code, click `Terminal`
   - Click `New Terminal`

### Part 3: Install the project packages

1. In the terminal, type this:

```powershell
npm install
```

2. Press `Enter`.

3. Wait until it finishes.
   - This downloads the packages the project needs.
   - It should create a `node_modules` folder.

### Part 4: Set the two passwords

This project now uses two different passwords:

- `VIEWER_PASSWORD`
  Anyone who wants to open the website needs this one.
- `ADMIN_PASSWORD`
  Only you should know this one. It lets you open the upload page.

#### If you are testing on your own computer

In PowerShell, type this:

```powershell
$env:VIEWER_PASSWORD="a-password-for-friends"
$env:ADMIN_PASSWORD="a-secret-password-only-for-you"
```

Pick your own real passwords.

#### If you are using Render

Later, in Render, you must add both of these environment variables:

- Key: `VIEWER_PASSWORD`
- Key: `ADMIN_PASSWORD`

### Part 5: Run the website on your own computer

1. In the terminal, type this:

```powershell
npm start
```

2. Press `Enter`.

3. Wait for a message like:

```text
Server listening on port 3000
```

4. Open your web browser.

5. Go to:

```text
http://localhost:3000
```

6. You should now see the gallery website.

When the browser asks for login details:

- username: you can type anything
- password: enter your `VIEWER_PASSWORD`

### Part 6: Upload your own image files

1. While the app is running, open this page in your browser:

```text
http://localhost:3000/admin.html
```

2. Fill in:
   - Friend name
   - Caption
   - Image file

3. Click `Upload photo`.

4. Go back to:

```text
http://localhost:3000
```

5. Your photo should now appear in the gallery.

When you open `/admin.html`, the browser will ask for a username and password.

- You can type anything for the username
- For the password, enter the `ADMIN_PASSWORD` you set

Do not share the admin password with your friends.
Only share the viewer password with people allowed to see the gallery.

### Part 7: Understand where your pictures are saved

When you upload a file:

- the image file is saved inside `public/uploads/`
- the photo details are saved inside `public/gallery.json`

That means this project stores your gallery in the project folder itself.

## Important note about Render uploads

Render can run this website, but on many hosting setups, files uploaded after
deployment are **not permanent** unless you use a database or cloud storage.

This means:

- uploaded files may disappear if the service restarts or redeploys
- for a serious long-term site, you should later move images to cloud storage

For learning and testing, this version is completely fine.

If you want a stronger version later, the next upgrade would be:

- Cloudinary for image storage
- or AWS S3 for image storage
- and a database to save the photo list

## Part 8: Put the project on GitHub

1. Open a terminal in the project folder.

2. If this folder is not already a git repo, run:

```powershell
git init
```

3. Add all files:

```powershell
git add .
```

4. Make your first commit:

```powershell
git commit -m "Initial photo showcase site"
```

5. Go to GitHub and create a new repository.
   - Click `New`
   - Give it a name like `friends-photo-showcase`
   - Keep it public or private, your choice
   - Create the repository

6. GitHub will show commands to connect your local project.
   They usually look like this:

```powershell
git remote add origin https://github.com/YOUR-USERNAME/friends-photo-showcase.git
git branch -M main
git push -u origin main
```

7. Replace `YOUR-USERNAME` with your real GitHub username.

8. Press `Enter` after each command.

## Part 9: Deploy on Render

1. Go to [https://render.com](https://render.com)

2. Log in.

3. Click `New +`

4. Click `Web Service`

5. Connect your GitHub account if Render asks.

6. Choose the GitHub repository for this project.

7. Render may detect the `render.yaml` file automatically.
   If it does, that is good.

8. If Render asks for settings, use:
   - Environment: `Node`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Environment Variables:
     - `VIEWER_PASSWORD`
     - `ADMIN_PASSWORD`

9. Click `Create Web Service` or `Deploy`.

10. Wait for Render to finish deploying.

11. When it is done, Render will give you a website URL.
   It may look something like:

```text
https://friends-photo-showcase.onrender.com
```

12. Open that URL.

13. Your website should be live.

14. When someone opens the website, the browser will ask for the viewer password.
15. Only you should know the admin page password.

### Private admin page on Render

If your website URL is:

```text
https://friends-photo-showcase.onrender.com
```

then your upload page will be:

```text
https://friends-photo-showcase.onrender.com/admin.html
```

When you open that page, Render will ask for your password through the browser.
Use your admin password there, not the viewer password.

Your friends should only get:

- the main website link
- the viewer password

Do not give them:

- the admin password

## Part 10: How to update the website later

If you change the code on your computer:

1. Save the files
2. Run:

```powershell
git add .
git commit -m "Describe your changes"
git push
```

3. Render will usually redeploy automatically

## Common problems and fixes

### `npm` is not recognized

Node.js is probably not installed correctly.

Fix:

- reinstall Node.js
- close and reopen the terminal

### The site opens but images do not upload

Check:

- you chose a real image file
- the file is under 8 MB
- the server is still running
- you entered the correct admin password

### The website keeps asking for a password

Check:

- for the main gallery, use `VIEWER_PASSWORD`
- for `/admin.html`, use `ADMIN_PASSWORD`
- if you changed a password, restart the app locally or redeploy on Render

### The site works locally but not on Render

Check:

- the GitHub repo has all your files
- Render used `npm install`
- Render used `npm start`

### Uploaded images disappear on Render

That is a hosting limitation of this simple version.

Fix later by using cloud storage.

## What to do next if you want this to be better

After you are comfortable with this version, the best next upgrades are:

1. Store images in Cloudinary or S3
2. Store photo data in a database
3. Add delete and edit buttons
4. Add albums for different friend groups
