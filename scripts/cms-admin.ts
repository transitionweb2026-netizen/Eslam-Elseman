/**
 * Decides who may use the dashboard. The person must already have an account:
 * create it in Supabase > Authentication > Users > Add user (never on the website).
 *
 *   npm run cms:admin -- list
 *   npm run cms:admin -- add owner@example.com "Display name"
 *   npm run cms:admin -- disable owner@example.com
 *   npm run cms:admin -- reset-password owner@example.com   (forgotten password: prints a temporary one)
 */
import { randomBytes } from "node:crypto";
import { connect, stop } from "./cms-env";

const [command = "list", rawEmail = "", name = ""] = process.argv.slice(2);
const email = rawEmail.trim().toLowerCase();
const client = connect();

async function findUser() {
  for (let page = 1; ; page++) {
    const { data, error } = await client.auth.admin.listUsers({ page, perPage: 200 });
    if (error) stop(`could not read the accounts: ${error.message}`);
    const user = data.users.find((entry) => entry.email?.toLowerCase() === email);
    if (user || data.users.length < 200) return user;
  }
}

if (command === "list") {
  const { data, error } = await client.from("admin_users").select("email,display_name,role,is_active").order("created_at");
  if (error) stop(error.message);
  if (data.length === 0) console.log("No administrators yet. Add one with: npm run cms:admin -- add <email>");
  for (const row of data) console.log(`${row.is_active ? "active  " : "disabled"}  ${row.email}  ${row.display_name ?? ""}`);
} else if (command === "add") {
  if (!/^\S+@\S+\.\S+$/.test(email)) stop('write the email, e.g. npm run cms:admin -- add owner@example.com "Name"');
  const user = await findUser();
  if (!user) stop(`there is no account for ${email}. Create it first: Supabase > Authentication > Users > Add user.`);
  const { error } = await client
    .from("admin_users")
    .upsert({ user_id: user.id, email, is_active: true, role: "owner", ...(name && { display_name: name }) }, { onConflict: "user_id" });
  if (error) stop(error.message);
  console.log(`${email} can now sign in at /admin/login`);
} else if (command === "disable") {
  const { data, error } = await client.from("admin_users").update({ is_active: false }).eq("email", email).select("email");
  if (error) stop(error.message);
  if (data.length === 0) stop(`${email} is not an administrator.`);
  console.log(`${email} can no longer use the dashboard.`);
} else if (command === "reset-password") {
  // There is deliberately no "forgot password" page on the website: whoever holds the secret key resets it here.
  const { data: admin, error: readError } = await client.from("admin_users").select("user_id").eq("email", email).maybeSingle();
  if (readError) stop(readError.message);
  if (!admin) stop(`${email} is not an administrator.`);
  const password = randomBytes(15).toString("base64url");
  const { error } = await client.auth.admin.updateUserById(admin.user_id, { password });
  if (error) stop(error.message);
  console.log(`Temporary password for ${email} (shown only this once):\n\n  ${password}\n\nSign in at /admin/login, then set your own password on the "My account" page.`);
} else stop(`unknown command "${command}". Use list, add, disable or reset-password.`);
