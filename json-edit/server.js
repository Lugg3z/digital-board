const express = require('express');
const fs = require('fs');
const bodyParser = require('body-parser');
const app = express();
const PORT = 3001;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

app.post('/update', (req, res) => {
  const userMessage = req.body.message;
  fs.writeFileSync('../public/editable.json', JSON.stringify({ user_message: userMessage }));
  res.redirect('/');
});

app.listen(PORT, () => {
  console.log(`Editor running on http://localhost:${PORT}`);
})