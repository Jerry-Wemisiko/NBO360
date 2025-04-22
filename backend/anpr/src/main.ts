import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ANPR_SCRIPT = path.join(__dirname, '../anpr_service.py');

// Rest of the ANPRWrapper class remains the same