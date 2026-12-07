import {sql} from "drizzle-orm";

import {db} from "../src/db/index.js";

export async function clearDB(){

    await db.execute(
        sql`TRUNCATE TABLE flashcards, collections, users RESTART IDENTITY CASCADE`
    );
}