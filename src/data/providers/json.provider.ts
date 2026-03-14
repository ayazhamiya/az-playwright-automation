// src/data/providers/json.provider.ts
import * as fs from 'fs';
import * as path from 'path';

/**
 * Loads typed test data from a JSON file.
 *
 * Usage:
 *   const users = new JsonProvider<UserData>('./src/data/test-data/users.json');
 *   const user = users.random();
 */
export class JsonProvider<T = unknown> {
  private readonly data: T[];

  constructor(filePath: string) {
    const fullPath = path.resolve(filePath);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`[JsonProvider] File not found: ${fullPath}`);
    }
    const raw = fs.readFileSync(fullPath, 'utf-8');
    this.data = JSON.parse(raw) as T[];
  }

  /** Return all records */
  all(): T[] {
    return [...this.data];
  }

  /** Return a random record */
  random(): T {
    const index = Math.floor(Math.random() * this.data.length);
    return this.data[index];
  }

  /** Filter records by a predicate */
  where(predicate: (item: T) => boolean): T[] {
    return this.data.filter(predicate);
  }

  /** Get the first matching record */
  find(predicate: (item: T) => boolean): T | undefined {
    return this.data.find(predicate);
  }

  /** Total number of records */
  get count(): number {
    return this.data.length;
  }
}
