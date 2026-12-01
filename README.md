\# Daymark Task Manager



A full-stack task manager with account registration, sign-in, and private task lists.



\## Features



\- Register and sign in with an email and password

\- Create, view, edit, complete, and delete tasks

\- Show only tasks owned by the signed-in account

\- Keep login tokens in an HTTP-only cookie

\- Hash account passwords before storing them



\## Technology



\- React and Vite

\- Node.js and Express

\- MongoDB Atlas and Mongoose

\- JSON Web Tokens and bcryptjs



\## Project structure



```text

client/

&#x20; src/

&#x20;   App.jsx

&#x20;   index.css

server/

&#x20; middleware/

&#x20;   auth.js

&#x20; models/

&#x20;   Task.js

&#x20;   User.js

&#x20; routes/

&#x20;   authRoutes.js

&#x20;   taskRoutes.js

&#x20; server.js

&#x20; .env

.gitignore

README.md

```



\## Setup



You need Node.js and a MongoDB Atlas database.



\### Backend



In a terminal opened at the main project folder, install the backend dependencies:



```powershell

cd server

npm.cmd install

```



Create a file named `.env` inside `server` with:



```text

PORT=5002

MONGODB\_URI=your\_private\_atlas\_connection\_string

JWT\_SECRET=your\_private\_random\_signing\_key

```



Use a connection string for a database named `barakah\_tasks`. Keep `.env` private; it should not be uploaded to GitHub.



Start the API:



```powershell

npm.cmd run dev

```



The API runs at `http://localhost:5002`.



\### Frontend



Open a second terminal at the main project folder, then run:



```powershell

cd client

npm.cmd install

npm.cmd run dev -- --port 5174

```



Open `http://localhost:5174/` in your browser.



\## API endpoints



\### Authentication



| Method | Endpoint | Purpose |

|---|---|---|

| POST | `/api/auth/register` | Create an account and sign in |

| POST | `/api/auth/login` | Sign in |

| POST | `/api/auth/logout` | Sign out |

| GET | `/api/auth/me` | Get the current signed-in account |



\### Tasks



All task endpoints require a signed-in account.



| Method | Endpoint | Purpose |

|---|---|---|

| GET | `/api/tasks` | List the signed-in user's tasks |

| POST | `/api/tasks` | Create a task |

| PUT | `/api/tasks/:id` | Update a task |

| DELETE | `/api/tasks/:id` | Delete a task |



\## Account and task privacy



Passwords are hashed with bcryptjs. The API uses a signed JWT in an HTTP-only cookie and checks the account before serving task routes. Task queries are scoped to the signed-in user's account.



\## Manual verification



The app was checked in a browser for account registration and sign-in, task creation, completion, editing, deletion, and task separation between two test accounts.

