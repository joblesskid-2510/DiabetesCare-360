const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8080;
const DB_FILE = path.join(__dirname, 'db.json');

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

// Initial Seed Database with Analytics & Doctor Messaging
const initialDb = {
  patients: [
    { id: 1, name: 'Ananya Rao', age: 52, type: 'Type 2', sugar: 142, status: 'stable', contact: '+91 98xxxxx210', lastVisit: '2026-07-28', a1c: 6.8 },
    { id: 2, name: 'Rakesh Mehta', age: 61, type: 'Type 2', sugar: 198, status: 'critical', contact: '+91 98xxxxx884', lastVisit: '2026-07-30', a1c: 8.2 },
    { id: 3, name: 'Sara Iqbal', age: 34, type: 'Type 1', sugar: 110, status: 'stable', contact: '+91 90xxxxx112', lastVisit: '2026-07-25', a1c: 5.9 },
    { id: 4, name: 'Devraj Singh', age: 47, type: 'Type 2', sugar: 165, status: 'attention', contact: '+91 91xxxxx773', lastVisit: '2026-07-29', a1c: 7.1 },
    { id: 5, name: 'Meera Joshi', age: 29, type: 'Type 1', sugar: 96, status: 'stable', contact: '+91 99xxxxx045', lastVisit: '2026-07-31', a1c: 5.5 }
  ],
  medications: [
    { id: 1, name: 'Metformin 500mg', dosage: '1 tablet', time: '08:00 AM', category: 'Oral', color: '#0066FF', taken: true },
    { id: 2, name: 'Insulin Glargine', dosage: '20 units', time: '09:00 PM', category: 'Insulin', color: '#00C853', taken: false },
    { id: 3, name: 'Glimepiride 2mg', dosage: '1 tablet', time: '01:00 PM', category: 'Oral', color: '#FF6D00', taken: true }
  ],
  appointments: [
    { id: 1, doc: 'Dr. Kavita Nair · Endocrinologist', date: '2026-08-04', time: '10:30 AM', type: 'Follow-up' },
    { id: 2, doc: 'Dr. Sameer Patel · Ophthalmologist', date: '2026-08-09', time: '03:00 PM', type: 'Eye Screening' },
    { id: 3, doc: 'Dietitian · Neha Kulkarni', date: '2026-08-14', time: '11:00 AM', type: 'Diet Review' }
  ],
  sugarLog: [
    { id: 1, day: 'Mon', val: 118, type: 'Fasting' },
    { id: 2, day: 'Tue', val: 132, type: 'Post-meal' },
    { id: 3, day: 'Wed', val: 105, type: 'Fasting' },
    { id: 4, day: 'Thu', val: 150, type: 'Post-meal' },
    { id: 5, day: 'Fri', val: 128, type: 'Fasting' },
    { id: 6, day: 'Sat', val: 112, type: 'Fasting' },
    { id: 7, day: 'Sun', val: 121, type: 'Random' }
  ],
  exercises: [
    { id: 1, name: 'Morning Walk', duration: '30 min', cal: 150, type: 'Cardio', icon: '🚶', completed: true },
    { id: 2, name: 'Yoga / Stretching', duration: '20 min', cal: 80, type: 'Flexibility', icon: '🧘', completed: true },
    { id: 3, name: 'Cycling', duration: '25 min', cal: 200, type: 'Cardio', icon: '🚴', completed: false }
  ],
  messages: [
    { id: 1, sender: 'Dr. Kavita Nair', text: 'Please make sure to log your fasting sugar before breakfast tomorrow.', time: '10:15 AM' },
    { id: 2, sender: 'John Doe', text: 'Logged 118 mg/dL this morning.', time: '10:30 AM' }
  ]
};

function loadDatabase() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error reading db.json:', err);
  }
  saveDatabase(initialDb);
  return initialDb;
}

function saveDatabase(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving db.json:', err);
  }
}

let db = loadDatabase();

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathname = parsedUrl.pathname;

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // --- REST API Endpoints ---
  if (pathname.startsWith('/api/')) {
    res.setHeader('Content-Type', 'application/json');

    // System Health & Metrics Analytics Endpoint
    if (pathname === '/api/analytics' && req.method === 'GET') {
      const totalGlucose = db.sugarLog.reduce((acc, cur) => acc + cur.val, 0);
      const avgGlucose = Math.round(totalGlucose / (db.sugarLog.length || 1));
      const estimatedA1c = ((avgGlucose + 46.7) / 28.7).toFixed(1);
      const activePatients = db.patients.length;
      const totalMeds = db.medications.length;
      const takenMeds = db.medications.filter(m => m.taken).length;
      const medAdherencePct = Math.round((takenMeds / (totalMeds || 1)) * 100);

      res.writeHead(200);
      return res.end(JSON.stringify({
        avgGlucose,
        estimatedA1c,
        activePatients,
        medAdherencePct,
        totalAppointments: db.appointments.length
      }));
    }

    // Direct Doctor Messages Endpoint
    if (pathname === '/api/messages' && req.method === 'GET') {
      res.writeHead(200);
      return res.end(JSON.stringify(db.messages || []));
    }
    if (pathname === '/api/messages' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        const { sender, text } = JSON.parse(body || '{}');
        const newMsg = {
          id: Date.now(),
          sender: sender || 'John Doe',
          text,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        db.messages = db.messages || [];
        db.messages.push(newMsg);
        saveDatabase(db);
        res.writeHead(201);
        res.end(JSON.stringify(newMsg));
      });
      return;
    }

    // Patients
    if (pathname === '/api/patients' && req.method === 'GET') {
      res.writeHead(200);
      return res.end(JSON.stringify(db.patients));
    }
    if (pathname === '/api/patients' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        const { name, age, type, sugar, contact } = JSON.parse(body || '{}');
        const newPatient = {
          id: Date.now(),
          name, age: parseInt(age), type, sugar: parseInt(sugar),
          status: sugar > 160 ? 'critical' : sugar > 130 ? 'attention' : 'stable',
          contact, lastVisit: new Date().toISOString().split('T')[0],
          a1c: sugar > 160 ? 7.8 : sugar > 130 ? 6.9 : 5.8
        };
        db.patients.push(newPatient);
        saveDatabase(db);
        res.writeHead(201);
        res.end(JSON.stringify(newPatient));
      });
      return;
    }
    if (pathname.startsWith('/api/patients/') && req.method === 'DELETE') {
      const id = parseInt(pathname.split('/')[3]);
      db.patients = db.patients.filter(p => p.id !== id);
      saveDatabase(db);
      res.writeHead(200);
      return res.end(JSON.stringify({ message: 'Patient removed', id }));
    }

    // Medications
    if (pathname === '/api/medications' && req.method === 'GET') {
      res.writeHead(200);
      return res.end(JSON.stringify(db.medications));
    }
    if (pathname === '/api/medications' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        const { name, dosage, time, category } = JSON.parse(body || '{}');
        const newMed = {
          id: Date.now(), name, dosage, time, category,
          color: category === 'Insulin' ? '#00C853' : '#0066FF', taken: false
        };
        db.medications.push(newMed);
        saveDatabase(db);
        res.writeHead(201);
        res.end(JSON.stringify(newMed));
      });
      return;
    }
    if (pathname.includes('/toggle') && req.method === 'PATCH') {
      const id = parseInt(pathname.split('/')[3]);
      const med = db.medications.find(m => m.id === id);
      if (med) {
        med.taken = !med.taken;
        saveDatabase(db);
        res.writeHead(200);
        return res.end(JSON.stringify(med));
      }
    }
    if (pathname.startsWith('/api/medications/') && req.method === 'DELETE') {
      const id = parseInt(pathname.split('/')[3]);
      db.medications = db.medications.filter(m => m.id !== id);
      saveDatabase(db);
      res.writeHead(200);
      return res.end(JSON.stringify({ message: 'Medication deleted', id }));
    }

    // Appointments
    if (pathname === '/api/appointments' && req.method === 'GET') {
      res.writeHead(200);
      return res.end(JSON.stringify(db.appointments));
    }
    if (pathname === '/api/appointments' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        const { doc, date, time, type } = JSON.parse(body || '{}');
        const newAppt = { id: Date.now(), doc, date, time, type: type || 'Follow-up' };
        db.appointments.push(newAppt);
        saveDatabase(db);
        res.writeHead(201);
        res.end(JSON.stringify(newAppt));
      });
      return;
    }
    if (pathname.startsWith('/api/appointments/') && req.method === 'DELETE') {
      const id = parseInt(pathname.split('/')[3]);
      db.appointments = db.appointments.filter(a => a.id !== id);
      saveDatabase(db);
      res.writeHead(200);
      return res.end(JSON.stringify({ message: 'Appointment cancelled', id }));
    }

    // Sugar Logs
    if (pathname === '/api/sugar-logs' && req.method === 'GET') {
      res.writeHead(200);
      return res.end(JSON.stringify(db.sugarLog));
    }
    if (pathname === '/api/sugar-logs' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        const { val, type } = JSON.parse(body || '{}');
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const newLog = { id: Date.now(), day: days[new Date().getDay()], val: parseInt(val), type: type || 'Fasting' };
        db.sugarLog.push(newLog);
        if (db.sugarLog.length > 7) db.sugarLog.shift();
        saveDatabase(db);
        res.writeHead(201);
        res.end(JSON.stringify(newLog));
      });
      return;
    }

    // Exercises
    if (pathname === '/api/exercises' && req.method === 'GET') {
      res.writeHead(200);
      return res.end(JSON.stringify(db.exercises));
    }
    if (pathname === '/api/exercises' && req.method === 'POST') {
      let body = '';
      req.on('data', chunk => body += chunk);
      req.on('end', () => {
        const { name, duration, cal, type } = JSON.parse(body || '{}');
        const newEx = {
          id: Date.now(), name, duration: `${duration} min`, cal: parseInt(cal), type,
          icon: type === 'Cardio' ? '🏃' : type === 'Strength' ? '💪' : '🧘', completed: true
        };
        db.exercises.push(newEx);
        saveDatabase(db);
        res.writeHead(201);
        res.end(JSON.stringify(newEx));
      });
      return;
    }
    if (pathname.includes('/complete') && req.method === 'PATCH') {
      const id = parseInt(pathname.split('/')[3]);
      const ex = db.exercises.find(e => e.id === id);
      if (ex) {
        ex.completed = true;
        saveDatabase(db);
        res.writeHead(200);
        return res.end(JSON.stringify(ex));
      }
    }
  }

  // --- Static Files ---
  let filePath = path.join(__dirname, pathname === '/' ? 'index.html' : pathname);
  let extname = path.extname(filePath);
  let contentType = MIME_TYPES[extname] || 'text/html';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        fs.readFile(path.join(__dirname, 'index.html'), (error, htmlContent) => {
          res.writeHead(200, { 'Content-Type': 'text/html' });
          res.end(htmlContent, 'utf-8');
        });
      } else {
        res.writeHead(500);
        res.end(`Server Error: ${err.code}`);
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content, 'utf-8');
    }
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`DiabetesCare 360 Backend running on http://127.0.0.1:${PORT}`);
});
