import { Injectable } from "@nestjs/common";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { StorageAdapter } from "./storage.interface";

/**
 * Local development storage. A Cloudflare R2 adapter can implement StorageAdapter
 * later without changing document/order logic.
 */
@Injectable()
export class LocalStorageService implements StorageAdapter {
  private readonly root = path.resolve(__dirname, "..", "..", "..", "storage");

  private resolveKey(key: string): string {
    const target = path.resolve(this.root, key);
    if (!target.startsWith(this.root + path.sep)) {
      throw new Error("Invalid storage key");
    }
    return target;
  }

  async save(key: string, data: Buffer): Promise<void> {
    const target = this.resolveKey(key);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, data);
  }

  async read(key: string): Promise<Buffer> {
    return readFile(this.resolveKey(key));
  }
}
