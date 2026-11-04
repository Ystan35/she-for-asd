// Used when the Vercel project's Root Directory is left empty (the repository root).
// The real handler lives next to the app so it also works when Root Directory is "app".
module.exports = require('../app/api/feedback.js');
