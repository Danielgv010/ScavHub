// npm run admin -- <discord username>            makes that user an admin
// npm run admin -- <discord username> --remove   takes it away
// Uses DATABASE_URL from .env. The user must have signed in once.
import "dotenv/config";
import pg from "pg";

const [username, flag] = process.argv.slice(2);
if (!username || (flag && flag !== "--remove")) {
  console.error("Usage: npm run admin -- <discord username> [--remove]");
  process.exit(1);
}
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
try {
  console.log(`Database: ${db.host}/${db.database}`);
  const { rowCount } = await db.query(`update "user" set is_admin = $1 where lower(username) = lower($2)`, [!flag, username]);
  if (rowCount) console.log(`${username} is ${flag ? "no longer" : "now"} an admin.`);
  else {
    console.error(`No user "${username}". Sign out and in again so your username gets saved.`);
    process.exitCode = 1;
  }
} finally {
  await db.end();
}
