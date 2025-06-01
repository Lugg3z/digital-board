const express = require('express');
const fs = require('fs');
const bodyParser = require('body-parser');
const app = express();
const PORT = 3001;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

app.get('/', (req, res) => {
  let data = {};
  try {
    data = JSON.parse(fs.readFileSync('../public/editable.json', 'utf8'));
  } catch (err) {
    console.log("Konnte editable.json nicht lesen, verwende leere Werte.");
  }

  const formHTML = `
  <!DOCTYPE html>
  <html>
  <head>
    <title>Update your Digital Board</title>
    <link rel="stylesheet" href="/style.css">
  </head>
  <body class="dark">
    <h2>Edit Info Board Message</h2>
    <form action="/update" method="post">
      <label for="header">Header:</label>
      <input type="text" id="header" name="header" value="${data.header || ''}">

      <label for="body">Body:</label>
      <textarea id="body" name="body" rows="5" cols="40">${data.body || ''}</textarea>

      <label for="footer">Footer:</label>
      <input type="text" id="footer" name="footer" value="${data.footer || ''}">

      <button type="submit">Update</button>
    </form>
  </body>
  </html>
  `;

  res.send(formHTML);
});

app.post('/update', (req, res) => {
  fs.writeFileSync('../public/editable.json', JSON.stringify(req.body, null, 2));
  res.redirect('/');
});

app.listen(PORT, () => {
  console.log(`Editor running on http://localhost:${PORT}`);
});