const express = require('express');

const bodyParser = require('body-parser');

const multer = require('multer');

const fs = require('fs');

const path = require('path');

 const axios = require('axios');
 
const app = express();

const PORT = 5000;
 
// Setup disk storage for multer

const storage = multer.diskStorage({

  destination: function (req, file, cb) {

    cb(null, 'uploads/'); // Folder to save uploaded files

  },

  filename: function (req, file, cb) {

    cb(null, Date.now() + '-' + file.originalname);

  }

});

const upload = multer({ storage: storage });
 
// Middlewares to parse JSON and form data

app.use(bodyParser.json());

app.use(bodyParser.urlencoded({ extended: true }));
 
// Create uploads folder if not exists

if (!fs.existsSync('uploads')) {

  fs.mkdirSync('uploads');

}
 
app.post('/receive', upload.any(), (req, res) => {

  console.log('--- Request received ---');
 
  // Body data

  console.log('Body:', req.body);
 
  // Uploaded files

  if (req.files && req.files.length > 0) {

    console.log(`Received ${req.files.length} file(s):`);

    req.files.forEach((file) => {

      console.log(` - ${file.originalname} saved as ${file.filename}`);
 
      // Read and parse JSON files

       // console.log('file mimetype:', file.mimetype );

      if (file.mimetype === 'application/octet-stream') {

        const filePath = path.join(file.destination, file.filename);

        const content = fs.readFileSync(filePath, 'utf8');

        // console.log('file path:', filePath);

        try {

          const credentials ='UzAwMjM0NzQ3NDg6QXNoQEAyMTIxX3Nh';
          const jsonData = JSON.parse(content);

        // const url = 'http://localhost:44356/api/v2/save-camera-details';

           const url = 'https://e100104-iflmap.hcisbt.eu1.hana.ondemand.com/http/camera/integration/dev';

            const data = {
            plateASCII: jsonData.plateASCII,
            datetime: jsonData.datetime,
            plateCountry: jsonData.plateCountry,
            plateConfidence: jsonData.plateConfidence,
            carState: jsonData.carState,
            vehicle_info_view: jsonData.vehicle_info.color,
            vehicle_info_type: jsonData.vehicle_info.type,
            vehicle_info_color: jsonData.vehicle_info.view,
            camera_info_serialnumber: jsonData.camera_info.SerialNumber,
            camera_info_macaddress: jsonData.camera_info.MACAddress,
            camera_info_prodshortname: jsonData.camera_info.ProdShortName
            };

            axios.post(url,data, {
                  headers: {
                    'Authorization': `Basic ${credentials}`
                  }
                })
            .then(response => {
                console.log('Success:', response.data);
            })
            .catch(error => {
                console.error('Error:', error.response?.data || error.message);
            });


         // console.log('Parsed JSON content 1:', jsonData.packetCounter);

        } catch (err) {

          console.log('Could not parse file as JSON:', err.message);

        }

      }

    });

  } else {

    console.log('No files uploaded.');

  }
 
  res.json({

    status: 'success',

    message: 'Data received and processed.',

    receivedBody: req.body,

    files: req.files ? req.files.map(f => f.filename) : []

  });

});
 
// Start the server

app.listen(PORT, () => {

  console.log(`✅ Server running at http://localhost:${PORT}`);

});

 