<div align="center">
  <img src="public/meetly.svg" alt="Meetly logo" width="88" />
  <h1>Meetly</h1>
  <p>Create a video meeting, invite people, and talk in your browser.</p>
  <p>
    <a href="https://meetly.onrender.com/">Live site</a> ·
    <a href="#run-it-locally">Run it locally</a> ·
    <a href="#how-it-works">How it works</a>
  </p>
</div>

![A Meetly call with four people](docs/screenshots/call.png)

## Features

- **Group and one-on-one calls** with video, audio and screen sharing
- **Camera preview** before you join, so you can check how you look
- **Private meetings** that only the people you invite can enter
- **Open meetings** that guests can join from a link, without an account
- **Live meeting lists** that show new invitations without a refresh
- **Edit or cancel** any meeting you created
- **Google login**, dark mode, and layouts for phone, tablet and desktop

## Screenshots

| Home | My meetings |
|---|---|
| ![Home page](docs/screenshots/home.png) | ![List of meetings](docs/screenshots/my-meetings.png) |

| Create a meeting | Dark mode |
|---|---|
| ![Form for a new video conference](docs/screenshots/create-meeting.png) | ![Home page in dark mode](docs/screenshots/dark-mode.png) |

<p align="center">
  <img src="docs/screenshots/mobile-home.png" alt="Home page on a phone" width="260" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/mobile-meetings.png" alt="My meetings on a phone" width="260" />
</p>

## Built with

| Part | Tools |
|---|---|
| Interface | React 18, React Router, Redux Toolkit, SCSS |
| Login and data | Firebase Authentication, Cloud Firestore |
| Video calls | LiveKit |
| Server | Node.js |
| Build | Vite |

## How it works

1. You log in with Google and create a meeting, which is saved in Firestore.
2. When someone clicks **Join**, the browser asks the Meetly server for a pass.
3. The server checks their login, the invitation, the date and whether the meeting is full.
4. If everything is fine, it signs a short-lived pass and the browser connects to LiveKit.

The LiveKit secret stays on the server and is never sent to the browser.

## Run it locally

You need [Node.js](https://nodejs.org/) 20.12 or newer, and free
[Firebase](https://console.firebase.google.com/) and
[LiveKit Cloud](https://cloud.livekit.io/) accounts.

**1. Get the code**

```bash
git clone https://github.com/thesunnymallick/meetly.git
cd meetly
npm install
```

**2. Set up Firebase**

- Create a project, turn on **Google** under Authentication, and create a Firestore database.
- Put your project's settings in `src/Utils/firebaseConfig.js`.
- Set `PROJECT_ID` in `server/token.js` to your Firebase project ID.

**3. Set up LiveKit**

Create a project, then create an API key in its settings.

**4. Create a `.env` file** in the project folder

```bash
VITE_REACT_APP_FB_API_KEY=your-firebase-web-api-key
VITE_REACT_APP_HOST=http://localhost:3000
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=your-livekit-key
LIVEKIT_API_SECRET=your-livekit-secret
```

> [!WARNING]
> Don't add `VITE_` to the LiveKit names. Vite can publish variables that start with
> `VITE_` in the browser code, which would expose your secret.

**5. Start it**

```bash
npm run dev
```

Open http://localhost:3000.

## Deploy

Meetly needs a Node server, so on Render choose a **Web Service**, not a Static Site.

| Setting | Value |
|---|---|
| Build command | `npm install && npm run build` |
| Start command | `npm start` |
| Environment variables | The same five as in `.env`, with `VITE_REACT_APP_HOST` set to your site's address |

Then add your site's domain under **Authentication → Settings → Authorized domains** in
Firebase, or Google login won't work.

## Project structure

```
server/            Checks who may join a call, and serves the built app
src/
  Components/      Shared parts: header, meeting form, meeting list, logo
  Hooks/           Login state, live meetings, user names
  Pages/           Login, home, create meeting, meeting lists, call
  Redux/           User and theme state
  Style/           Colours and shared styles
  Utils/           Firebase setup, dates and meeting rules
DESIGN.md          The design system the interface follows
```

## Author

**Sunny Mallick**

[Portfolio](https://sunnymallick.vercel.app/) ·
[LinkedIn](https://www.linkedin.com/in/thesunnymallick/) ·
[Instagram](https://www.instagram.com/themallicksunny/)
