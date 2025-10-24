export const IDX_KEY = "pc_capsules_index";
export const CAP_KEY = id => `pc_capsule_${id}`;
export const PROG_KEY = id => `pc_progress_${id}`;

export const loadIndex = () =>
  JSON.parse(localStorage.getItem(IDX_KEY)) || [];

export const saveIndex = idx =>
  localStorage.setItem(IDX_KEY, JSON.stringify(idx));

export const loadCap = id =>
  JSON.parse(localStorage.getItem(CAP_KEY(id)) || "null");

export const saveCap = (id, cap) =>
  localStorage.setItem(CAP_KEY(id), JSON.stringify(cap));

export const loadProg = id =>
  JSON.parse(localStorage.getItem(PROG_KEY(id)) || "null");

export const saveProg = (id, prog) =>
  localStorage.setItem(PROG_KEY(id), JSON.stringify(prog));

export const deleteCap = id => {
  localStorage.removeItem(CAP_KEY(id));
};

export const deleteProg = id => {
  localStorage.removeItem(PROG_KEY(id));
};

export const clearAll = () => {
  const index = loadIndex();
  index.forEach(entry => {
    deleteCap(entry.id);
    deleteProg(entry.id);
  });
  localStorage.removeItem(IDX_KEY);
};