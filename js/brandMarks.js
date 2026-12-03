/** Display names + brand buckets for propaganda / logo gallery assets. */

export const MARK_NAMES = {
  'hex.webp': 'HEX mark',
  'hex-wordmark.webp': 'HEX wordmark',
  'hex-wordmark-black.webp': 'HEX wordmark, black',
  'hex-pink.webp': 'HEX pink',
  'hex-sticker.webp': 'HEX sticker',
  'hex-trezor.webp': 'HEX Trezor screen',
  'hex-coin.webp': 'HEX coin',
  'hex-mark.webp': 'HEX nest',
  'pulsechain.webp': 'PulseChain mark',
  'pulsechain-wordmark.webp': 'PulseChain wordmark',
  'pulse-mark.webp': 'Pulse hex',
  'pulsex.webp': 'PulseX mark',
  'pulsex-wordmark.webp': 'PulseX wordmark',
  'pulsex-wordmark-black.webp': 'PulseX wordmark, black',
  'pulsex-sticker.webp': 'PulseX sticker',
  'pulsex-profile.webp': 'PulseX profile',
  'plsx-coin.webp': 'PLSX coin',
  'pulsex-trezor.webp': 'PulseX Trezor screen',
  'provex.webp': 'ProveX',
  'inc.webp': 'INC',
};

export function brandOf(file) {
  const base = file.split('/').pop();
  if (base.startsWith('hex')) return 'HEX';
  if (base.startsWith('pulsechain') || base.startsWith('pulse-')) return 'PulseChain';
  if (base.startsWith('pulsex') || base.startsWith('plsx')) return 'PulseX';
  if (base.startsWith('provex')) return 'ProveX';
  if (base.startsWith('inc')) return 'Incentive';
  return 'Posters';
}
