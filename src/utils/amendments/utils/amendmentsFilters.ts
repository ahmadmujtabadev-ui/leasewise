/* eslint-disable @typescript-eslint/no-explicit-any */

export const filterAmendments = (amendments: any[], searchTerm: string) => {
  const term = searchTerm.toLowerCase().trim();
  if (!term) return amendments;

  return amendments.filter((amendment: any) => {
    const idMatch = amendment?._id?.toString().toLowerCase().includes(term);
    const titleMatch = amendment?.title?.toString().toLowerCase().includes(term);
    const propertyMatch = amendment?.property?.toString().toLowerCase().includes(term);
    return idMatch || titleMatch || propertyMatch;
  });
};
