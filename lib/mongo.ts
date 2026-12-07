import dns from "node:dns";
import { Collection, Db, MongoClient } from "mongodb";
import type { AuthUser, EmailTrack } from "./types";

function ensureNonLoopbackDnsForSrv(): void {
  try {
    const isLoopbackOnly = (servers: string[]) =>
      servers.length > 0 &&
      servers.every((s) => s === "127.0.0.1" || s === "::1");

    if (isLoopbackOnly(dns.getServers())) {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
    }
    if (isLoopbackOnly(dns.promises.getServers())) {
      dns.promises.setServers(["8.8.8.8", "1.1.1.1"]);
    }
  } catch {
    // Ignore in environments where dns.setServers is unsupported
  }
}

export type UserDocument = AuthUser & {
  passwordHash: string;
};

type GlobalMongoCache = typeof globalThis & {
  _proofrMongoClientPromise?: Promise<MongoClient>;
  _proofrMongoIndexesPromise?: Promise<void>;
};

const globalCache = globalThis as GlobalMongoCache;

function getMongoUri(): string {
  const uri = process.env.MONGO_URI?.trim();
  if (!uri) {
    throw new Error("MONGO_URI environment variable is not configured.");
  }
  return uri;
}

function getDbName(): string {
  return process.env.MONGO_DB_NAME?.trim() || "proofr";
}

async function getMongoClient(): Promise<MongoClient> {
  if (!globalCache._proofrMongoClientPromise) {
    ensureNonLoopbackDnsForSrv();
    const client = new MongoClient(getMongoUri(), {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
    });
    globalCache._proofrMongoClientPromise = client.connect().catch((err) => {
      globalCache._proofrMongoClientPromise = undefined;
      throw err;
    });
  }
  return globalCache._proofrMongoClientPromise;
}

async function ensureIndexes(db: Db): Promise<void> {
  if (!globalCache._proofrMongoIndexesPromise) {
    globalCache._proofrMongoIndexesPromise = (async () => {
      const users = db.collection<UserDocument>("users");
      const emailTracks = db.collection<EmailTrack>("emailTracks");

      await Promise.all([
        users.createIndex({ email: 1 }, { unique: true, name: "uniq_email" }),
        users.createIndex({ userId: 1 }, { unique: true, name: "uniq_userId" }),
        emailTracks.createIndex(
          { trackId: 1 },
          { unique: true, name: "uniq_trackId" }
        ),
        emailTracks.createIndex(
          { userId: 1, sentAt: -1 },
          { name: "idx_userId_sentAt" }
        ),
        emailTracks.createIndex(
          { userId: 1, founderId: 1 },
          { name: "idx_userId_founderId" }
        ),
      ]);
    })().catch((err) => {
      globalCache._proofrMongoIndexesPromise = undefined;
      throw err;
    });
  }
  await globalCache._proofrMongoIndexesPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getMongoClient();
  const db = client.db(getDbName());
  await ensureIndexes(db);
  return db;
}

export async function getUsersCollection(): Promise<Collection<UserDocument>> {
  const db = await getDb();
  return db.collection<UserDocument>("users");
}

export async function getTracksCollection(): Promise<Collection<EmailTrack>> {
  const db = await getDb();
  return db.collection<EmailTrack>("emailTracks");
}
