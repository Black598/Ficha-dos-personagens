export function getRouterTarget(view, characterSheetData) {
  if (view === 'showcase') return 'showcase';
  if (view === 'landing') return 'landing';
  if (view === 'profile') return 'profile';
  if (view === 'master') return 'master';
  if (view === 'sheet' && characterSheetData) return 'sheet';
  if (view === 'character') return 'character';
  return 'login';
}
