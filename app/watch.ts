import {addFault} from './db';
import type {Fault} from './faults';
import {allow} from './limit';
import {leaveMark} from './backup';
/** Keeps what went wrong for the owner's page. It never throws, and it stops at 30 a minute so that a fault cannot tire out the database. */
export async function remember(fault:Fault){
  console.error(`${fault.place} ${fault.path}: ${fault.message}`);
  if(!allow('gangguan',30)) return;
  // The connection it happened on may be gone, so the second try gets a new one. When that fails too, the database itself is the fault.
  const save=()=>addFault(fault);
  try{await save().catch(save)}catch(error){
    console.error(`Gangguan tidak tersimpan: ${error instanceof Error?error.message:'error'}`);
    await leaveMark(fault.message).catch(()=>{});
  }
}
