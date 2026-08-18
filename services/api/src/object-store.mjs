import fs from 'node:fs';
import path from 'node:path';

const extensionByMime = new Map([
  ['audio/webm', '.webm'],
  ['audio/ogg', '.ogg'],
  ['audio/mp4', '.m4a'],
  ['audio/mpeg', '.mp3'],
  ['audio/wav', '.wav'],
  ['audio/x-wav', '.wav'],
]);

export class LocalObjectStore {
  constructor(mediaDir) {
    this.mediaDir = mediaDir;
    fs.mkdirSync(mediaDir, { recursive: true });
  }

  putAudio(captureId, mimeType, buffer) {
    const cleanMime = String(mimeType || 'application/octet-stream').split(';')[0];
    const extension = extensionByMime.get(cleanMime) ?? '.audio';
    const key = `${captureId}/original${extension}`;
    const target = path.join(this.mediaDir, key);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, buffer, { flag: 'wx' });
    return key;
  }

  absolutePath(key) {
    const target = path.resolve(this.mediaDir, key);
    const root = path.resolve(this.mediaDir) + path.sep;
    if (!target.startsWith(root)) throw new Error('Invalid object key');
    return target;
  }

  normalizedAudioPath(captureId) {
    const key = `${captureId}/processed/normalized.wav`;
    const target = this.absolutePath(key);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    return target;
  }

  read(key) {
    return fs.readFileSync(this.absolutePath(key));
  }

  exists(key) {
    return fs.existsSync(this.absolutePath(key));
  }
}
