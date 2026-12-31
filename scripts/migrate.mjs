// Creates the tables. Usage: DATABASE_URL=... npm run migrate
import pg from 'pg';
import {schema} from '../app/schema.ts';
if(!process.env.DATABASE_URL) throw Error('DATABASE_URL belum diatur.');
const client=new pg.Client({connectionString:process.env.DATABASE_URL});
await client.connect();
try{await client.query(schema);console.log('Tabel siap.')}finally{await client.end()}
