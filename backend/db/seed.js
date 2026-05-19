const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const fs = require('fs');

async function seed() {
  const client = await pool.connect();
  try {
    // Run schema first
    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await client.query(schema);
    console.log('✔ Schema applied');

    // Seed users
    const users = [
      { name: 'System Administrator', username: 'admin', password: 'admin123', role: 'admin' },
      { name: 'Juan dela Cruz', username: 'staff1', password: 'staff123', role: 'staff' },
    ];

    for (const u of users) {
      const exists = await client.query('SELECT id FROM users WHERE username = $1', [u.username]);
      if (exists.rows.length === 0) {
        const hash = await bcrypt.hash(u.password, 10);
        await client.query(
          'INSERT INTO users (name, username, password, role) VALUES ($1, $2, $3, $4)',
          [u.name, u.username, hash, u.role]
        );
        console.log(`✔ User seeded: ${u.username} (${u.role})`);
      } else {
        console.log(`- Skipped (exists): ${u.username}`);
      }
    }

    // Seed sample clients
    const sampleClients = [
      {
        reference_no: 'DMW-RO1-2024-0001',
        first_name: 'Maria', last_name: 'Santos', middle_name: 'Reyes',
        birthdate: '1990-05-15', gender: 'Female', civil_status: 'Single',
        nationality: 'Filipino', barangay: 'Brgy. San Jose', municipality: 'Laoag City', province: 'Ilocos Norte',
        contact_no: '09171234567', email: 'maria.santos@email.com',
        passport_no: 'P1234567A', destination_country: 'Saudi Arabia',
        employment_status: 'OFW', employer_name: 'Al-Rashid Company',
      },
      {
        reference_no: 'DMW-RO1-2024-0002',
        first_name: 'Pedro', last_name: 'Garcia', middle_name: 'Bautista',
        birthdate: '1985-11-20', gender: 'Male', civil_status: 'Married',
        nationality: 'Filipino', barangay: 'Brgy. Bantay', municipality: 'Vigan City', province: 'Ilocos Sur',
        contact_no: '09281234567', email: 'pedro.garcia@email.com',
        passport_no: 'P7654321B', destination_country: 'UAE',
        employment_status: 'OFW', employer_name: 'Dubai Construction LLC',
      },
    ];

    for (const c of sampleClients) {
      const exists = await client.query('SELECT id FROM clients WHERE reference_no = $1', [c.reference_no]);
      if (exists.rows.length === 0) {
        const address = [c.barangay, c.municipality, c.province].filter(Boolean).join(', ');
        await client.query(
          `INSERT INTO clients (reference_no, first_name, last_name, middle_name, birthdate, gender,
            civil_status, nationality, barangay, municipality, province, address, contact_no, email, passport_no,
            destination_country, employment_status, employer_name, created_by)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,1)`,
          [c.reference_no, c.first_name, c.last_name, c.middle_name, c.birthdate,
           c.gender, c.civil_status, c.nationality, c.barangay, c.municipality, c.province,
           address, c.contact_no, c.email, c.passport_no,
           c.destination_country, c.employment_status, c.employer_name]
        );
        console.log(`✔ Client seeded: ${c.reference_no}`);
      } else {
        // Update existing seeded clients to fill in province if missing
        await client.query(
          `UPDATE clients SET barangay=$1, municipality=$2, province=$3,
           address=$4 WHERE reference_no=$5 AND (province IS NULL OR province = '')`,
          [c.barangay, c.municipality, c.province,
           [c.barangay, c.municipality, c.province].join(', '), c.reference_no]
        );
        console.log(`- Updated province for: ${c.reference_no}`);
      }
    }

    console.log('\n✅ Seeding complete!');
    console.log('   admin / admin123');
    console.log('   staff1 / staff123');
  } catch (err) {
    console.error('Seed error:', err.message);
  } finally {
    client.release();
    process.exit();
  }
}

seed();
