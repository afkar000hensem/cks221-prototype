# DyslexiLearn: setup guide (Windows)

## 1. Install the tools (once)
1. **Git:** https://git-scm.com/download/win
2. **Node.js (LTS):** https://nodejs.org (22.12 or newer)
3. **VS Code:** https://code.visualstudio.com
4. **PostgreSQL:** https://www.postgresql.org/download/windows/
   - Keep **PostgreSQL Server** and **Command Line Tools** ticked.
   - Keep port **5432**.
   - Choose a password using letters and numbers only, and remember it.

Restart your computer or reopen VS Code after installing.

VS Code does not include the database. PostgreSQL must be installed as above.
To look at your tables inside VS Code (optional), press `Ctrl+Shift+X` and install
**PostgreSQL** by Microsoft. Connect with server `localhost`, user `postgres`,
your password, database `dyslexilearn` (after step 3).

## 2. Get the code
In VS Code: **Terminal > New Terminal**.

    cd $HOME\Documents
    git clone PASTE_REPO_URL_HERE cks221-prototype
    cd cks221-prototype

Then **File > Open Folder** and pick `cks221-prototype`.
If you already cloned it, run `git pull` in that folder instead.

## 3. Create the database (once)
    $createdb = (Get-ChildItem "C:\Program Files\PostgreSQL\*\bin\createdb.exe" | Select-Object -Last 1).FullName
    & $createdb -U postgres -h localhost dyslexilearn

Type your PostgreSQL password. Nothing shows while you type.

## 4. Set up the backend
    cd backend
    npm.cmd install
    code .env

Paste this into `.env`, change the three values and save:

    DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/dyslexilearn
    JWT_SECRET=PASTE_A_LONG_RANDOM_TEXT
    SEED_PASSWORD=ChooseADemoPassword

Make the random text with:

    node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

**Never commit or share `.env`.**

## 5. Create the tables (once)
The database from step 3 is still empty. Choose **one** way. Do not do both.

**Way A: one command (easiest).** In the `backend` folder:

    node --env-file=.env setup.js PostgreSQL_Table.sql

You should see `Tables created`. The script runs the SQL file for you, so there is nothing to copy.

**Way B: paste into a query window.**
1. In the VS Code PostgreSQL extension, connect to your server.
2. Right-click the **dyslexilearn** database and choose **New Query**.
3. Open `backend/PostgreSQL_Table.sql`, press `Ctrl+A`, then `Ctrl+C`.
4. Paste into the query window and press `F5` (or right-click > **Run Query**).

Check that the query window is on **dyslexilearn**, not `postgres`.

## 5b. Add the sample data (once)
Do this after either way. In the `backend` folder:

    node --env-file=.env seed-all.js
    node --env-file=.env upgrade.js

It prints how many rows each table has, for example `users`, `classes` and `activities`.

## 6. Run the program (every time)
Terminal 1, backend (leave it running):

    cd $HOME\Documents\cks221-prototype\backend
    node --env-file=.env server.js

Terminal 2, click **+** (leave it running):

    cd $HOME\Documents\cks221-prototype\frontend
    npm.cmd install
    npm.cmd run dev

Open http://localhost:5173

To stop a server, click its terminal and press `Ctrl+C`.

## 7. Logins
| Who | How |
|---|---|
| Admin | **Teacher / Admin** button: `admin` + your SEED_PASSWORD |
| Teacher, Class A | `aina` + your SEED_PASSWORD |
| Teacher, Class B | `farid` + your SEED_PASSWORD |

| Child | Class | Pictures, in order |
|---|---|---|
| Adam | A | cat, sun, ball |
| Mira | A | dog, star, fish |
| Haziq | A | fish, ball, cat |
| Sofia | B | star, sun, dog |
| Danial | B | ball, cat, star |

## 8. Common problems
| Message | Fix |
|---|---|
| `ECONNREFUSED ...5432` | Open **Services** in Windows and start `postgresql-x64-...` |
| `password authentication failed` | Fix the password in `.env` |
| `database "dyslexilearn" does not exist` | Do step 3 |
| `relation "users" does not exist` | Do step 5 |
| `relation "users" already exists` | Tables are there. Skip step 5 and do 5b |
| `secretOrPrivateKey must have a value` | Check `JWT_SECRET` in `.env` |
| `running scripts is disabled` | Use `npm.cmd` instead of `npm` |
| `'vite' is not recognized` | Run `npm.cmd install` in `frontend` |
| `Could not read package.json` | You are in the wrong folder: `cd` into `backend` or `frontend` |
| "Cannot reach the server" | Start the backend (step 6) |
| `EADDRINUSE ...3000` | The backend is already running in another terminal |