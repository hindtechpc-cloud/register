// multerCloudinary.js
const multer = require("multer");
const cloudinary = require("./cloudinary");
const { Readable } = require("stream");

// Memory storage (file buffer me aayega)
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Cloudinary par buffer upload function
upload.bufferToCloudinary = async (fileBuffer, folderName = "payments") => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: folderName },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );

    // Buffer ko stream me convert karna
    const readable = new Readable();
    readable.push(fileBuffer);
    readable.push(null);
    readable.pipe(uploadStream);
  });
};

module.exports = upload;
