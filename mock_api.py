import json
from http.server import BaseHTTPRequestHandler, HTTPServer

PATIENTS = [
    {'id': 1, 'name': 'Elena Reyes', 'sex': 'Female', 'phone': '09171112233', 'status': 'Scheduled'},
    {'id': 2, 'name': 'Juan Santos', 'sex': 'Male', 'phone': '09182223344', 'status': 'Scheduled'}
]
STOCK = {'Paracetamol 500mg': 50}

class ClinicAPIHandler(BaseHTTPRequestHandler):
    def _send_json(self, code, payload):
        body = json.dumps(payload).encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self):
        length = int(self.headers.get('Content-Length', 0))
        if not length:
            return {}
        return json.loads(self.rfile.read(length).decode('utf-8'))

    def do_GET(self):
        if self.path == '/api/patients':
            self._send_json(200, {'count': len(PATIENTS), 'patients': PATIENTS})
        elif self.path == '/api/stock':
            self._send_json(200, {'stock': STOCK})
        else:
            self._send_json(404, {'error': 'Endpoint not found'})

    def do_POST(self):
        data = self._read_json()
        if self.path == '/api/patients':
            name = (data.get('name') or '').strip()
            if not name:
                self._send_json(400, {'error': 'Patient name is required'})
                return
            new_patient = {
                'id': len(PATIENTS) + 1,
                'name': name,
                'sex': data.get('sex', 'Female'),
                'phone': data.get('phone', '09171234567'),
                'status': 'Scheduled'
            }
            PATIENTS.append(new_patient)
            self._send_json(201, {'message': 'Patient registered', 'patient': new_patient})
        elif self.path == '/api/dispense':
            med = data.get('medicine', 'Paracetamol 500mg')
            qty = data.get('quantity', 0)
            available = STOCK.get(med, 0)
            if not isinstance(qty, int) or isinstance(qty, bool) or qty <= 0:
                self._send_json(400, {'error': 'Quantity must be a positive number'})
                return
            if qty > available:
                self._send_json(400, {'error': 'Insufficient medicine stock', 'available': available})
                return
            STOCK[med] = available - qty
            self._send_json(200, {'message': 'Dispensed', 'medicine': med, 'dispensed': qty, 'remaining_stock': STOCK[med]})
        else:
            self._send_json(404, {'error': 'Endpoint not found'})

    def do_PATCH(self):
        if self.path.startswith('/api/appointments/') and self.path.endswith('/status'):
            parts = self.path.strip('/').split('/')
            try:
                pid = int(parts[2])
            except (IndexError, ValueError):
                self._send_json(400, {'error': 'Invalid appointment ID'})
                return
            patient = next((p for p in PATIENTS if p['id'] == pid), None)
            if not patient:
                self._send_json(404, {'error': 'Appointment not found'})
                return
            data = self._read_json()
            status = (data.get('status') or '').strip()
            if status not in ('Scheduled', 'Waiting', 'In Consultation', 'Completed'):
                self._send_json(400, {'error': 'Invalid status value'})
                return
            patient['status'] = status
            self._send_json(200, {'message': 'Status updated', 'appointment': patient})
        else:
            self._send_json(404, {'error': 'Endpoint not found'})

    def log_message(self, format, *args):
        pass

if __name__ == '__main__':
    server = HTTPServer(('127.0.0.1', 3000), ClinicAPIHandler)
    print('Mock Clinic API running at http://localhost:3000')
    server.serve_forever()
