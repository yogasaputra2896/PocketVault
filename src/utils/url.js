export const normalizeUrl = (input) => {
  let url = input.trim().toLowerCase();

  // Tambahkan .com jika tidak ada titik sama sekali
  if (!url.includes('.')) {
    url += '.com';
  }

  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url;
  }

  return url;
};
