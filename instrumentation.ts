import type {Instrumentation} from 'next';
/** Next calls this for faults in pages and routes that nobody caught. */
export const onRequestError:Instrumentation.onRequestError=async(error,request)=>{
  // Keep the imports inside this check: only then are they left out of the edge build, which has no Node modules and would fail in dev.
  if(process.env.NEXT_RUNTIME==='nodejs'){
    const [{remember},{serverFault}]=await Promise.all([import('./app/watch'),import('./app/faults')]);
    await remember(serverFault(error,request.path));
  }
};
