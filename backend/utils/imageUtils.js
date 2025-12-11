const ALLOWED_MIME = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];

/**
 * Parse a data URI image and validate mime/type and size.
 * @param {string} dataUri
 * @param {object} options { maxSize }
 * @returns {{ok: boolean, error?: string, buffer?: Buffer, ext?: string, mime?: string}}
 */
function parseDataUri(dataUri, options = {}) {
  if (typeof dataUri !== 'string') {
    return { ok: false, error: 'Invalid data URI' };
  }

  const matches = dataUri.match(/^data:(image\/\w+);base64,(.+)$/);
  if (!matches) return { ok: false, error: 'Invalid data URI format' };

  const mime = matches[1];
  const data = matches[2];

  if (!ALLOWED_MIME.includes(mime)) {
    return { ok: false, error: `Tipo de arquivo não permitido: ${mime}` };
  }

  const buffer = Buffer.from(data, 'base64');
  if (options.maxSize && buffer.length > options.maxSize) {
    return { ok: false, error: 'File too large' };
  }

  let ext = mime.split('/')[1];
  if (ext === 'jpeg') ext = 'jpg';

  return { ok: true, buffer, ext, mime };
}

module.exports = { parseDataUri };
