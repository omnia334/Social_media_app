import crypto from 'crypto'
import { BadRequestException } from '../../exceptions';
const IV_LENGTH = 16;
const ENCRYPTION_SECRET_KEY = Buffer.from("14852369752164951238462158056963");

export const generateEncryption = async (plaintext:string) : Promise<string> =>{
    const iv = crypto.randomBytes(IV_LENGTH);

    const cipherIV = crypto.createCipheriv('aes-256-cbc',ENCRYPTION_SECRET_KEY,iv);
    let cipherText = cipherIV.update(plaintext,'utf-8','hex')

    cipherText += cipherIV.final('hex');

    return `${iv.toString('hex')}:${cipherText}`
}

export const generateDecryption = async (cipherText:string) : Promise<string> => {

  const [iv, encryptedText] = (cipherText.split(":") || []) as string[];
  if(!iv || !encryptedText) {
    throw new BadRequestException("Fail to encrypt")
  }
  const binaryLikeIv = Buffer.from(iv, "hex");
  const decipherIv = crypto.createDecipheriv("aes-256-cbc",ENCRYPTION_SECRET_KEY,
    binaryLikeIv,
  );
  let plaintext = decipherIv.update(encryptedText, "hex", "utf-8");
  plaintext += decipherIv.final("utf-8");
  return plaintext;
};