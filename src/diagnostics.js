// Log actionable database failures without logging SQL parameters, cookies,
// passwords, request bodies, or arbitrary exception messages.
export function requestDiagnostic(error, path) {
  const messages=[];
  const visited=new Set();
  let current=error;
  while(current && typeof current==='object' && !visited.has(current) && messages.length<5) {
    visited.add(current);
    messages.push(String(current.message ?? ''));
    current=current.cause;
  }
  const text=messages.join('\n');
  const diagnostic={path,stage:error?.stage === 'admin_session' ? 'admin_session' : 'request',errorType:error instanceof SyntaxError ? 'SyntaxError' : error instanceof TypeError ? 'TypeError' : 'Error'};
  const missingTable=/no such table:\s*([a-z_][a-z0-9_]*)/i.exec(text);
  const missingColumn=/no such column:\s*([a-z_][a-z0-9_.]*)/i.exec(text);
  if(missingTable) return {...diagnostic,reason:'missing_table',table:missingTable[1]};
  if(missingColumn) return {...diagnostic,reason:'missing_column',column:missingColumn[1]};
  const databaseCode=/\b(D1_ERROR|D1_EXEC_ERROR|D1_TYPE_ERROR|SQLITE_[A-Z_]+)\b/.exec(text);
  return {...diagnostic,reason:databaseCode ? 'database_error' : 'unclassified',...(databaseCode ? {code:databaseCode[1]} : {})};
}
