const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { createApp } = require('./app');

const PORT = process.env.PORT || 5001;

const app = createApp();
app.listen(PORT, () => {
  console.log(`SocraticLab server listening on http://localhost:${PORT}`);
  console.log(`Gemini model configured: ${process.env.GEMINI_MODEL || '(not set)'}`);
});
