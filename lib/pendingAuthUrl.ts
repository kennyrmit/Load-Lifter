let url: string | null = null;
export const pendingAuthUrl = {
  set: (u: string) => { url = u; },
  consume: () => { const u = url; url = null; return u; },
};
