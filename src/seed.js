import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "./db/index.js";
import { users, collections, flashcards, } from "./db/schema.js";
async function seed() {
    try {
        const email = "demo@example.com";
        const password = "password123";
        await db.delete(users).where(eq(users.email, email));
        const passwordHash = await bcrypt.hash(password, 10);
        const [user] = await db
            .insert(users)
            .values({
            email,
            passwordHash,
        })
            .returning();
        if (!user) {
            throw new Error("Failed to create demo user");
        }
        const [biologyCollection] = await db
            .insert(collections)
            .values({
            userId: user.id,
            title: "Biology",
        })
            .returning();
        if (!biologyCollection) {
            throw new Error("Failed to create Biology collection");
        }
        const [programmingCollection] = await db
            .insert(collections)
            .values({
            userId: user.id,
            title: "Programming",
        })
            .returning();
        if (!programmingCollection) {
            throw new Error("Failed to create Programming collection");
        }
        await db.insert(flashcards).values([
            {
                collectionId: biologyCollection.id,
                frontText: "What is the powerhouse of the cell?",
                backText: "Mitochondria",
            },
            {
                collectionId: biologyCollection.id,
                frontText: "Where does photosynthesis occur?",
                backText: "Chloroplasts",
            },
            {
                collectionId: programmingCollection.id,
                frontText: "What does HTML stand for?",
                backText: "HyperText Markup Language",
            },
            {
                collectionId: programmingCollection.id,
                frontText: "What does API stand for?",
                backText: "Application Programming Interface",
            },
        ]);
        console.log("Seed completed successfully");
        console.log("Demo email:", email);
        console.log("Demo password:", password);
    }
    finally {
        await db.$client.end();
    }
}
seed().catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
});
//# sourceMappingURL=seed.js.map